import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';
import { createApp, mongoConnection } from '../index.js';
import { Enquiry } from '../models.js';

const notifications = [];
const app = createApp({
  emailService: {
    configured: true,
    send: async data => notifications.push(data)
  }
});
const server = app.listen(0, '127.0.0.1');
await new Promise(resolve => server.once('listening', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const connected = await mongoConnection;
const validEnquiry = {
  fullName: 'Integration Test',
  email: 'integration@example.com',
  subject: 'Integration test',
  service: 'Web Development',
  description: 'This is an integration test message.',
  elapsed: 5000
};

after(async () => {
  await new Promise(resolve => server.close(resolve));
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
});

test('website pages and bundled content remain available', async () => {
  const [home, content, script, stylesheet, portrait, balamuraliPortrait, deepikaPortrait, jaiSuryaPortrait] = await Promise.all([
    fetch(`${origin}/`),
    fetch(`${origin}/api/content`),
    fetch(`${origin}/app.js`),
    fetch(`${origin}/app.css`),
    fetch(`${origin}/rajavarman.jpeg`),
    fetch(`${origin}/balamurali.png`),
    fetch(`${origin}/deepika.jpg`),
    fetch(`${origin}/jai-surya.jpg`)
  ]);
  assert.equal(home.status, 200);
  assert.equal(content.status, 200);
  assert.equal(portrait.status, 200);
  assert.equal(balamuraliPortrait.status, 200);
  assert.equal(deepikaPortrait.status, 200);
  assert.equal(jaiSuryaPortrait.status, 200);
  const data = await content.json();
  assert.equal(data.members.length, 6);
  assert.equal(data.company.phone, '+91 63824 94538');
  assert.match(data.company.story, /five postgraduate students/);
  assert.equal(data.company.mission, 'To transform ideas into impactful digital solutions through creativity, innovation and accessible technology.');
  assert.equal(data.company.vision, 'To become a trusted digital technology brand inspiring innovation and empowering the next generation of creators.');
  assert.equal(data.members.find(member => member.slug === 'rajavarman')?.photo, '/rajavarman.jpeg');
  assert.equal(data.members.find(member => member.slug === 'balamurali')?.photo, '/balamurali.png');
  assert.equal(data.members.find(member => member.slug === 'jai-surya')?.name, 'Jai Surya');
  assert.equal(data.members.find(member => member.slug === 'jai-surya')?.department, 'Cloud, Media');
  assert.equal(data.members.find(member => member.slug === 'deepika')?.photo, '/deepika.jpg');
  assert.equal(home.headers.get('cache-control'), 'no-store');
  assert.equal(content.headers.get('cache-control'), 'no-store');
  assert.equal(script.headers.get('cache-control'), 'no-cache, must-revalidate');
  assert.equal(stylesheet.headers.get('cache-control'), 'no-cache, must-revalidate');
});

test('invalid enquiry returns field errors without requiring MongoDB', async () => {
  const response = await fetch(`${origin}/api/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...validEnquiry, subject: '' })
  });
  const body = await response.json();
  assert.equal(response.status, 422);
  assert.ok(body.errors.subject);
});

test('honeypot submissions are rejected', async () => {
  const response = await fetch(`${origin}/api/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...validEnquiry, website: 'filled' })
  });
  assert.equal(response.status, 400);
});

test('valid enquiries are saved even when email delivery is not configured', async () => {
  const saved = [];
  const unavailableApp = createApp({
    emailService: { configured: false },
    databaseReady: () => true,
    saveEnquiry: async data => saved.push(data)
  });
  const unavailableServer = unavailableApp.listen(0, '127.0.0.1');
  await new Promise(resolve => unavailableServer.once('listening', resolve));
  try {
    const response = await fetch(`http://127.0.0.1:${unavailableServer.address().port}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validEnquiry)
    });
    assert.equal(response.status, 201);
    assert.match((await response.json()).message, /received and saved/);
    assert.equal(saved.length, 1);
  } finally {
    await new Promise(resolve => unavailableServer.close(resolve));
  }
});

test('valid enquiry is persisted and passed to the email service', async () => {
  const saved = [];
  const sent = [];
  const deliveryApp = createApp({
    emailService: { configured: true, send: async data => sent.push(data) },
    databaseReady: () => true,
    saveEnquiry: async data => saved.push(data)
  });
  const deliveryServer = deliveryApp.listen(0, '127.0.0.1');
  await new Promise(resolve => deliveryServer.once('listening', resolve));
  try {
    const response = await fetch(`http://127.0.0.1:${deliveryServer.address().port}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validEnquiry, elapsed: 5000 })
    });
    assert.equal(response.status, 201);
    assert.equal(saved.length, 1);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].email, validEnquiry.email);
    assert.equal(sent[0].description, validEnquiry.description);
    assert.equal(saved[0].subject, validEnquiry.subject);
  } finally {
    await new Promise(resolve => deliveryServer.close(resolve));
  }
});

