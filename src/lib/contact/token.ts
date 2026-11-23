import { createHmac, timingSafeEqual } from "node:crypto";

export function signIssuedAt(issuedAt: number, secret: string): string {
  return createHmac("sha256", secret).update(String(issuedAt)).digest("hex");
}

export function tokenValid(
  issuedAt: number,
  signature: string,
  secret: string,
  now = Date.now(),
): boolean {
  if (!secret || !Number.isFinite(issuedAt) || !signature) return false;
  const expected = signIssuedAt(issuedAt, secret);
  const left = Buffer.from(expected);
  const right = Buffer.from(signature);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return false;
  const age = now - issuedAt;
  return age >= 800 && age < 60 * 60 * 1000;
}
