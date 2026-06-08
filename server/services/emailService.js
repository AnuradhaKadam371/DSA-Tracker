import nodemailer from 'nodemailer';

const createTransporter = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587', 10),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

export const sendVerificationEmail = async (email, token) => {
  const transporter = createTransporter();
  const url = `${process.env.CLIENT_URL}/verify-email/${token}`;

  if (!transporter) {
    console.log(`[DEV] Verification link: ${url}`);
    return;
  }

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Verify your DSA Tracker account',
    html: `<p>Click <a href="${url}">here</a> to verify your email.</p><p>Or copy: ${url}</p>`,
  });
};

export const sendPasswordResetEmail = async (email, token) => {
  const transporter = createTransporter();
  const url = `${process.env.CLIENT_URL}/reset-password/${token}`;

  if (!transporter) {
    console.log(`[DEV] Password reset link: ${url}`);
    return;
  }

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Reset your DSA Tracker password',
    html: `<p>Click <a href="${url}">here</a> to reset your password.</p><p>Link expires in 1 hour.</p>`,
  });
};
