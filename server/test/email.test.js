import test from 'node:test';
import assert from 'node:assert/strict';
import { createEnquiryEmailService } from '../lib/enquiry-email.js';

const data = {
  fullName: 'Test Person',
  email: 'test@example.com',
  subject: 'Website\r\nenquiry',
  phone: '+91 12345 67890',
  organization: 'Example Co.',
  service: 'Web Development',
  budget: '₹50,000',
  description: 'I would like to discuss a new website project.'
};

test('Gmail enquiry notification includes all submitted details and reply-to', async () => {
  let transportConfig;
  let message;
  const service = createEnquiryEmailService({
    user: 'sender@gmail.com',
    appPassword: 'abcd efgh ijkl mnop',
    createTransport: config => {
      transportConfig = config;
      return { sendMail: async value => { message = value; } };
    }
  });

  assert.equal(service.configured, true);
  await service.send(data);
  assert.equal(transportConfig.host, 'smtp.gmail.com');
  assert.equal(transportConfig.auth.pass, 'abcdefghijklmnop');
  assert.equal(message.to, 'eridanustechnologies@gmail.com');
  assert.equal(message.replyTo, data.email);
  assert.equal(message.subject, 'Website enquiry: Website enquiry');
  for (const value of Object.values(data)) assert.ok(message.text.includes(value.replace(/[\r\n]+/g, ' ')));
});

test('Gmail enquiry notification is unavailable without an app password', () => {
  assert.equal(createEnquiryEmailService({ user: 'sender@gmail.com' }).configured, false);
});
