// Sends email. No email service is connected yet, so this is the one place to add one (Resend, Postmark, SendGrid...).
// In development the message comes back so the page can show it as a test email. In production it is never shown.
export type Email = { to: string; subject: string; text: string; link: string };

export const isTestMode = () => process.env.NODE_ENV === 'development';

/** True when an email can reach someone: for now, only as an on-screen test email in development. */
export const emailReady = () => isTestMode();

export function resetEmail(to: string, name: string, token: string): Email {
  // The web address comes from settings, never from the visitor's request, so nobody can make us email a link to their own site.
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const link = new URL('/reset-password', process.env.APP_URL || (vercel ? `https://${vercel}` : 'http://localhost:3000'));
  link.searchParams.set('token', token);
  return {
    to, link: link.href, subject: 'Reset your Fade2stage password',
    text: `Hi ${name}, someone asked to reset your Fade2stage password. Use this link within 1 hour. If it wasn’t you, ignore this email; your password stays the same.`,
  };
}
