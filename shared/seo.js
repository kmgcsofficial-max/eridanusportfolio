import { services } from './services.js';

const base = {
  '/': ['Eridanus Technology | Digital Services Agency','Web development, mobile app development, SEO, 3D modeling, college project support and game development.'],
  '/about': ['About Us | Eridanus Technology','Who Eridanus Technology is, what we do, who we serve and how we approach projects.'],
  '/services': ['Services | Eridanus Technology','Explore the digital services offered by Eridanus Technology.'],
  '/portfolio': ['Our Work | Eridanus Technology','Projects and case studies from Eridanus Technology.'],
  '/team': ['Our Team | Eridanus Technology','The people behind Eridanus Technology.'],
  '/credits': ['Credits | Eridanus Technology','Recognising everyone who contributes to Eridanus Technology.'],
  '/faqs': ['FAQs | Eridanus Technology','Answers about services, projects, payments, timelines and support.'],
  '/contact': ['Contact Us | Eridanus Technology','Tell Eridanus Technology about your project.'],
  '/privacy-policy': ['Privacy Policy | Eridanus Technology','How Eridanus Technology handles personal information.'],
  '/terms-and-conditions': ['Terms & Conditions | Eridanus Technology','Terms for using the website and services of Eridanus Technology.'],
  '/refund-policy': ['Refund & Cancellation Policy | Eridanus Technology','Cancellation and refund information for Eridanus Technology.']
};

export function routes(content) {
  const out = { ...base };
  for (const s of services) out[`/services/${s.slug}`] = [`${s.title} | Eridanus Technology`, s.short];
  for (const p of content.projects || []) out[`/portfolio/${p.slug}`] = [`${p.name} | Eridanus Technology`, p.description || p.name];
  for (const m of content.members || []) out[`/team/${m.slug}`] = [`${m.name} | Eridanus Technology`, m.bio || m.designation || m.name];
  return out;
}

export function meta(content, path) {
  const hit = routes(content)[path];
  return hit
    ? { found: true, title: hit[0], description: hit[1] }
    : { found: false, title: 'Page not found | Eridanus Technology', description: 'This page does not exist.' };
}
