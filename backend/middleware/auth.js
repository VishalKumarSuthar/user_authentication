const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (request, response, next) => {
  const authHeader = request.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return response.status(401).json({ message: "Authentication required." });
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    return response.status(401).json({ message: "Authentication required." });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "product-manager-secret");
    request.user = await User.findById(decoded.id).select("-password");

    if (!request.user) {
      return response.status(401).json({ message: "User not found." });
    }

    next();
  } catch (error) {
    return response.status(401).json({ message: "Invalid or expired token." });
  }
};

module.exports = protect;
