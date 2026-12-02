import { localStore } from "@/lib/localStore";
import { sendVerificationEmail } from "@/lib/mail";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const hashedPassword = await bcrypt.hash(password, 10);
    const skipEmailVerification =
      process.env.SKIP_EMAIL_VERIFICATION === "true";

    // Try MongoDB first; fall back to localStore if MongoDB is unavailable
    let usingLocalFallback = false;
    try {
      await connectDB();

      const existingUser = await User.findOne({ email: normalizedEmail });
      if (existingUser) {
        return NextResponse.json(
          { error: "User already exists" },
          { status: 400 }
        );
      }

      const verificationToken = crypto.randomBytes(32).toString("hex");
      const verificationTokenExpires = new Date(
        Date.now() + 24 * 60 * 60 * 1000
      );

      const newUser = new User({
        name: String(name).trim(),
        email: normalizedEmail,
        password: hashedPassword,
        isVerified: skipEmailVerification,
        verificationToken: skipEmailVerification
          ? undefined
          : verificationToken,
        verificationTokenExpires: skipEmailVerification
          ? undefined
          : verificationTokenExpires,
      });

      await newUser.save();

      if (!skipEmailVerification) {
        const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3001";
        try {
          await sendVerificationEmail(
            normalizedEmail,
            verificationToken,
            baseUrl
          );
          return NextResponse.json(
            {
              message:
                "User created! Check your email to verify your account.",
              autoVerified: false,
            },
            { status: 201 }
          );
        } catch (emailError) {
          console.error("❌ Email sending failed:", emailError);
          return NextResponse.json(
            {
              message:
                "User created! However, verification email could not be sent.",
              autoVerified: false,
            },
            { status: 201 }
          );
        }
      }
    } catch (dbErr) {
      console.warn(
        "⚠️ MongoDB unavailable during signup, using local store fallback:",
        (dbErr as Error).message
      );
      usingLocalFallback = true;

      const existingLocal = localStore.findUserByEmail(normalizedEmail);
      if (existingLocal) {
        return NextResponse.json(
          { error: "User already exists" },
          { status: 400 }
        );
      }

      localStore.createUser({
        name: String(name).trim(),
        email: normalizedEmail,
        password: hashedPassword,
        isVerified: true,
      });
    }

    return NextResponse.json(
      {
        message: "User created successfully! You can now sign in.",
        autoVerified: skipEmailVerification || usingLocalFallback,
        offline: usingLocalFallback,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("❌ Signup error:", err);
    return NextResponse.json(
      { error: (err as Error).message || "Internal server error" },
      { status: 500 }
    );
  }
}
