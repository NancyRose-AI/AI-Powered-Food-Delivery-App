const { logger } = require('../config/logger');

const hasSmtpConfig = () =>
  process.env.SMTP_HOST &&
  process.env.SMTP_USER &&
  process.env.SMTP_PASS &&
  !process.env.SMTP_HOST.includes('example.com') &&
  !process.env.SMTP_USER.includes('example_') &&
  !process.env.SMTP_PASS.includes('example_');

const createTransport = () => {
  let nodemailer;
  try {
    nodemailer = require('nodemailer');
  } catch (error) {
    throw Object.assign(new Error('Nodemailer is not installed. Run npm install in backend after adding the dependency.'), {
      cause: error
    });
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true' || Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

const sendMail = async ({ to, subject, text }) => {
  if (!hasSmtpConfig()) {
    logger.warn('SMTP is not configured; skipping email sending.');
    console.log(`[DEVELOPMENT] Email for ${to}: ${text}`);
    return true; // Return true to allow flow to proceed
  }

  const transport = createTransport();
  await transport.sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to,
    subject,
    text
  });
  return true;
};

const sendNotification = async (email, subject, text) => {
  const sent = await sendMail({ to: email, subject, text });
  if (!sent) {
    logger.info('Development notification email fallback', { email, subject, text });
  }
  return sent;
};

const sendSupportEmail = async (user, subject, description) => {
  const text = `
    New Support Request:
    --------------------
    User Name: ${user.name}
    User Email: ${user.email}
    Subject: ${subject}
    Description: ${description}
    Timestamp: ${new Date().toISOString()}
  `;
  return await sendMail({
    to: process.env.SUPPORT_EMAIL,
    subject: `Support Request: ${subject}`,
    text
  });
};

module.exports = { sendNotification, sendSupportEmail };
