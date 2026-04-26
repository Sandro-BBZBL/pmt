import nodemailer from 'nodemailer';
import { env } from '../config/env';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

/**
 * Check if SMTP is configured
 */
export const isEmailConfigured = (): boolean => {
  return !!(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);
};

/**
 * Send an email using SMTP
 */
export const sendEmail = async (options: EmailOptions): Promise<boolean> => {
  if (!isEmailConfigured()) {
    console.log('📧 Email not configured. Would have sent:');
    console.log(`   To: ${options.to}`);
    console.log(`   Subject: ${options.subject}`);
    return false;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: `"Custom Craft PMT" <${env.SMTP_FROM}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
    });

    return true;
  } catch (error) {
    console.error('❌ Email send failed:', error);
    return false;
  }
};

/**
 * Send invite email with set-password link
 */
export const sendInviteEmail = async (
  email: string,
  firstName: string,
  token: string
): Promise<{ sent: boolean; inviteUrl: string }> => {
  const inviteUrl = `${env.FRONTEND_URL}/set-password?token=${token}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f4f5f7; }
        .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
        .card { background: white; border-radius: 12px; padding: 40px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
        .logo { text-align: center; margin-bottom: 32px; font-size: 24px; font-weight: 700; color: #6161FF; }
        h1 { color: #1c1f3e; font-size: 22px; margin-bottom: 16px; }
        p { color: #555; line-height: 1.6; }
        .btn { display: inline-block; background: #6161FF; color: white !important; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 24px 0; }
        .footer { text-align: center; margin-top: 32px; color: #999; font-size: 13px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="card">
          <div class="logo">⚡ Custom Craft PMT</div>
          <h1>Welcome, ${firstName}!</h1>
          <p>You've been invited to join the Custom Craft Project Management Tool. Click the button below to set your password and activate your account.</p>
          <p style="text-align: center;">
            <a href="${inviteUrl}" class="btn">Set Your Password</a>
          </p>
          <p>This link will expire in 48 hours.</p>
          <p>If you didn't expect this invitation, please ignore this email.</p>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} Custom Craft &middot; Project Management Tool
        </div>
      </div>
    </body>
    </html>
  `;

  const sent = await sendEmail({
    to: email,
    subject: 'Welcome to Custom Craft PMT — Set Your Password',
    html,
  });

  return { sent, inviteUrl };
};
