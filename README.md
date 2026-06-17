# SVA Consults — Website + Contact Form Backend

## Files

```
enterprise-consulting.html   ← The full website (open in browser)
sva-backend/
  server.js                  ← Node.js API server
  package.json               ← Dependencies
  .env.example               ← Copy to .env and fill in SMTP details
  README.md                  ← This file
```

---

## Quick Start

### Step 1 — Install dependencies
```bash
cd sva-backend
npm install
```

### Step 2 — Configure email
```bash
cp .env.example .env
```
Open `.env` and fill in your SMTP credentials (see options below).

### Step 3 — Start the server
```bash
npm start
```

The server starts at **http://localhost:3000**  
Open the website at: **http://localhost:3000/enterprise-consulting.html**

---

## Email / SMTP Setup

### Option A: Gmail (easiest)
1. Go to [myaccount.google.com](https://myaccount.google.com) → **Security** → **2-Step Verification** → turn on
2. Search for **App Passwords** → create one for "Mail"
3. Paste the 16-character password into `.env` as `SMTP_PASS`

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=office@svaconsults.com
SMTP_PASS=xxxx xxxx xxxx xxxx
```

### Option B: Hostinger / cPanel
If your domain `svaconsults.com` is hosted on Hostinger:
```env
SMTP_HOST=smtp.hostinger.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=office@svaconsults.com
SMTP_PASS=your_email_account_password
```

### Option C: Zoho Mail
```env
SMTP_HOST=smtp.zoho.in
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=office@svaconsults.com
SMTP_PASS=your_zoho_password
```

---

## What happens when the form is submitted

1. User fills in Name + Email (required) + Phone + Message (optional)
2. Frontend sends a `POST /api/contact` JSON request to the server
3. Server validates and sanitises all inputs
4. **Two emails are sent:**
   - **Notification** → `office@svaconsults.com` with all the enquiry details and a Reply button
   - **Auto-reply** → the person who submitted the form, confirming receipt
5. The modal shows a success screen

If the API is unreachable (e.g. static hosting without a backend), the form falls back to opening the user's mail client with everything pre-filled.

---

## Deploying to Production

### On a VPS / DigitalOcean / AWS EC2
```bash
# Install PM2 to keep the server running
npm install -g pm2
pm2 start server.js --name sva-api
pm2 save
pm2 startup
```
Then point your domain's Nginx/Apache reverse proxy to `localhost:3000`.

### On Railway / Render / Fly.io (free tiers)
- Push this `sva-backend/` folder as a new project
- Set all `.env` variables in the platform's environment settings
- The platform assigns a URL — update the frontend `fetch('/api/contact', ...)` to the full URL

### On Vercel / Netlify (serverless)
Convert `server.js` to a serverless function (contact us — we can provide a Vercel-ready version).

---

## Security Notes
- Never commit `.env` to Git — add it to `.gitignore`
- All inputs are sanitised (HTML entities escaped, length-capped)
- Rate limiting can be added with `express-rate-limit` if needed
- For production, set `CORS_ORIGIN=https://www.svaconsults.com`