test('email delivery failure reports that the enquiry was still saved', async () => {
  const saved = [];
  const deliveryApp = createApp({
    emailService: { configured: true, send: async () => { throw new Error('SMTP unavailable'); } },
    databaseReady: () => true,
    saveEnquiry: async data => saved.push(data)
  });
  const deliveryServer = deliveryApp.listen(0, '127.0.0.1');
  await new Promise(resolve => deliveryServer.once('listening', resolve));
  try {
    const response = await fetch(`http://127.0.0.1:${deliveryServer.address().port}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validEnquiry, elapsed: 5000 })
    });
    assert.equal(response.status, 201);
    assert.match((await response.json()).message, /received and saved/);
    assert.equal(saved.length, 1);
  } finally {
    await new Promise(resolve => deliveryServer.close(resolve));
  }
});

test('admin enquiries page requires login and lists stored enquiries', async () => {
  const adminApp = createApp({
    databaseReady: () => true,
    adminCredentials: {
      username: 'test-admin',
      password: 'test-only-password-12345',
      sessionSecret: 'test-session-secret-that-is-long-enough-1234567890'
    },
    findEnquiries: async () => [{
      _id: 'enquiry-id',
      createdAt: new Date('2026-01-02T03:04:05.000Z'),
      fullName: 'Private Test',
      email: 'private@example.com',
      subject: 'Test enquiry',
      service: 'Web Development',
      description: 'A private integration test enquiry.'
    }]
  });
  const adminServer = adminApp.listen(0, '127.0.0.1');
  await new Promise(resolve => adminServer.once('listening', resolve));
  const adminOrigin = `http://127.0.0.1:${adminServer.address().port}`;
  try {
    const page = await fetch(`${adminOrigin}/admin`);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /Enquiry inbox/);

    const denied = await fetch(`${adminOrigin}/api/admin/enquiries`);
    assert.equal(denied.status, 401);

    const badLogin = await fetch(`${adminOrigin}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'test-admin', password: 'wrong-password' })
    });
    assert.equal(badLogin.status, 401);

    const login = await fetch(`${adminOrigin}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'test-admin', password: 'test-only-password-12345' })
    });
    assert.equal(login.status, 200);
    const cookie = login.headers.get('set-cookie')?.split(';', 1)[0];
    assert.ok(cookie);

    const response = await fetch(`${adminOrigin}/api/admin/enquiries`, { headers: { Cookie: cookie } });
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.enquiries.length, 1);
    assert.equal(body.enquiries[0].email, 'private@example.com');

    await fetch(`${adminOrigin}/api/admin/logout`, { method: 'POST', headers: { Cookie: cookie } });
    const loggedOut = await fetch(`${adminOrigin}/api/admin/enquiries`, { headers: { Cookie: cookie } });
    assert.equal(loggedOut.status, 401);
  } finally {
    await new Promise(resolve => adminServer.close(resolve));
  }
});

test('malformed JSON receives a client error', async () => {
  const response = await fetch(`${origin}/api/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{invalid'
  });
  assert.equal(response.status, 400);
});

test('valid enquiries require an available MongoDB connection', async () => {
  if (connected) return;
  const response = await fetch(`${origin}/api/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(validEnquiry)
  });
  assert.equal(response.status, 503);
  assert.match((await response.json()).message, /not available/);
});

test('valid enquiries are persisted in MongoDB', { skip: !connected }, async () => {
  const marker = randomUUID();
  const payload = {
    ...validEnquiry,
    email: `integration-${marker}@example.com`,
    subject: `Integration ${marker}`
  };
  try {
    notifications.length = 0;
    const response = await fetch(`${origin}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    assert.equal(response.status, 201);
    const stored = await Enquiry.findOne({ email: payload.email, subject: payload.subject }).lean();
    assert.equal(stored.fullName, payload.fullName);
    assert.equal(stored.description, payload.description);
    assert.equal(notifications.length, 1);
    assert.equal(notifications[0].email, payload.email);
    assert.equal(notifications[0].description, payload.description);
  } finally {
    await Enquiry.deleteOne({ email: payload.email, subject: payload.subject });
  }
});
