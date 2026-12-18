import { SignJWT, jwtVerify } from "jose";

export const GATE_COOKIE = "tp_enter";

let memoryKey: Uint8Array | null = null;

function gateKey() {
  const configured = process.env.SESSION_SECRET;
  if (configured && configured.length >= 16) return new TextEncoder().encode(configured);
  if (!memoryKey) memoryKey = crypto.getRandomValues(new Uint8Array(32));
  return memoryKey;
}

export function sitePassword() {
  return process.env.SITE_PASSWORD?.trim() ?? "";
}

export function gateConfigured() {
  return sitePassword().length > 0;
}

export async function signGate(): Promise<string> {
  return new SignJWT({ gate: "enter" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(gateKey());
}

export async function verifyGate(token: string | undefined): Promise<boolean> {
  if (!token || !gateConfigured()) return false;
  try {
    const { payload } = await jwtVerify(token, gateKey());
    return payload.gate === "enter";
  } catch {
    return false;
  }
}
