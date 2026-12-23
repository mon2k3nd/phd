import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const TYPE_STUDIO_COOKIE_NAME = "phd_type_studio_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

// Precomputed SHA-256 hex digests so credentials are never embedded in plaintext
const DEFAULT_USER_SHA256 =
  "956336dfda17b4bb2a77924105494742ae2a87ac36704a612e47c77b54b82c23";
const DEFAULT_PASS_SHA256 =
  "8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918";

function sha256Hex(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function getExpectedDigests(): { userHash: string; passHash: string } {
  const envUser = process.env.TYPE_STUDIO_USER?.trim();
  const envPass = process.env.TYPE_STUDIO_PASS;
  return {
    userHash: envUser ? sha256Hex(envUser) : DEFAULT_USER_SHA256,
    passHash: envPass ? sha256Hex(envPass) : DEFAULT_PASS_SHA256,
  };
}

function getSigningSecret(): string {
  const explicit = process.env.TYPE_STUDIO_SECRET?.trim();
  if (explicit) return explicit;
  const { userHash, passHash } = getExpectedDigests();
  return createHash("sha256")
    .update(`phd-type-studio::${userHash}::${passHash}`, "utf8")
    .digest("hex");
}

function safeEqualUtf8(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function verifyTypeStudioCredentials(
  username: string,
  password: string,
): boolean {
  if (!username || !password) return false;
  const normalizedUser = username.trim();
  if (!normalizedUser) return false;

  const { userHash, passHash } = getExpectedDigests();
  const actualUserHash = sha256Hex(normalizedUser);
  const actualPassHash = sha256Hex(password);

  const userOk = safeEqualUtf8(actualUserHash, userHash);
  const passOk = safeEqualUtf8(actualPassHash, passHash);
  return userOk && passOk;
}

export function createTypeStudioSessionToken(): {
  token: string;
  maxAge: number;
} {
  const exp = Date.now() + SESSION_TTL_SECONDS * 1000;
  const payload = Buffer.from(
    JSON.stringify({ sub: "type-studio", exp }),
    "utf8",
  ).toString("base64url");
  const sig = createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url");
  return {
    token: `${payload}.${sig}`,
    maxAge: SESSION_TTL_SECONDS,
  };
}

export function verifyTypeStudioSessionToken(
  token: string | undefined,
): boolean {
  if (!token) return false;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return false;

  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!payload || !sig) return false;

  const expectedSig = createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url");
  if (!safeEqualUtf8(sig, expectedSig)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as { sub?: string; exp?: number };
    if (parsed.sub !== "type-studio") return false;
    if (typeof parsed.exp !== "number" || parsed.exp <= Date.now()) return false;
    return true;
  } catch {
    return false;
  }
}

export async function isTypeStudioAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(TYPE_STUDIO_COOKIE_NAME)?.value;
  return verifyTypeStudioSessionToken(sessionCookie);
}
