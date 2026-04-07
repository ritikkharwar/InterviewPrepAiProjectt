import User from "../models/user-model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const generateToken = (userId, email) => {
  const secret = process.env.JWT_SECRET || "secret";
  return jwt.sign({ id: userId, email }, secret, { expiresIn: "1d" });
};

// register
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Please provide all required fields" });
    }

    // Temporary: Mock user creation without database
    console.log("Mock user created:", { name, email });

    res.status(201).json({
      _id: "mock_user_id",
      name,
      email,
      token: generateToken("mock_user_id", email),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// login
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Temporary: Mock user authentication without database
    if (email && password) {
      console.log("Mock login successful for:", email);
      res.json({
        _id: "mock_user_id",
        name: "Mock User",
        email,
        token: generateToken("mock_user_id", email),
      });
    } else {
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
