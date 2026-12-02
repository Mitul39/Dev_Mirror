import { localStore } from "@/lib/localStore";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GithubProvider from "next-auth/providers/github";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required");
        }

        const normalizedEmail = credentials.email.trim().toLowerCase();
        const skipEmailVerification =
          process.env.SKIP_EMAIL_VERIFICATION === "true";

        let userRecord: {
          id: string;
          name?: string;
          email: string;
          password?: string;
          isVerified?: boolean;
        } | null = null;

        try {
          await connectDB();
          const dbUser = await User.findOne({ email: normalizedEmail });
          if (dbUser) {
            userRecord = {
              id: dbUser._id.toString(),
              name: dbUser.name,
              email: dbUser.email,
              password: dbUser.password,
              isVerified: dbUser.isVerified,
            };
          }
        } catch (dbErr) {
          console.warn(
            "⚠️ MongoDB unavailable during login, checking localStore:",
            (dbErr as Error).message
          );
          const localUser = localStore.findUserByEmail(normalizedEmail);
          if (localUser) {
            userRecord = {
              id: localUser.id,
              name: localUser.name,
              email: localUser.email,
              password: localUser.password,
              isVerified: localUser.isVerified,
            };
          }
        }

        if (!userRecord || !userRecord.password) {
          throw new Error("Invalid email or password");
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          userRecord.password
        );
        if (!isPasswordValid) {
          throw new Error("Invalid email or password");
        }

        if (!skipEmailVerification && !userRecord.isVerified) {
          throw new Error("Please verify your email before signing in");
        }

        return {
          id: userRecord.id,
          name: userRecord.name || userRecord.email.split("@")[0],
          email: userRecord.email,
          isVerified: true,
        } as any;
      },
    }),
    GithubProvider({
      clientId: process.env.GITHUB_CLIENT_ID || "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET || "",
      httpOptions: {
        timeout: 40000,
      },
    }),
  ],
  pages: {
    signIn: "/auth",
    error: "/auth",
  },
  debug: process.env.NODE_ENV === "development",
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user, account }) {
      if (user && account) {
        if (account.provider === "github") {
          token.id = `github_${account.providerAccountId}`;
        } else {
          token.id = user.id;
        }
        token.isVerified = (user as any).isVerified ?? true;
        token.name = user.name || user.email?.split("@")[0];
        token.email = user.email;
        token.provider = account.provider;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).id = token.id;
        (session.user as any).isVerified = token.isVerified ?? true;
        (session.user as any).name = token.name;
        (session.user as any).email = token.email;
      }
      return session;
    },
    async signIn({ account }) {
      if (
        account?.provider === "github" ||
        account?.provider === "credentials"
      ) {
        return true;
      }
      return false;
    },
    async redirect({ url, baseUrl }) {
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      try {
        if (new URL(url).origin === baseUrl) return url;
      } catch {
        // ignore invalid URL
      }
      return `${baseUrl}/dashboard`;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
