require("dotenv").config();
var GoogleStrategy = require("passport-google-oauth2").Strategy;
const passport = require("passport");
const User = require("../models/users");

console.log(
  "🔑 Google Client ID:",
  process.env.GOOGLE_CLIENT_ID ? "✓ Loaded" : "❌ Missing",
);
console.log(
  "🔑 Google Client Secret:",
  process.env.GOOGLE_CLIENT_SECRET ? "✓ Loaded" : "❌ Missing",
);

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "http://localhost:5000/api/auth/google/callback",
    },
    async function (accessToken, refreshToken, profile, done) {
      //   try {
      //     console.log("✅ Google Profile received:", profile.email);
      //     let user = await User.findOne({ email: profile.email });
      //     if (!user) {
      //       user = await User.create({
      //         name: profile.displayName,
      //         email: profile.email,
      //         googleId: profile.id,
      //         password: "googleAuth",
      //       });
      //       console.log("✅ New user created:", user.email);
      //     }
      //     return done(null, user);
      //   } catch (err) {
      //     console.error("❌ Passport error:", err.message);
      //     return done(err, null);
      //   }
      return done(null, profile);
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
