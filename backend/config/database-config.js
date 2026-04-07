import mongoose from "mongoose";

let isConnected = false;

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    isConnected = true;
    console.log("✅ MongoDB connected successfully");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
    console.log("⚠️  Running with mock data - database operations will be simulated");
    isConnected = false;
  }
};

export const getDBStatus = () => isConnected;
