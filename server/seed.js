// Replaces CMS data in MongoDB with shared/content.json. Enquiries are never touched.
import { readFile } from 'node:fs/promises';
import mongoose from 'mongoose';
import { Member, Project, Site } from './models.js';
import dns from "node:dns";

dns.setServers(["1.1.1.1", "1.0.0.1"]);
if (!process.env.MONGODB_URI) { console.error('Set MONGODB_URI first.'); process.exit(1); }
const c = JSON.parse(await readFile(new URL('../shared/content.json', import.meta.url)));
await mongoose.connect(process.env.MONGODB_URI);
// Validate everything before deleting anything.
for (const d of c.members) await new Member(d).validate();
for (const d of c.projects) await new Project(d).validate();
await Member.deleteMany({}); await Member.insertMany(c.members);
await Project.deleteMany({}); await Project.insertMany(c.projects);
const { members, projects, ...site } = c;
await Site.replaceOne({ key: 'main' }, { key: 'main', ...site }, { upsert: true });
console.log(`Seeded ${members.length} members, ${projects.length} projects.`);
await mongoose.disconnect();
