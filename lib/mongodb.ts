import mongoose from "mongoose";
import { markDbHealthy, markDbUnhealthy, shouldSkipDb } from "./dbHealth";

const MONGODB_URI = process.env.MONGODB_URI as string;
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || "devmirror";

if (!MONGODB_URI) {
  console.warn("❌ MONGODB_URI not found in environment variables");
  console.warn("Please create .env.local file with your MongoDB connection string");
  console.warn("Example: MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/");
}

// Enhanced connection options for better error handling
const connectionOptions = {
  dbName: MONGODB_DB_NAME,
  serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
  socketTimeoutMS: 45000,
  maxPoolSize: 10, // Maintain up to 10 socket connections
  retryWrites: true,
  // Note: bufferMaxEntries is not supported in newer Mongoose versions
};

let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

export default async function connectDB() {
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is not defined. Please check your .env.local file.");
  }

  // Return existing connection if available and healthy
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (shouldSkipDb()) {
    throw new Error("Database temporarily unavailable (circuit breaker)");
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
        markDbHealthy();
        return mongoose;
      })
      .catch((error) => {
        console.error("❌ MongoDB connection error:", error);
        markDbUnhealthy();
        
        // Log helpful error messages
        if (error.message.includes('bad auth')) {
          console.error("💡 Authentication failed. Please check:");
          console.error("   - Your MongoDB username and password in MONGODB_URI");
          console.error("   - Database user permissions");
          console.error("   - Network IP whitelist in MongoDB Atlas");
        } else if (error.message.includes('buffering timed out')) {
          console.error("💡 Connection timeout. Please check:");
          console.error("   - Your internet connection");
          console.error("   - MongoDB Atlas cluster status");
          console.error("   - Network access settings");
        }
        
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
