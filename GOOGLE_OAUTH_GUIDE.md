# Google OAuth 2.0 Setup & Troubleshooting Guide

## Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Setup Steps](#setup-steps)
4. [Configuration](#configuration)
5. [Common Errors & Solutions](#common-errors--solutions)
6. [Testing & Debugging](#testing--debugging)

---

## Overview

Google OAuth 2.0 allows users to sign into your application using their Google account. This guide covers:

- How to set up Google OAuth in your MERN stack
- Common errors and their solutions
- Security best practices

---

## Prerequisites

Before starting, ensure you have:

1. A Google Cloud Platform (GCP) project
2. OAuth 2.0 Credentials (Client ID & Client Secret)
3. Node.js with `passport-google-oauth2` installed
4. A `.env` file with your credentials

---

## Setup Steps

### Step 1: Get Google Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials (OAuth consent screen)
5. Generate Client ID & Client Secret
6. Add authorized redirect URIs:
   - `http://localhost:5000/api/auth/google/callback` (development)
   - `https://yourdomain.com/api/auth/google/callback` (production)

### Step 2: Install Dependencies

```bash
npm install passport-google-oauth2 passport
```

### Step 3: Set Environment Variables

Create/update `.env` file:

```
GOOGLE_CLIENT_ID=your_client_id_here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret_here
CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

---

## Configuration

### Passport Configuration (`config/passport.js`)

```javascript
require("dotenv").config();
var GoogleStrategy = require("passport-google-oauth2").Strategy;
const passport = require("passport");
const User = require("../models/users");

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.CALLBACK_URL,
    },
    async function (accessToken, refreshToken, profile, done) {
      try {
        let user = await User.findOne({ email: profile.email });
        if (!user) {
          user = await User.create({
            name: profile.displayName,
            email: profile.email,
            googleId: profile.id,
            password: "googleAuth",
          });
        }
        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    },
  ),
);

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

module.exports = passport;
```

### Routes Configuration (`routes/auth.js`)

```javascript
const express = require("express");
const router = express.Router();
const passport = require("passport");

// OAuth login route
router.get(
  "/google",
  passport.authenticate("google", { scope: ["email", "profile"] }),
);

// OAuth callback route
router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: "/failure",
  }),
  (req, res) => {
    const jwt = require("jsonwebtoken");
    const token = jwt.sign(
      { _id: req.user._id, email: req.user.email },
      process.env.JWT_KEY,
      { expiresIn: "1h" },
    );
    res.json({ message: "Login successful", token, user: req.user });
  },
);

// Failure route
router.get("/failure", (req, res) => {
  res.status(401).json({ message: "Google authentication failed" });
});

module.exports = router;
```

### Main Server File (`index.js`)

```javascript
require("dotenv").config();
require("./config/passport");
const express = require("express");
const passport = require("passport");
const app = express();

const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(passport.initialize());

app.use("/api/auth", require("./routes/auth"));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("❌ Error:", err.message);
  res.status(500).json({ message: err.message });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
```

---

## Common Errors & Solutions

### ❌ Error: `SELF_SIGNED_CERT_IN_CHAIN`

**Cause:** Your network (corporate proxy, VPN, or local setup) is intercepting HTTPS with a self-signed certificate.

**Solutions:**

#### Solution 1: Disable Certificate Verification (Development Only)

Add to your `.env` file:

```
NODE_TLS_REJECT_UNAUTHORIZED=0
```

#### Solution 2: Modify Passport Configuration

Update `config/passport.js`:

```javascript
const https = require('https');

const agent = new https.Agent({
  rejectUnauthorized: false
});

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.CALLBACK_URL,
      agent: agent  // Add this line
    },
    ...
  )
);
```

#### Solution 3: Use Proxy CA Certificate (Production)

If behind a corporate proxy:

1. Get the proxy's CA certificate from your network admin
2. Create an agent with the certificate:

```javascript
const fs = require('fs');
const https = require('https');

const ca = fs.readFileSync('./certs/proxy-ca.pem');
const agent = new https.Agent({ ca });

passport.use(new GoogleStrategy({ ...config, agent }, ...));
```

---

### ❌ Error: `Missing client ID or secret`

**Cause:** Environment variables not loaded properly.

**Solutions:**

1. Verify `.env` file exists in project root
2. Restart the server after adding `.env`
3. Check exact variable names match what's in code:
   - `GOOGLE_CLIENT_ID` ✓
   - `GOOGLE_CLIENT_SECRET` ✓
4. Ensure no spaces around `=` in `.env`:
   ```
   GOOGLE_CLIENT_ID=xxx       ❌ Wrong
   GOOGLE_CLIENT_ID = xxx     ❌ Wrong
   GOOGLE_CLIENT_ID=xxx       ✓ Correct
   ```

---

### ❌ Error: `Invalid Redirect URI`

**Cause:** The callback URL in Google Console doesn't match your code.

**Solutions:**

1. Go to Google Cloud Console → Credentials
2. Add/update Authorized redirect URIs:
   - Development: `http://localhost:5000/api/auth/google/callback`
   - Production: `https://yourdomain.com/api/auth/google/callback`
3. Ensure your code uses the same URL in `callbackURL`

---

### ❌ Error: `Callback URL mismatch`

**Cause:** The callback URL in OAuth settings doesn't match the route.

**Fix:**

1. Check `config/passport.js` → `callbackURL` value
2. Check Google Cloud Console → same URL
3. They **must match exactly** (including http/https)

---

### ❌ Error: `Cannot find module 'passport-google-oauth2'`

**Cause:** Package not installed.

**Fix:**

```bash
npm install passport passport-google-oauth2 dotenv
```

---

## Testing & Debugging

### Enable Debug Mode

Add to `index.js`:

```javascript
app.get("/api/auth/debug", (req, res) => {
  res.json({
    googleClientID: process.env.GOOGLE_CLIENT_ID ? "✓ Loaded" : "❌ Missing",
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET
      ? "✓ Loaded"
      : "❌ Missing",
    callbackURL: "http://localhost:5000/api/auth/google/callback",
  });
});
```

Visit `http://localhost:5000/api/auth/debug` to check if credentials are loaded.

### Test Flow

1. Access `http://localhost:5000/api/auth/google`
2. You should be redirected to Google login
3. After login, you'll be redirected to the callback URL
4. Check server logs for success/error messages

### Common Debug Checks

```javascript
// Add logging to passport.js
console.log("🔑 Google Client ID:", process.env.GOOGLE_CLIENT_ID ? "✓" : "❌");
console.log(
  "🔑 Google Client Secret:",
  process.env.GOOGLE_CLIENT_SECRET ? "✓" : "❌",
);

// Add logging to routes
router.get(
  "/google",
  (req, res, next) => {
    console.log("📍 OAuth flow started");
    next();
  },
  passport.authenticate("google", { scope: ["email", "profile"] }),
);
```

---

## Security Best Practices

⚠️ **DO NOT:**

- Commit `.env` file to git (add to `.gitignore`)
- Share Client Secret publicly
- Use `NODE_TLS_REJECT_UNAUTHORIZED=0` in production
- Store tokens in localStorage (use httpOnly cookies)

✓ **DO:**

- Use HTTPS in production
- Validate tokens on backend
- Set reasonable token expiration times
- Use environment variables for all secrets
- Implement CSRF protection

---

## Quick Reference Checklist

- [ ] Google Cloud Project created
- [ ] OAuth 2.0 credentials generated
- [ ] Client ID & Secret in `.env`
- [ ] Callback URL registered in Google Console
- [ ] Callback URL matches code
- [ ] `passport-google-oauth2` installed
- [ ] Passport configuration created
- [ ] Routes set up
- [ ] Testing successful
- [ ] `.env` added to `.gitignore`

---

## Useful Links

- [Google Cloud Console](https://console.cloud.google.com)
- [Passport-Google-OAuth2 Docs](http://www.passportjs.org/packages/passport-google-oauth2/)
- [OAuth 2.0 Overview](https://developers.google.com/identity/protocols/oauth2)
- [Google Identity Documentation](https://developers.google.com/identity)

---

**Last Updated:** February 17, 2026
