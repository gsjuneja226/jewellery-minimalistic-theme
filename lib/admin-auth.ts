export const ADMIN_COOKIE_NAME = "phabulous_admin_session";

const DEFAULT_ADMIN_PASSWORD = "admin@123";
const DEFAULT_SESSION_SECRET = "phabulous_admin_session_secret_key_change_in_prod";

function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;
}

function getSessionSecret(): string {
  return process.env.AUTH_SECRET || DEFAULT_SESSION_SECRET;
}

async function signValue(value: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function verifyAdminPassword(inputPassword: string): boolean {
  return inputPassword === getAdminPassword();
}

export async function createAdminSessionToken(email: string): Promise<string> {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const payload = `${email}|${exp}`;
  const sig = await signValue(payload, getSessionSecret());
  return `${payload}|${sig}`;
}

export async function verifyAdminSessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const parts = token.split("|");
  if (parts.length !== 3) return false;

  const [email, expStr, sig] = parts;
  const exp = Number(expStr);
  if (!email || Number.isNaN(exp) || Date.now() > exp) {
    return false;
  }

  const expectedSig = await signValue(`${email}|${expStr}`, getSessionSecret());
  if (sig.length !== expectedSig.length) return false;

  let diff = 0;
  for (let i = 0; i < sig.length; i++) {
    diff |= sig.charCodeAt(i) ^ expectedSig.charCodeAt(i);
  }
  return diff === 0;
}
