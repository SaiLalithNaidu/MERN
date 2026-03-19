require("dotenv").config();
var GoogleStrategy = require("passport-google-oauth2").Strategy;
const passport = require("passport");
const User = require("../models/users");

const googleCallbackURL =
  process.env.GOOGLE_CALLBACK_URL ||
  "http://localhost:5000/api/auth/google/callback";

console.log(
  "🔑 Google Client ID:",
  process.env.GOOGLE_CLIENT_ID ? "✓ Loaded" : "❌ Missing",
);
console.log(
  "🔑 Google Client Secret:",
  process.env.GOOGLE_CLIENT_SECRET ? "✓ Loaded" : "❌ Missing",
);

/**
 * ============================================
 * GOOGLE OAUTH STRATEGY CONFIGURATION
 * ============================================
 * Purpose: Configure Passport.js to handle Google OAuth authentication
 * This is where Google authenticated users are saved to the database!
 *
 * IMPORTANT: This is the MAIN place where Google users are stored
 */
passport.use(
  new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: googleCallbackURL,
      },
    /**
     * VERIFY CALLBACK - Called when user authorizes Google login
     *
     * Parameters:
     * - accessToken: Google's token (not used here)
     * - refreshToken: Google's refresh token (not used here)
     * - profile: User's Google profile information (email, name, id, etc.)
     * - done: Callback function to return user or error
     *
     * 📝 THIS IS WHERE USER IS SAVED TO DATABASE:
     */
    async function (accessToken, refreshToken, profile, done) {
      try {
        console.log("✅ Google Profile received:", profile.email);

        // STEP 1: Check if user already exists in database by email
        let user = await User.findOne({ email: profile.email });

        // STEP 2: If user doesn't exist, CREATE and SAVE new user to database
        if (!user) {
          user = await User.create({
            name: profile.displayName, // Get name from Google profile
            email: profile.email, // Get email from Google profile
            googleId: profile.id, // Store Google's unique ID
            password: "googleAuth", // Placeholder since Google handles password
          });
          console.log(
            "✅ New Google user created and saved to database:",
            user.email,
          );
        } else {
          // STEP 3: If user exists, use existing user from database
          console.log("✅ Existing Google user found:", user.email);
        }

        // STEP 4: Return user to Passport (will be available in req.user)
        return done(null, user);
      } catch (err) {
        console.error("❌ Passport error:", err.message);
        return done(err, null);
      }
    },
  ),
);

/**
 * SERIALIZE USER - Store minimal user data in session
 * Used to create a session after user login
 */
passport.serializeUser((user, done) => {
  done(null, user.id);
});

/**
 * DESERIALIZE USER - Retrieve full user data from database using stored ID
 * Used when session is validated or when we need full user data
 */
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

module.exports = passport;
