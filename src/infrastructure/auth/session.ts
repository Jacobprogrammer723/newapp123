import { getServerSession } from "next-auth";
import { authConfig } from "./config";
import { UnauthorizedError } from "../errors";

export async function getSession() {
  return getServerSession(authConfig);
}

export async function requireAuth() {
  const session = await getSession();
  if (!session?.user?.id) {
    throw new UnauthorizedError("Authentication required");
  }
  return session;
}

export async function getUserId(): Promise<string> {
  const session = await requireAuth();
  return session.user.id;
}


