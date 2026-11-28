import { SignJWT, jwtVerify } from "jose";

export const GATE_COOKIE = "tp_enter";

function gateKey() {
  const configured = process.env.SESSION_SECRET;
  const value = configured && configured.length >= 16 ? configured : "telesna-najava-ulaz";
  return new TextEncoder().encode(value);
}

export function sitePassword() {
  return process.env.SITE_PASSWORD || "1706";
}

export async function signGate(): Promise<string> {
  return new SignJWT({ gate: "enter" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(gateKey());
}

export async function verifyGate(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, gateKey());
    return payload.gate === "enter";
  } catch {
    return false;
  }
}
