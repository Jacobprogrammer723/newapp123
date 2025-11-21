import NextAuth from "next-auth";
import { authConfig } from "@/infrastructure/auth";

const handler = NextAuth(authConfig);

export { handler as GET, handler as POST };


