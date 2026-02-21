require("dotenv").config();
require("./config/passport");
const express = require("express");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const app = express();

const PORT = process.env.PORT || 5000;

const usersRouter = require("./routes/users");
const authRouter = require("./routes/auth");

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

const connectDB = async () => {
  try {
    console.log("👉 ACTUAL URI USED BY NODE:");
    console.log(process.env.MONGO_URI);

    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Connected Successfully");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
    process.exit(1);
  }
};

connectDB();

app.use(express.json());
app.use(cookieParser());
const passport = require("passport");
app.use(passport.initialize());

app.use("/api/user", usersRouter);
app.use("/api/auth", authRouter);

// Error handling middleware for OAuth errors
app.use((err, req, res, next) => {
  console.error("❌ API Error:", err.message);
  console.error("Error details:", err);
  res.status(500).json({ message: err.message, error: err });
});
