import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI as string;
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || "devmirror";

if (!MONGODB_URI) {
  throw new Error("Please define MONGODB_URI in .env.local");
}

// Enhanced connection options for better error handling
const connectionOptions = {
  dbName: MONGODB_DB_NAME,
  serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
  socketTimeoutMS: 45000,
  maxPoolSize: 10, // Maintain up to 10 socket connections
  retryWrites: true,
  authSource: 'admin', // Specify auth source
};

let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

export default async function connectDB() {
  // Return existing connection if available
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  // Clear invalid connections
  if (mongoose.connection.readyState === 99 || mongoose.connection.readyState === 0) {
    cached.conn = null;
    cached.promise = null;
  }

  if (!cached.promise) {
    console.log("🔄 Connecting to MongoDB...");
    
    cached.promise = mongoose
      .connect(MONGODB_URI, connectionOptions)
      .then((mongoose) => {
        console.log("✅ MongoDB connected to database:", MONGODB_DB_NAME);
        return mongoose;
      })
      .catch((error) => {
        console.error("❌ MongoDB connection error:", error);
        cached.promise = null; // Reset promise on failure
        throw error;
      });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    cached.promise = null; // Reset promise on failure
    cached.conn = null;
    throw error;
  }
}
