import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    await connectDB();

    const url = new URL(req.url);
    const token = url.searchParams.get("token");
    const email = url.searchParams.get("email");

    console.log("Verification attempt:", { token: token?.substring(0, 8) + "...", email });

    if (!token || !email) {
      return NextResponse.json({ error: "Invalid verification link - missing parameters" }, { status: 400 });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json({ error: "User not found - the email address may be incorrect" }, { status: 400 });
    }

    // Check if user is already verified (common for OAuth users)
    if (user.isVerified) {
      return NextResponse.json({ message: "Email is already verified! You can log in." });
    }

    // Check if the user has a verification token (might be OAuth user)
    if (!user.verificationToken) {
      return NextResponse.json({ error: "No verification token found - this account may have been created via social login" }, { status: 400 });
    }

    // Check if token matches
    if (user.verificationToken !== token) {
      return NextResponse.json({ error: "Invalid verification token" }, { status: 400 });
    }

    if (user.verificationTokenExpires < new Date()) {
      return NextResponse.json({ error: "Token has expired - please request a new verification email" }, { status: 400 });
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpires = undefined;

    await user.save();

    console.log("✅ Email verification successful for:", email);
    return NextResponse.json({ message: "Email verified successfully! You can now log in." });
  } catch (err) {
    console.error("❌ Verification error:", err);
    return NextResponse.json(
      { error: (err as Error).message || "Internal server error" },
      { status: 500 }
    );
  }
}
