// app/api/debug/session/route.ts
import { authOptions } from "@/lib/auth";
import User from "@/models/User";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import connectDB from "../../../utils/connectDB";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    const debugInfo = {
      environment: {
        NEXTAUTH_URL: process.env.NEXTAUTH_URL,
        GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID ? 'Set' : 'Not Set',
        GITHUB_CLIENT_SECRET: process.env.GITHUB_CLIENT_SECRET ? 'Set' : 'Not Set',
      },
      session: session || null,
    };
    
    if (!session) {
      return NextResponse.json({ 
        authenticated: false, 
        message: "No session found",
        debug: debugInfo
      });
    }

    await connectDB();
    const dbUser = await User.findOne({ email: session.user.email }).select("_id name email isVerified verificationToken");

    return NextResponse.json({
      authenticated: true,
      session: {
        user: session.user,
      },
      dbUser: dbUser ? {
        id: dbUser._id,
        name: dbUser.name,
        email: dbUser.email,
        isVerified: dbUser.isVerified,
        hasVerificationToken: !!dbUser.verificationToken,
      } : null,
    });
  } catch (error) {
    console.error("Debug session error:", error);
    return NextResponse.json({ 
      error: "Internal server error",
      details: (error as Error).message 
    }, { status: 500 });
  }
}