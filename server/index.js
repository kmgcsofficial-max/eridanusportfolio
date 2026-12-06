import express from 'express';
import mongoose from 'mongoose';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { resolve } from 'node:path';
import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Member, Project, Site, Enquiry } from './models.js';
import { validateEnquiry, looksLikeSpam, rateLimiter } from './lib/validate.js';
import { enquiryEmailService } from './lib/enquiry-email.js';
import { renderHead } from './lib/html.js';
import { routes } from '../shared/seo.js';
import dns from "node:dns";
dns.setServers(["1.1.1.1", "1.0.0.1"]);
const PORT = process.env.PORT || 1010;
const SITE_URL = (process.env.SITE_URL || `http://localhost:${PORT}`).replace(/\/$/, '');
const dist = fileURLToPath(new URL('../dist', import.meta.url));
const file = JSON.parse(await readFile(new URL('../shared/content.json', import.meta.url)));
const template = await readFile(`${dist}/index.html`, 'utf8');
const ADMIN_SESSION_COOKIE = 'eridanus_admin';
const ADMIN_SESSION_TTL = 8 * 60 * 60 * 1000;

export const mongoConnection = process.env.MONGODB_URI?.trim()
  ? mongoose.connect(process.env.MONGODB_URI.trim(), { serverSelectionTimeoutMS: 5000 })
    .then(() => { console.log('MongoDB connected.'); return true; })
    .catch(error => {
      console.error(`MongoDB connection failed (${error.name || 'Error'}); bundled content remains available and enquiries are unavailable.`);
      return false;
    })
  : (console.warn('MONGODB_URI is not configured; serving bundled content and disabling enquiry storage.'), Promise.resolve(false));
mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected; bundled content remains available and enquiries are unavailable.'));
const dbReady = () => mongoose.connection.readyState === 1;
const bundledContent = () => ({ ...file, projects: file.projects.filter(p => p.published) });

function safeEqual(left, right) {
  const leftHash = createHash('sha256').update(String(left)).digest();
  const rightHash = createHash('sha256').update(String(right)).digest();
  return timingSafeEqual(leftHash, rightHash);
}

function getCookie(req, name) {
  const prefix = `${name}=`;
  const cookie = (req.headers.cookie || '').split(';').map(value => value.trim()).find(value => value.startsWith(prefix));
  return cookie ? cookie.slice(prefix.length) : '';
}

function isAdminSession(req, secret, sessions) {
  const [expiresAt, nonce, signature, extra] = getCookie(req, ADMIN_SESSION_COOKIE).split('.');
  if (!expiresAt || !nonce || !signature || extra !== undefined) return false;
  const expires = Number(expiresAt);
  if (!Number.isSafeInteger(expires) || expires <= Date.now() || expires > Date.now() + ADMIN_SESSION_TTL) return false;
  const expected = createHmac('sha256', secret).update(`${expiresAt}.${nonce}`).digest('base64url');
  return sessions.get(nonce) === expires && safeEqual(signature, expected);
}

function setAdminSession(res, req, secret, sessions) {
  const expiresAt = Date.now() + ADMIN_SESSION_TTL;
  const nonce = randomBytes(24).toString('base64url');
  for (const [key, expires] of sessions) if (expires <= Date.now()) sessions.delete(key);
  sessions.set(nonce, expiresAt);
  const payload = `${expiresAt}.${nonce}`;
  const signature = createHmac('sha256', secret).update(payload).digest('base64url');
  const secure = process.env.NODE_ENV === 'production' || req.secure;
  res.setHeader('Set-Cookie', `${ADMIN_SESSION_COOKIE}=${payload}.${signature}; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=${ADMIN_SESSION_TTL / 1000}${secure ? '; Secure' : ''}`);
}

function clearAdminSession(res, req, sessions) {
  const [, nonce] = getCookie(req, ADMIN_SESSION_COOKIE).split('.');
  if (nonce) sessions.delete(nonce);
  const secure = process.env.NODE_ENV === 'production' || req.secure;
  res.setHeader('Set-Cookie', `${ADMIN_SESSION_COOKIE}=; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=0${secure ? '; Secure' : ''}`);
}

async function getContent() {
  if (!dbReady()) return bundledContent();
  try {
    const [site, members, projects] = await Promise.all([
      Site.findOne({ key: 'main' }).lean(),
      Member.find().sort({ order: 1, name: 1 }).lean(),
      Project.find({ published: true }).sort({ order: 1 }).lean()
    ]);
    const storedSlugs = new Set(members.map(member => member.slug));
    const bundledMembers = file.members.filter(member => !storedSlugs.has(member.slug));
    const bundledBySlug = new Map(file.members.map(member => [member.slug, member]));
    const storedMembers = members.map(member => {
      const photo = member.photo || bundledBySlug.get(member.slug)?.photo;
      return photo ? { ...member, photo } : member;
    });
    const company = { ...file.company, ...(site?.company || {}) };
    if (file.company.email) company.email = file.company.email;
    if (!company.phone) company.phone = file.company.phone;
    if (!company.story) company.story = file.company.story;
    if (!company.mission) company.mission = file.company.mission;
    if (!company.vision) company.vision = file.company.vision;
    if (file.company.social?.length) company.social = file.company.social;
    return { ...file, ...(site || {}), company, members: [...storedMembers, ...bundledMembers], projects };
  } catch (error) {
    console.error(`MongoDB content query failed (${error.name || 'Error'}); serving bundled content.`);
    return bundledContent();
  }
}

