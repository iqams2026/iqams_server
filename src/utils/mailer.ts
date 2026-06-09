import nodemailer from "nodemailer";

function getRequiredEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is required to send SMTP email.`);
  }

  return value;
}

function getSmtpUser() {
  return (
    process.env.SMTP_USER ??
    process.env.GMAIL_ID ??
    getRequiredEnv("SMTP_USER")
  );
}

function getSmtpPass() {
  return (
    process.env.SMTP_PASS ??
    process.env.GMAIL_APP_PASSWORD ??
    getRequiredEnv("SMTP_PASS")
  );
}

export async function sendMail(options: {
  html?: string;
  subject: string;
  text: string;
  to: string;
}) {
  const smtpUser = getSmtpUser();

  const transporter = nodemailer.createTransport({
    auth: {
      pass: getSmtpPass(),
      user: smtpUser,
    },
    host: process.env.SMTP_HOST ?? "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM ?? smtpUser,
    ...(options.html ? { html: options.html } : {}),
    ...(process.env.SMTP_REPLY_TO
      ? { replyTo: process.env.SMTP_REPLY_TO }
      : {}),
    subject: options.subject,
    text: options.text,
    to: options.to,
  });
}
