import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const link = new Schema({ label: String, url: String }, { _id: false });

export const Member = model('Member', new Schema({
  slug: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  designation: String, department: String, photo: String, bio: String,
  skills: [String], social: [link], contribution: String, joined: String,
  status: { type: String, enum: ['active','alumni','external'], default: 'active' },
  featured: Boolean, order: { type: Number, default: 0 }
}));

export const Project = model('Project', new Schema({
  slug: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  cover: String, gallery: [String], category: String, description: String,
  objective: String, challenges: String, solution: String, technologies: [String],
  contributors: [new Schema({ member: String, responsibility: String }, { _id: false })],
  acknowledgements: String, url: String, caseStudy: Boolean, featured: Boolean,
  published: { type: Boolean, default: false }, order: { type: Number, default: 0 }
}));

// Single document holding company details and the smaller lists.
export const Site = model('Site', new Schema({
  key: { type: String, unique: true, default: 'main' },
  company: Schema.Types.Mixed, specialThanks: [Schema.Types.Mixed],
  expertise: [Schema.Types.Mixed], achievements: [Schema.Types.Mixed], testimonials: [Schema.Types.Mixed]
}));

export const Enquiry = model('Enquiry', new Schema({
  fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160, match: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/ },
  subject: { type: String, required: true, trim: true, minlength: 3, maxlength: 160 },
  phone: { type: String, trim: true, maxlength: 30 },
  organization: { type: String, trim: true, maxlength: 120 },
  service: { type: String, required: true, trim: true, maxlength: 80 },
  budget: { type: String, trim: true, maxlength: 60 },
  description: { type: String, required: true, trim: true, minlength: 20, maxlength: 4000 }
}, { timestamps: true }));
