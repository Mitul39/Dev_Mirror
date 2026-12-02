import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    return NextResponse.json({
      hasSession: !!session,
      session: session,
      user: session?.user,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Session debug error:", error);
    return NextResponse.json({
      error: "Failed to get session",
      details: (error as Error).message
    }, { status: 500 });
  }
}