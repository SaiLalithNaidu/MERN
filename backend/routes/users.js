const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/users");
const authMiddleware = require("../middleware/auth");

/**
 * ============================================
 * ROUTE 1: POST /api/user/ - USER REGISTRATION
 * ============================================
 * Purpose: Register a new user with email and password
 *
 * Request body:
 * - name: User's full name
 * - email: User's email address (must be unique)
 * - password: User's password (will be hashed before saving)
 *
 * Response: Returns accessToken on successful registration
 */
router.post("/", async (req, res) => {
  try {
    // Extract name, email, and password from request body
    const { name, email, password } = req.body;

    // Check if user already exists in database
    const user = await User.findOne({ email: email });

    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash the password using bcrypt with salt rounds of 10
    const hasheedPaswoord = await bcrypt.hash(password, 10);

    // Create a new user document
    const newUser = new User({
      name: name,
      email: email,
      password: hasheedPaswoord,
    });

    // Save the new user to database
    await newUser.save();

    // Generate JWT tokens (access and refresh tokens)
    const { accessToken, refreshToken } = generateToken({
      id: newUser._id,
      name: newUser.name,
    });

    // Hash the refresh token before storing it
    const newHashedPassword = await bcrypt.hash(password, 10);
    newUser.refreshToken = newHashedPassword;
    await newUser.save();

    // Set refresh token as HTTP-only cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true, // Prevents JavaScript from accessing the cookie
      secure: "production", // Only send over HTTPS in production
      sameSite: "strict", // CSRF protection
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // Return success response with access token
    res
      .status(201)
      .json({ message: "User registered successfully", accessToken });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * ============================================
 * ROUTE 2: POST /api/user/login - USER LOGIN
 * ============================================
 * Purpose: Authenticate user with email and password
 *
 * Request body:
 * - email: User's email address
 * - password: User's password
 *
 * Response: Returns accessToken on successful login
 */
router.post("/login", async (req, res) => {
  try {
    // Extract email and password from request body
    const { email, password } = req.body;

    // Find user from database by email
    const user = await User.findOne({ email: email });

    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Compare the provided password with the stored hashed password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Generate JWT tokens (access and refresh tokens)
    const { accessToken, refreshToken } = generateToken({
      id: user._id,
      name: user.name,
    });

    // Hash and update the refresh token in database
    const newHashedPassword = await bcrypt.hash(password, 10);
    user.refreshToken = newHashedPassword;
    await user.save();

    // Set refresh token as HTTP-only cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true, // Prevents JavaScript from accessing the cookie
      secure: "production", // Only send over HTTPS in production
      sameSite: "strict", // CSRF protection
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // Return success response with access token
    res.status(200).json({ message: "Login successful", accessToken });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * ============================================
 * ROUTE 3: GET /api/user/ - GET USER PROFILE
 * ============================================
 * Purpose: Retrieve the authenticated user's profile information
 *
 * Requires: Valid JWT accessToken in Authorization header
 *
 * Response: Returns user object without password field
 */
router.get("/", authMiddleware, async (req, res) => {
  // authMiddleware verifies the JWT token and sets req.user
  const user = await User.findById(req.user._id).select("-password");
  res.json(user);
});

/**
 * ============================================
 * ROUTE 4: POST /api/user/refresh - REFRESH TOKEN
 * ============================================
 * Purpose: Generate a new access token using the refresh token
 *
 * Requires: Valid JWT accessToken in Authorization header
 *           Refresh token stored in HTTP-only cookie
 *
 * Response: Returns new accessToken (valid for 1 hour)
 */
router.post("/refresh", authMiddleware, async (req, res) => {
  try {
    // Get refresh token from cookies (sent by client)
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({ message: "Refresh token not found" });
    }

    // Verify the refresh token using the secret key
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN);

    // Find the user by ID from decoded token
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    // Generate new access and refresh tokens
    const { accessToken, refreshToken: newRefreshToken } = generateToken({
      id: user._id,
      name: user.name,
    });

    // Update the refresh token in cookies
    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true, // Prevents JavaScript from accessing the cookie
      secure: "production", // Only send over HTTPS in production
      sameSite: "strict", // CSRF protection
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // Return new access token
    res.status(200).json({ message: "Token refreshed", accessToken });
  } catch (error) {
    res.status(401).json({ message: error.message });
  }
});

/**
 * ============================================
 * ROUTE 5: POST /api/user/logout - USER LOGOUT
 * ============================================
 * Purpose: Logout user by clearing the refresh token cookie
 *
 * Requires: Refresh token stored in HTTP-only cookie
 *
 * Response: Returns success message on logout
 */
router.post("/logout", async (req, res) => {
  try {
    // Get refresh token from cookies (sent by client)
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({ message: "Refresh token not found" });
    }

    // Verify the refresh token using the secret key (optional but recommended for security)
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN);

    // Find the user by ID from decoded token (optional but recommended)
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    user.refreshToken = null; // Clear refresh token in database (optional but recommended)
    await user.save();

    // Clear the refresh token cookie
    // This invalidates the user's session on the client side
    res.clearCookie("refreshToken", {
      httpOnly: true, // Prevents JavaScript from accessing the cookie
      secure: "production", // Only send over HTTPS in production
      sameSite: "strict", // CSRF protection
    });

    // Return success response
    res.status(200).json({ message: "Logout successful" });
  } catch (error) {
    res.status(401).json({ message: error.message });
  }
});

/**
 * ============================================
 * HELPER FUNCTION: generateToken
 * ============================================
 * Purpose: Generate JWT access and refresh tokens
 *
 * Parameters:
 * - data: Object containing user information (id, name)
 *
 * Returns: Object with accessToken and refreshToken
 * - accessToken: Valid for 1 hour (used for API requests)
 * - refreshToken: Valid for 7 days (used to get new access token)
 */
const generateToken = (data) => {
  // Create access token (short-lived, used for API authentication)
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
