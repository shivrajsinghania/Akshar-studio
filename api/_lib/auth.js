import crypto from "node:crypto";

const COOKIE_NAME = "as_admin";
const SESSION_TTL_SECONDS = 43200; // 12 hours
const RATE_LIMIT_MAX_FAILS = 5;
const RATE_LIMIT_WINDOW_MINUTES = 15;

export function verifyPassword(password, storedHash) {
  if (typeof password !== "string" || typeof storedHash !== "string") return false;
  const parts = storedHash.trim().split("$");
  if (parts.length !== 4 || parts[0] !== "scrypt") return false;
  const N = Number(parts[1]);
  const saltHex = parts[2];
  const hashHex = parts[3];
  if (!Number.isInteger(N) || N < 1024 || !saltHex || !hashHex) return false;

  try {
    const salt = Buffer.from(saltHex, "hex");
    const expected = Buffer.from(hashHex, "hex");
    const derived = crypto.scryptSync(password, salt, expected.length, { N, r: 8, p: 1 });
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function signTokenPayload(payload, secret) {
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export function createSessionCookie(secret) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonce = crypto.randomBytes(16).toString("hex");
  const payload = `${exp}.${nonce}`;
  const hmac = signTokenPayload(payload, secret);
  const value = `${payload}.${hmac}`;
  return `${COOKIE_NAME}=${value}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${SESSION_TTL_SECONDS}`;
}

export function clearSessionCookie() {
  return `${COOKIE_NAME}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`;
}

function parseCookies(cookieHeader) {
  const map = {};
  if (!cookieHeader) return map;
  for (const part of String(cookieHeader).split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) map[k] = v;
  }
  return map;
}

export function verifySessionCookie(req, secret) {
  if (!secret) return false;
  const cookies = parseCookies(req.headers?.cookie);
  const token = cookies[COOKIE_NAME];
  if (!token) return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expStr, nonce, hmacHex] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp <= Math.floor(Date.now() / 1000)) return false;
  if (!nonce || !hmacHex) return false;

  const expectedHex = signTokenPayload(`${expStr}.${nonce}`, secret);
  try {
    const a = Buffer.from(hmacHex, "hex");
    const b = Buffer.from(expectedHex, "hex");
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function getClientIp(req) {
  const xff = req.headers?.["x-forwarded-for"];
  if (xff) {
    return String(xff).split(",")[0].trim();
  }
  return String(req.headers?.["x-real-ip"] || req.socket?.remoteAddress || "unknown");
}

export function hashIp(ip, secret) {
  return crypto
    .createHash("sha256")
    .update(`${String(ip || "unknown")}:${String(secret || "")}`)
    .digest("hex");
}

export async function isRateLimited(sql, ipHash) {
  const rows = await sql`
    select count(*)::int as cnt
    from login_attempts
    where ip_hash = ${ipHash}
      and ok = false
      and at > now() - (${RATE_LIMIT_WINDOW_MINUTES} * interval '1 minute')
  `;
  const count = rows?.[0]?.cnt || 0;
  return count >= RATE_LIMIT_MAX_FAILS;
}

export async function recordLoginAttempt(sql, ipHash, ok) {
  await sql`
    insert into login_attempts (ip_hash, ok)
    values (${ipHash}, ${Boolean(ok)})
  `;
}

function maskTail4(val) {
  const s = String(val || "");
  if (s.length <= 4) return "****";
  return `***${s.slice(-4)}`;
}

export function maskAuditDetail(key, value) {
  if (key === "payment.upiAccounts" && Array.isArray(value)) {
    return {
      count: value.length,
      items: value.map((x) => ({
        label: x.label,
        upiId: maskTail4(x.upiId),
        active: Boolean(x.active),
        hasQr: Boolean(x.qrDataUrl)
      }))
    };
  }
  if (key === "contact.whatsappNumbers" && Array.isArray(value)) {
    return {
      count: value.length,
      items: value.map((x) => ({
        label: x.label,
        value: maskTail4(x.value),
        active: Boolean(x.active)
      }))
    };
  }
  if (key === "samples" && Array.isArray(value)) {
    return { count: value.length, ids: value.map((x) => x.id) };
  }
  if (key === "rates" && value && typeof value === "object") {
    return { minimumOrder: value.minimumOrder };
  }
  if (key === "features" && value && typeof value === "object") {
    return value;
  }
  if (key === "owner" && value && typeof value === "object") {
    return { hasName: Boolean(value.name), hasCity: Boolean(value.city) };
  }
  return null;
}

export async function recordAudit(sql, { action, key = null, ipHash = null, detail = null }) {
  try {
    await sql`
      insert into audit_log (action, key, ip_hash, detail)
      values (${action}, ${key}, ${ipHash}, ${detail ? JSON.stringify(detail) : null}::jsonb)
    `;
  } catch {
    // Audit logging failure should not break the primary operation.
  }
}
