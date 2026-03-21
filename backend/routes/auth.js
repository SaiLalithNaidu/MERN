const express = require("express");
const jwt = require("jsonwebtoken");
const passport = require("passport");

const router = express.Router();

const googleCallbackURL =
  process.env.GOOGLE_CALLBACK_URL ||
  "http://localhost:5000/api/auth/google/callback";
const defaultGoogleSuccessRedirect =
  process.env.GOOGLE_SUCCESS_REDIRECT ||
  "http://localhost:5173/auth/google/callback";

const buildGoogleRedirectURL = (redirectURL, accessToken) => {
  try {
    const url = new URL(redirectURL || defaultGoogleSuccessRedirect);
    url.searchParams.set("token", accessToken);
    return url.toString();
  } catch (error) {
    const fallbackURL = new URL(defaultGoogleSuccessRedirect);
    fallbackURL.searchParams.set("token", accessToken);
    return fallbackURL.toString();
  }
};

router.get("/debug", (req, res) => {
  res.json({
    googleClientID: process.env.GOOGLE_CLIENT_ID ? "Loaded" : "Missing",
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ? "Loaded" : "Missing",
    callbackURL: googleCallbackURL,
  });
});

router.get("/google", (req, res, next) => {
  const redirectURL = req.query.redirect || defaultGoogleSuccessRedirect;

  passport.authenticate("google", {
    scope: ["email", "profile"],
    state: redirectURL,
  })(req, res, next);
});

router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect:
      process.env.GOOGLE_FAILURE_REDIRECT ||
      "http://localhost:5000/api/auth/failure",
  }),
  (req, res) => {
    const { accessToken, refreshToken } = generateToken({
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    const redirectURL = req.query.state;

    if (redirectURL) {
      return res.redirect(buildGoogleRedirectURL(redirectURL, accessToken));
    }

    res.json({
      message: "Google login successful",
      accessToken,
      refreshToken,
      user: req.user,
    });
  },
);

router.get("/failure", (req, res) => {
  res.status(401).json({ message: "Google authentication failed" });
});

const generateToken = (data) => {
  const accessToken = jwt.sign(data, process.env.ACCESS_TOKEN, {
    expiresIn: "1h",
  });

  const refreshToken = jwt.sign({ id: data.id }, process.env.REFRESH_TOKEN, {
    expiresIn: "7d",
  });

  return { accessToken, refreshToken };
};

module.exports = router;
