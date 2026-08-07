/*
  StaffSphere Authentication Route
  NextAuth v4 Route Handler for the Next.js App Router.
*/

import NextAuth from "next-auth";
import { authOptions } from "@/auth";

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };