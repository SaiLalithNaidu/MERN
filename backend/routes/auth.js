const express = require("express");
const router = express.Router();
const passport = require("passport");
const authMiddleware = require("../middleware/auth");
const jwt = require("jsonwebtoken");

const googleCallbackURL =
  process.env.GOOGLE_CALLBACK_URL ||
  "http://localhost:5000/api/auth/google/callback";

/**
 * ============================================
 * ROUTE 1: GET /api/auth/debug - DEBUG ENDPOINT
 * ============================================
 * Purpose: Check if Google OAuth credentials are loaded from environment variables
 *
 * Response: Shows status of Google credentials (loaded or missing)
 *
 * NOTE: Remove this in production - only for development/debugging
 */
router.get("/debug", (req, res) => {
  res.json({
    googleClientID: process.env.GOOGLE_CLIENT_ID ? "✓ Loaded" : "❌ Missing",
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET
      ? "✓ Loaded"
      : "❌ Missing",
    callbackURL: googleCallbackURL,
    credentials: {
      id: process.env.GOOGLE_CLIENT_ID || "NOT SET",
      secret: process.env.GOOGLE_CLIENT_SECRET ? "***HIDDEN***" : "NOT SET",
    },
  });
});

/**
 * ============================================
 * ROUTE 2: GET /api/auth/google - INITIATE GOOGLE OAUTH FLOW
 * ============================================
 * Purpose: Redirect user to Google login page for authentication
 *
 * Flow:
 * 1. User clicks login with Google
 * 2. This route redirects to Google's OAuth consent screen
 * 3. User authorizes the app to access their email and profile
 * 4. Google redirects back to /api/auth/google/callback
 */
router.get(
  "/google",
  (req, res, next) => {
    console.log("📍 Request to /google - starting OAuth flow");
    next();
  },
  passport.authenticate("google", { scope: ["email", "profile"] }),
);

/**
 * ============================================
 * ROUTE 3: GET /api/auth/google/callback - GOOGLE OAUTH CALLBACK
 * ============================================
 * Purpose: Handle Google's OAuth callback after user authorization
 *
 * Flow:
 * 1. Google redirects here with authorization code
 * 2. Passport verifies and exchanges code for user profile
 * 3. Passport checks if user exists in database (see config/passport.js)
 * 4. If user doesn't exist, a new user is created and saved to database
 * 5. JWT accessToken and refreshToken are generated
 * 6. Returns tokens and user info to client
 *
 * DATABASE STORAGE:
 * ✅ User is saved to database in config/passport.js (lines 30-40)
 *    - If user exists: retrieve from database
 *    - If user doesn't exist: create new user with googleId and save
 */
router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false, // Don't use sessions, use JWT instead
    failureRedirect:
      process.env.GOOGLE_FAILURE_REDIRECT ||
      "http://localhost:5000/api/auth/failure",
  }),
  (req, res) => {
    console.log("✅ User authenticated:", req.user?.email);

    // Generate both accessToken and refreshToken (same as manual login)
    const { accessToken, refreshToken } = generateToken({
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
    });

    // Set refresh token as HTTP-only cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true, // Prevents JavaScript from accessing the cookie
      secure: "production", // Only send over HTTPS in production
      sameSite: "strict", // CSRF protection
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // Return success response with both tokens and user data
    res.json({
      message: "Google login successful",
      accessToken, // Short-lived token for API requests (1 hour)
      refreshToken, // Long-lived token to refresh access token (7 days)
      user: req.user,
    });
  },
);

/**
 * ============================================
 * ROUTE 4: GET /api/auth/failure - OAUTH FAILURE HANDLER
 * ============================================
 * Purpose: Handle Google OAuth authentication failure
 *
 * Response: Returns 401 error with failure message
 */
router.get("/failure", (req, res) => {
  res.status(401).json({ message: "Google authentication failed" });
});

/**
 * ============================================
 * HELPER FUNCTION: generateToken
 * ============================================
 * Purpose: Generate JWT access and refresh tokens for Google authenticated users
 *
 * Parameters:
 * - data: Object containing user information (id, name, email)
 *
 * Returns: Object with accessToken and refreshToken
 * - accessToken: Valid for 1 hour (used for API authentication)
 * - refreshToken: Valid for 7 days (used to get new access token)
 */
const generateToken = (data) => {
  // Create access token (short-lived, used for API requests)
  const accessToken = jwt.sign(data, process.env.ACCESS_TOKEN, {
    expiresIn: "1h",
  });

  // Create refresh token (long-lived, used to refresh access token)
  const refreshToken = jwt.sign({ id: data.id }, process.env.REFRESH_TOKEN, {
    expiresIn: "7d",
  });

  return { accessToken, refreshToken };
};

module.exports = router;
