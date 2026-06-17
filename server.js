/**
 * SVA Consults — Contact Form API
 * Node.js + Express + Nodemailer
 *
 * Setup:
 *   1. npm install
 *   2. Copy .env.example → .env and fill in your SMTP credentials
 *   3. node server.js
 *
 * The frontend HTML file should be served from this same server OR
 * deployed separately with the CORS_ORIGIN env var set correctly.
 */

require('dotenv').config();
const express    = require('express');
const nodemailer = require('nodemailer');
const cors       = require('cors');
const path       = require('path');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── MIDDLEWARE ───────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS — allow your deployed frontend domain, or all origins in dev
const allowedOrigin = process.env.CORS_ORIGIN || '*';
app.use(cors({
  origin: allowedOrigin,
  methods: ['GET', 'POST'],
}));

// Serve the HTML file from the parent directory so you can open it directly
app.use(express.static(path.join(__dirname, '..')));

// ── NODEMAILER TRANSPORT ─────────────────────────────────────────────────
// Supports Gmail (App Password), any SMTP, or Hostinger / cPanel webmail
const transporter = nodemailer.createTransport({
  host:   process.env.SMTP_HOST   || 'smtp.gmail.com',
  port:   parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true', // true for port 465
  auth: {
    user: process.env.SMTP_USER,   // e.g. office@svaconsults.com
    pass: process.env.SMTP_PASS,   // App Password or SMTP password
  },
  tls: {
    rejectUnauthorized: false,     // allows self-signed certs on some hosts
  },
});

// ── SIMPLE INPUT SANITISER ───────────────────────────────────────────────
function sanitise(str = '') {
  return String(str)
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .trim()
    .slice(0, 2000);
}

