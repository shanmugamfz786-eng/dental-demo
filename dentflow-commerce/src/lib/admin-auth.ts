import crypto from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "dentflow_commerce_admin_session";

const SESSION_SECRET =
  process.env.ADMIN_DEMO_SECRET ?? "dentflow-commerce-local-demo-secret-2026";

export const DEMO_ADMIN_EMAIL =
  process.env.ADMIN_DEMO_EMAIL ?? "admin@dentalpro.demo";

const DEMO_ADMIN_PASSWORD =
  process.env.ADMIN_DEMO_PASSWORD ?? "DemoAdmin@2026";

export interface AdminSession {
  email: string;
  role: "admin";
  exp: number;
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payloadB64)
    .digest("base64url");
}

export function createSessionToken(email: string): string {
  const payload: AdminSession = {
    email,
    role: "admin",
    exp: Date.now() + 1000 * 60 * 60 * 4,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined): AdminSession | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const expectedSig = signPayload(payloadB64);

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as AdminSession;
    if (!parsed || parsed.role !== "admin" || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function validateDemoAdminCredentials(
  email: string,
  password: string
): boolean {
  return (
    email.trim().toLowerCase() === DEMO_ADMIN_EMAIL.toLowerCase() &&
    password === DEMO_ADMIN_PASSWORD
  );
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
