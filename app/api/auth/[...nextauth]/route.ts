import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth/options";

// Auth.js endpoints: /api/auth/signin, /api/auth/callback/google, /api/auth/signout, ...
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