function isValidEmail(email = '') {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

// ── CONTACT ENDPOINT ─────────────────────────────────────────────────────
app.post('/api/contact', async (req, res) => {
  const { name, email, phone, message } = req.body || {};

  // Basic validation
  if (!name || !name.trim()) {
    return res.status(400).json({ ok: false, error: 'Name is required.' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ ok: false, error: 'Valid email is required.' });
  }

  const safeName    = sanitise(name);
  const safeEmail   = sanitise(email);
  const safePhone   = sanitise(phone || 'Not provided');
  const safeMessage = sanitise(message || 'No additional message.');

  // ── Email to SVA Consults (notification) ──────────────────────────────
  const notificationMail = {
    from:    `"SVA Consults Website" <${process.env.SMTP_USER}>`,
    to:      'office@svaconsults.com',
    replyTo: safeEmail,
    subject: `New Enquiry — ${safeName}`,
    html: `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0a0a0a;font-family:Inter,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0a;padding:40px 20px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#17181B;border:1px solid rgba(255,255,255,0.08);border-radius:8px;overflow:hidden;max-width:560px;">
        <!-- Header -->
        <tr>
          <td style="background:#0D0E11;padding:24px 32px;border-bottom:1px solid rgba(255,255,255,0.06);">
            <table cellpadding="0" cellspacing="0"><tr>
              <td style="width:24px;height:24px;background:#3B82F6;border-radius:3px;clip-path:polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%);margin-right:10px;"></td>
              <td style="font-size:16px;font-weight:700;color:#F5F5F7;letter-spacing:-0.3px;padding-left:10px;">SVA Consults</td>
            </tr></table>
          </td>
        </tr>
        <!-- Body -->
        <tr><td style="padding:32px;">
          <p style="font-size:11px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:#3B82F6;margin:0 0 12px;">New Website Enquiry</p>
          <h1 style="font-size:22px;font-weight:700;color:#F5F5F7;margin:0 0 24px;letter-spacing:-0.5px;">You have a new message</h1>

          <table width="100%" cellpadding="0" cellspacing="0">
            <tr><td style="padding:14px 0;border-bottom:1px solid rgba(255,255,255,0.05);">
              <p style="margin:0 0 4px;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;color:#4A4A52;">Full Name</p>
              <p style="margin:0;font-size:15px;color:#E8E8E8;">${safeName}</p>
            </td></tr>
            <tr><td style="padding:14px 0;border-bottom:1px solid rgba(255,255,255,0.05);">
              <p style="margin:0 0 4px;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;color:#4A4A52;">Email Address</p>
              <p style="margin:0;font-size:15px;color:#E8E8E8;"><a href="mailto:${safeEmail}" style="color:#3B82F6;text-decoration:none;">${safeEmail}</a></p>
            </td></tr>
            <tr><td style="padding:14px 0;border-bottom:1px solid rgba(255,255,255,0.05);">
              <p style="margin:0 0 4px;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;color:#4A4A52;">Phone Number</p>
              <p style="margin:0;font-size:15px;color:#E8E8E8;">${safePhone}</p>
            </td></tr>
            <tr><td style="padding:14px 0;">
              <p style="margin:0 0 8px;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;color:#4A4A52;">Message</p>
              <p style="margin:0;font-size:14px;color:#8A8A8E;line-height:1.6;white-space:pre-wrap;">${safeMessage}</p>
            </td></tr>
          </table>

          <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:28px;">
            <tr><td>
              <a href="mailto:${safeEmail}?subject=Re: Your enquiry to SVA Consults"
                 style="display:inline-block;background:#3B82F6;color:#fff;font-size:13px;font-weight:600;padding:12px 28px;border-radius:4px;text-decoration:none;letter-spacing:0.02em;">
                Reply to ${safeName}
              </a>
            </td></tr>
          </table>
        </td></tr>
        <!-- Footer -->
        <tr><td style="padding:20px 32px;border-top:1px solid rgba(255,255,255,0.05);">
          <p style="margin:0;font-size:11px;color:#4A4A52;line-height:1.5;">
            This message was submitted via the contact form on svaconsults.com.<br>
            © 2025 SVA Consults Pvt. Ltd. — office@svaconsults.com
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    text: `New enquiry from ${safeName}\n\nEmail: ${safeEmail}\nPhone: ${safePhone}\n\nMessage:\n${safeMessage}`,
  };

  // ── Auto-reply to the enquirer ─────────────────────────────────────────
  const autoReplyMail = {
    from:    `"SVA Consults" <${process.env.SMTP_USER}>`,
    to:      safeEmail,
    subject: `We've received your message — SVA Consults`,
    html: `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#0a0a0a;font-family:Inter,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0a;padding:40px 20px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#17181B;border:1px solid rgba(255,255,255,0.08);border-radius:8px;overflow:hidden;max-width:560px;">
        <tr>
          <td style="background:#0D0E11;padding:24px 32px;border-bottom:1px solid rgba(255,255,255,0.06);">
            <table cellpadding="0" cellspacing="0"><tr>
              <td style="font-size:16px;font-weight:700;color:#F5F5F7;letter-spacing:-0.3px;">SVA Consults</td>
            </tr></table>
          </td>
        </tr>
        <tr><td style="padding:36px 32px;">
          <p style="font-size:11px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:#3B82F6;margin:0 0 12px;">Message Received</p>
          <h1 style="font-size:22px;font-weight:700;color:#F5F5F7;margin:0 0 16px;letter-spacing:-0.5px;">Thank you, ${safeName}.</h1>
          <p style="font-size:14px;color:#8A8A8E;line-height:1.7;margin:0 0 24px;">
            We've received your enquiry and a member of our team will review it and be in touch with you shortly.
          </p>
          <p style="font-size:14px;color:#8A8A8E;line-height:1.7;margin:0 0 32px;">
            In the meantime, if you have any additional information to share, you can reply directly to this email.
          </p>
          <p style="font-size:13px;color:#4A4A52;margin:0;">
            SVA Consults<br>
            Sri Venkateshwara Associates<br>
            Medchal (Malkajgiri), Telangana, India<br>
            <a href="mailto:office@svaconsults.com" style="color:#3B82F6;text-decoration:none;">office@svaconsults.com</a>
          </p>
        </td></tr>
        <tr><td style="padding:20px 32px;border-top:1px solid rgba(255,255,255,0.05);">
          <p style="margin:0;font-size:11px;color:#4A4A52;">© 2025 SVA Consults Pvt. Ltd.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    text: `Hi ${safeName},\n\nThank you for reaching out to SVA Consults. We have received your message and will be in touch shortly.\n\nSVA Consults\noffice@svaconsults.com`,
  };

  try {
    await transporter.sendMail(notificationMail);
    await transporter.sendMail(autoReplyMail);
    return res.status(200).json({ ok: true, message: 'Email sent successfully.' });
  } catch (err) {
    console.error('Email send error:', err.message);
    return res.status(500).json({ ok: false, error: 'Failed to send email. Please try again.' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'SVA Consults Contact API', time: new Date().toISOString() });
});

// ── START ────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n✅  SVA Consults API running at http://localhost:${PORT}`);
  console.log(`   Contact endpoint: POST http://localhost:${PORT}/api/contact`);
  console.log(`   Website:          http://localhost:${PORT}/enterprise-consulting.html\n`);
});
