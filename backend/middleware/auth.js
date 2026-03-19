const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  const authheader = req.headers.authorization;
  console.log(authheader);

  if (!authheader || !authheader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authorization token required" });
  }

  try {
    const token = authheader.split(" ")[1];
    const decodedUser = jwt.verify(token, process.env.JWT_KEY);
    req.user = decodedUser;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

module.exports = authMiddleware;
