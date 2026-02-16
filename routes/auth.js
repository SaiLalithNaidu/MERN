const express = require("express");
const router = express.Router();
const passport = require("passport");

// Diagnostic endpoint to check if credentials are loaded
router.get("/debug", (req, res) => {
  res.json({
    googleClientID: process.env.GOOGLE_CLIENT_ID ? "✓ Loaded" : "❌ Missing",
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET
      ? "✓ Loaded"
      : "❌ Missing",
    callbackURL: "http://localhost:5000/api/auth/google/callback",
    credentials: {
      id: process.env.GOOGLE_CLIENT_ID || "NOT SET",
      secret: process.env.GOOGLE_CLIENT_SECRET ? "***HIDDEN***" : "NOT SET",
    },
  });
});

router.get(
  "/google",
  (req, res, next) => {
    console.log("📍 Request to /google - starting OAuth flow");
    next();
  },
  passport.authenticate("google", { scope: ["email", "profile"] }),
);

router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: "http://localhost:5000/api/auth/failure",
  }),
  (req, res) => {
    console.log("✅ User authenticated:", req.user?.email);
    const jwt = require("jsonwebtoken");
    const token = jwt.sign(
      { _id: req.user._id, email: req.user.email },
      process.env.JWT_KEY,
      { expiresIn: "1h" },
    );
    res.json({ message: "Login successful", token, user: req.user });
  },
);

router.get("/failure", (req, res) => {
  res.status(401).json({ message: "Google authentication failed" });
});

module.exports = router;
