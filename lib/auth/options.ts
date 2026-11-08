import "server-only";
import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { upsertGoogleMember } from "@/lib/members";

const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60; // 30 days

interface GoogleProfileClaims {
  sub?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
}

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      authorization: { params: { prompt: "select_account" } },
    }),
  ],
  // Encrypted JWT cookie; member status and roles are re-read from MySQL on each
  // protected request, so suspensions and role changes apply immediately.
  session: { strategy: "jwt", maxAge: SESSION_MAX_AGE_SECONDS },
  pages: { signIn: "/login", error: "/login" },
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider !== "google") return false;
      const claims = profile as GoogleProfileClaims | undefined;
      // Only accept Google accounts whose email Google has verified.
      return Boolean(claims?.sub && claims.email && claims.email_verified === true);
    },
    async jwt({ token, account, profile }) {
      // Runs with `account`/`profile` only on the sign-in request.
      if (account?.provider === "google" && profile) {
        const claims = profile as GoogleProfileClaims;
        token.memberId = await upsertGoogleMember({
          sub: claims.sub as string,
          email: claims.email as string,
          name: claims.name,
          picture: claims.picture,
        });
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && typeof token.memberId === "string") session.user.id = token.memberId;
      return session;
    },
  },
};