export function createApp({
  emailService = enquiryEmailService,
  databaseReady = dbReady,
  saveEnquiry = data => Enquiry.create(data),
  findEnquiries = () => Enquiry.find().sort({ createdAt: -1 }).limit(100).lean(),
  adminCredentials = {
    username: process.env.ADMIN_USERNAME || '',
    password: process.env.ADMIN_PASSWORD || '',
    sessionSecret: process.env.ADMIN_SESSION_SECRET || ''
  }
} = {}) {
  const app = express();
  const adminConfigured = Boolean(
    adminCredentials.username?.trim()
    && adminCredentials.password?.length >= 16
    && adminCredentials.sessionSecret?.length >= 32
  );
  const allowAdminLogin = rateLimiter({ max: 5 });
  const adminSessions = new Map();
  app.disable('x-powered-by');
  if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1);
  app.use((req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Content-Security-Policy': "default-src 'self'; img-src 'self' https: data:; style-src 'self' 'unsafe-inline' https://api.fontshare.com https://fonts.googleapis.com; font-src https://cdn.fontshare.com https://fonts.gstatic.com; script-src 'self'; frame-ancestors 'none'; base-uri 'self'"
    });
    next();
  });
  const wrap = fn => (req, res, next) => fn(req, res).catch(next);

  app.get('/api/content', wrap(async (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json(await getContent());
  }));

  const allow = rateLimiter();
  app.post('/api/enquiries', express.json({ limit: '20kb' }), wrap(async (req, res) => {
    if (!allow(req.ip)) return res.status(429).json({ message: 'Too many attempts. Please try again later.' });
    if (looksLikeSpam(req.body)) return res.status(400).json({ message: 'Your message could not be accepted. Please wait a moment and try again.' });
    const { ok, data, errors } = validateEnquiry(req.body);
    if (!ok) return res.status(422).json({ message: 'Please check the highlighted fields.', errors });
    if (!databaseReady()) return res.status(503).json({ message: 'The enquiry service is not available right now. Your message was not sent.' });
    await saveEnquiry(data);
    if (!emailService.configured) {
      console.warn('Enquiry saved; email notifications are not configured.');
      return res.status(201).json({ message: 'Your enquiry was received and saved. Email notification is not configured.' });
    }
    try {
      await emailService.send(data);
    } catch (error) {
      console.error(`Enquiry email delivery failed (${error.name || 'Error'}).`);
      return res.status(201).json({ message: 'Your enquiry was received and saved, but the email notification could not be sent.' });
    }
    res.status(201).json({ message: 'Enquiry received.' });
  }));

  app.get('/admin', (req, res) => {
    res.set({ 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' });
    res.sendFile(resolve(dist, 'admin.html'));
  });

  app.get('/api/admin/session', (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!adminConfigured) return res.status(503).json({ message: 'Admin access is not configured on the server.' });
    res.json({ authenticated: isAdminSession(req, adminCredentials.sessionSecret, adminSessions) });
  });

  app.post('/api/admin/login', express.json({ limit: '2kb' }), (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!adminConfigured) return res.status(503).json({ message: 'Admin access is not configured on the server.' });
    if (!allowAdminLogin(req.ip)) return res.status(429).json({ message: 'Too many login attempts. Try again later.' });
    const username = typeof req.body?.username === 'string' ? req.body.username : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const usernameMatches = safeEqual(username, adminCredentials.username);
    const passwordMatches = safeEqual(password, adminCredentials.password);
    if (!usernameMatches || !passwordMatches) return res.status(401).json({ message: 'Invalid username or password.' });
    setAdminSession(res, req, adminCredentials.sessionSecret, adminSessions);
    res.json({ authenticated: true });
  });

  app.post('/api/admin/logout', (req, res) => {
    clearAdminSession(res, req, adminSessions);
    res.status(204).end();
  });

  app.get('/api/admin/enquiries', wrap(async (req, res) => {
    res.set({ 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' });
    if (!adminConfigured) return res.status(503).json({ message: 'Admin access is not configured on the server.' });
    if (!isAdminSession(req, adminCredentials.sessionSecret, adminSessions)) return res.status(401).json({ message: 'Please sign in to view enquiries.' });
    if (!databaseReady()) return res.status(503).json({ message: 'The enquiry database is unavailable.' });
    const records = await findEnquiries();
    const enquiries = records.map(record => ({
      id: String(record._id || ''),
      createdAt: record.createdAt || null,
      fullName: record.fullName,
      email: record.email,
      subject: record.subject,
      phone: record.phone || '',
      organization: record.organization || '',
      service: record.service,
      budget: record.budget || '',
      description: record.description
    }));
    res.json({ enquiries });
  }));

  app.use('/api', (req, res) => res.status(404).json({ message: 'Not found' }));

  app.get('/robots.txt', (req, res) => res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${SITE_URL}/sitemap.xml\n`));
  app.get('/sitemap.xml', wrap(async (req, res) => {
    const urls = Object.keys(routes(await getContent())).map(p => `<url><loc>${encodeURI(SITE_URL + p)}</loc></url>`).join('');
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
  }));

  app.use(express.static(dist, {
    index: false,
    maxAge: '1h',
    setHeaders(res, path) {
      if (/(?:app\.(?:js|css)|admin\.js)$/i.test(path)) res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    }
  }));
  app.get('*', wrap(async (req, res) => {
    const path = req.path.replace(/(.)\/+$/, '$1');
    const { status, html } = renderHead(template, await getContent(), path, SITE_URL);
    res.set('Cache-Control', 'no-store').status(status).type('html').send(html);
  }));
  app.use((err, req, res, next) => {
    const status = err.status || err.statusCode || 500;
    if (status >= 500) console.error(`Request failed (${err.name || 'Error'}).`);
    res.status(status).json({ message: status < 500 ? 'Invalid request.' : 'Something went wrong. Please try again.' });
  });
  return app;
}

export const app = createApp();

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url)
  app.listen(PORT, () => console.log(`Eridanus site on ${SITE_URL}`));
