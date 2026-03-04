import nodemailer from 'nodemailer';

const sendEmail = async ({ to, subject, html, text }) => {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const mailOptions = {
    from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
    to,
    subject,
    html,
    text,
  };

  await transporter.sendMail(mailOptions);
};

// Email templates
export const emailTemplates = {
  verifyEmail: (name, verificationUrl) => ({
    subject: 'Verify Your Email - EventPro',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a1628; color: #ffffff; border-radius: 12px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #1e3a5f, #0a1628); padding: 40px 30px; text-align: center;">
          <h1 style="color: #d4af37; margin: 0; font-size: 28px;">EventPro</h1>
          <p style="color: #94a3b8; margin-top: 8px;">Enterprise Event Management</p>
        </div>
        <div style="padding: 30px;">
          <h2 style="color: #ffffff; margin-top: 0;">Welcome, ${name}! 🎉</h2>
          <p style="color: #94a3b8; line-height: 1.6;">Thank you for joining EventPro. Please verify your email address to get started.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationUrl}" style="background: linear-gradient(135deg, #d4af37, #b8962e); color: #0a1628; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">Verify Email</a>
          </div>
          <p style="color: #64748b; font-size: 14px;">This link expires in 24 hours. If you didn't create an account, please ignore this email.</p>
        </div>
        <div style="background: #0d1f3c; padding: 20px 30px; text-align: center;">
          <p style="color: #64748b; font-size: 12px; margin: 0;">© ${new Date().getFullYear()} EventPro. All rights reserved.</p>
        </div>
      </div>
    `,
  }),

  resetPassword: (name, resetUrl) => ({
    subject: 'Reset Your Password - EventPro',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a1628; color: #ffffff; border-radius: 12px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #1e3a5f, #0a1628); padding: 40px 30px; text-align: center;">
          <h1 style="color: #d4af37; margin: 0; font-size: 28px;">EventPro</h1>
        </div>
        <div style="padding: 30px;">
          <h2 style="color: #ffffff; margin-top: 0;">Password Reset Request</h2>
          <p style="color: #94a3b8; line-height: 1.6;">Hi ${name}, we received a request to reset your password.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background: linear-gradient(135deg, #d4af37, #b8962e); color: #0a1628; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">Reset Password</a>
          </div>
          <p style="color: #64748b; font-size: 14px;">This link expires in 1 hour. If you didn't request this, please ignore this email.</p>
        </div>
        <div style="background: #0d1f3c; padding: 20px 30px; text-align: center;">
          <p style="color: #64748b; font-size: 12px; margin: 0;">© ${new Date().getFullYear()} EventPro. All rights reserved.</p>
        </div>
      </div>
    `,
  }),

  bookingConfirmation: (name, eventTitle, bookingRef, ticketDetails) => ({
    subject: `Booking Confirmed - ${eventTitle} | EventPro`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a1628; color: #ffffff; border-radius: 12px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #1e3a5f, #0a1628); padding: 40px 30px; text-align: center;">
          <h1 style="color: #d4af37; margin: 0; font-size: 28px;">EventPro</h1>
        </div>
        <div style="padding: 30px;">
          <h2 style="color: #ffffff; margin-top: 0;">Booking Confirmed! 🎉</h2>
          <p style="color: #94a3b8; line-height: 1.6;">Hi ${name}, your booking has been confirmed.</p>
          <div style="background: #1e3a5f; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <p style="color: #d4af37; font-weight: bold; margin: 0 0 8px;">Event: ${eventTitle}</p>
            <p style="color: #94a3b8; margin: 0 0 8px;">Booking Reference: <strong style="color: #ffffff;">${bookingRef}</strong></p>
            <p style="color: #94a3b8; margin: 0;">${ticketDetails}</p>
          </div>
          <p style="color: #64748b; font-size: 14px;">Your tickets have been attached to this email. You can also view them in your dashboard.</p>
        </div>
        <div style="background: #0d1f3c; padding: 20px 30px; text-align: center;">
          <p style="color: #64748b; font-size: 12px; margin: 0;">© ${new Date().getFullYear()} EventPro. All rights reserved.</p>
        </div>
      </div>
    `,
  }),
};

export default sendEmail;
