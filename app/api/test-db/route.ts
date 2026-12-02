import connectDB from "@/lib/mongodb";
import Project from "@/models/Project";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    console.log("🧪 Testing MongoDB connection...");
    
    // Test basic connection
    await connectDB();
    console.log("✅ MongoDB connection successful");
    
    // Test database operations
    const testProject = {
      name: "Connection Test Project",
      description: "Test project to verify database connectivity",
      files: [
        {
          id: "test1",
          name: "test.js",
          type: "file",
          parentId: null,
          content: "console.log('Hello from MongoDB!');",
          language: "javascript",
          lastModified: new Date().toISOString(),
          isModified: false
        }
      ],
      userId: "test_user_" + Date.now(),
      lastModified: new Date(),
    };

    console.log("🔄 Testing database write...");
    const savedProject = await Project.create(testProject);
    console.log("✅ Test project created:", savedProject._id);

    console.log("🔄 Testing database read...");
    const retrievedProject = await Project.findById(savedProject._id);
    console.log("✅ Test project retrieved:", retrievedProject?.name);

    console.log("🗑️ Cleaning up test project...");
    await Project.findByIdAndDelete(savedProject._id);
    console.log("✅ Test project cleaned up");

    return NextResponse.json({
      success: true,
      message: "MongoDB connection and operations working correctly!",
      details: {
        connected: true,
        testProjectCreated: true,
        testProjectRetrieved: true,
        testProjectDeleted: true,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error("❌ MongoDB test failed:", error);
    
    let errorDetails = "Unknown error";
    if (error instanceof Error) {
      errorDetails = error.message;
      
      if (error.message.includes('bad auth')) {
        errorDetails += " - Check your MongoDB username and password";
      } else if (error.message.includes('ENOTFOUND')) {
        errorDetails += " - Check your internet connection and cluster URL";
      } else if (error.message.includes('timeout')) {
        errorDetails += " - Check your network access settings in MongoDB Atlas";
      }
    }

    return NextResponse.json({
      success: false,
      error: "MongoDB connection test failed",
      details: {
        connected: false,
        errorMessage: errorDetails,
        timestamp: new Date().toISOString()
      }
    }, { status: 500 });
  }
}
