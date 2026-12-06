import nodemailer from 'nodemailer';

const defaultRecipient = 'eridanustechnologies@gmail.com';

export function createEnquiryEmailService({
  user,
  appPassword,
  recipient,
  createTransport = nodemailer.createTransport
} = {}) {
  const gmailUser = user?.trim();
  const password = appPassword?.replace(/\s/g, '');
  const to = recipient?.trim() || defaultRecipient;
  const transporter = gmailUser && password
    ? createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 12000,
      auth: { user: gmailUser, pass: password }
    })
    : null;

  return {
    configured: Boolean(transporter),
    send(data) {
      if (!transporter) throw new Error('Gmail SMTP is not configured.');
      const subject = data.subject.replace(/[\r\n]+/g, ' ');
      const lines = [
        `Name: ${data.fullName}`,
        `Email: ${data.email}`,
        `Phone: ${data.phone || 'Not provided'}`,
        `Organisation: ${data.organization || 'Not provided'}`,
        `Service: ${data.service}`,
        `Budget: ${data.budget || 'Not provided'}`,
        `Subject: ${subject}`,
        '',
        'Message:',
        data.description
      ];
      return transporter.sendMail({
        from: { name: 'Eridanus Technology Website', address: gmailUser },
        to,
        replyTo: data.email,
        subject: `Website enquiry: ${subject}`,
        text: lines.join('\n')
      });
    }
  };
}

export const enquiryEmailService = createEnquiryEmailService({
  user: process.env.GMAIL_USER,
  appPassword: process.env.GMAIL_APP_PASSWORD,
  recipient: process.env.ENQUIRY_EMAIL_TO
});
