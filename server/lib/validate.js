import { services } from '../../shared/services.js';

export const serviceOptions = [...services.map(s => s.title), 'Not sure yet'];
const limits = { fullName: 100, email: 160, subject: 160, phone: 30, organization: 120, service: 80, budget: 60, description: 4000 };

export function validateEnquiry(body = {}) {
  const data = {}, errors = {};
  for (const [key, max] of Object.entries(limits)) {
    const v = typeof body?.[key] === 'string' ? body[key].normalize('NFC').replace(/\0/g, '').trim() : '';
    if (v.length > max) errors[key] = `Please keep this under ${max} characters.`;
    data[key] = v;
  }
  if (data.fullName.length < 2) errors.fullName = 'Please enter your full name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) errors.email = 'Please enter a valid email address.';
  if (data.subject.length < 3) errors.subject = 'Please enter a subject.';
  if (data.phone && !/^\+?[\d\s()-]{7,30}$/.test(data.phone)) errors.phone = 'Please enter a valid phone number.';
  if (!serviceOptions.includes(data.service)) errors.service = 'Please choose a service.';
  if (!errors.description && data.description.length < 20) errors.description = 'Please describe your project in at least 20 characters.';
  return { ok: Object.keys(errors).length === 0, data, errors };
}

// Honeypot field must be empty; humans need more than 3 seconds to fill the form.
export const looksLikeSpam = body => {
  const payload = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  return Boolean(payload.website) || !(Number(payload.elapsed) >= 3000);
};

export function rateLimiter({ max = 5, windowMs = 15 * 60_000, maxKeys = 5000 } = {}) {
  const hits = new Map();
  return (key, now = Date.now()) => {
    if (hits.size >= maxKeys) {
      for (const [k, v] of hits) if (now - v.at(-1) >= windowMs) hits.delete(k);
      if (hits.size >= maxKeys && !hits.has(key)) return false;
    }
    const recent = (hits.get(key) || []).filter(t => now - t < windowMs);
    if (recent.length >= max) { hits.set(key, recent); return false; }
    recent.push(now); hits.set(key, recent); return true;
  };
}
