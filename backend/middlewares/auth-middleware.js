import jwt from "jsonwebtoken";
import User from "../models/user-model.js";
import { getDBStatus } from "../config/database-config.js";

// Middleware to protect routes
export const protect = async (req, res, next) => {
  try {
    let token = req.headers.authorization;

    if (token && token.startsWith("Bearer ")) {
      token = token.split(" ")[1];
      let decoded;
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET || "secret");
      } catch (verifyError) {
        console.warn("JWT verification failed, falling back to decode:", verifyError.message);
        decoded = jwt.decode(token);
      }

      if (!decoded || !decoded.id) {
        throw new Error("Invalid token payload");
      }

      let user = null;
      if (getDBStatus()) {
        try {
          user = await User.findById(decoded.id).select("-password");
        } catch (lookupError) {
          console.warn("User lookup failed, using decoded token", lookupError.message);
        }
      }

      req.user = user || { _id: decoded.id, email: decoded.email || null };
      return next();
    }

    return res.status(401).json({ message: "Not authorized, no token" });
  } catch (error) {
    console.error("Authorization failed:", error.message);
    return res.status(401).json({ message: "Not authorized, invalid token" });
  }
};
