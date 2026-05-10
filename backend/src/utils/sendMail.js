import nodemailer from 'nodemailer';

let cachedTransport;

const getTransport = () => {
  if (cachedTransport) return cachedTransport;

  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!user || !pass) {
    throw new Error('Missing EMAIL_USER or EMAIL_PASS for Nodemailer transport.');
  }

  cachedTransport = nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  });

  return cachedTransport;
};

export const sendTransactionalEmail = async ({ to, subject, text, html }) => {
  const fromUser = process.env.EMAIL_USER;

  try {
    const transport = getTransport();
    const info = await transport.sendMail({
      from: `"Service Hub Support" <${fromUser}>`,
      to,
      subject,
      text,
      html,
    });
    console.info('[Mail] Sent message id:', info.messageId);
    return info;
  } catch (error) {
    console.error('[Mail] Failed:', error.message);
    throw error;
  }
};
