import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "tp_session";

function secretKey() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 16) return null;
  return new TextEncoder().encode(value);
}

export function authConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && secretKey());
}

export async function signSession(): Promise<string | null> {
  const key = secretKey();
  if (!key) return null;
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(key);
}

export async function verifySession(token: string | undefined): Promise<boolean> {
  const key = secretKey();
  if (!key || !token) return false;
  try {
    const { payload } = await jwtVerify(token, key);
    return payload.role === "admin";
  } catch {
    return false;
  }
}
