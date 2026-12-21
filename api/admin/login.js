import { ensureSchema, getSql, isLiveAuthConfigured } from "../_lib/db.js";
import {
  verifyPassword,
  createSessionCookie,
  getClientIp,
  hashIp,
  isRateLimited,
  recordLoginAttempt,
  recordAudit
} from "../_lib/auth.js";
import {
  json,
  requireMethod,
  requireAdminMutationGuards,
  readJsonBody
} from "../_lib/http.js";

export default async function handler(req, res) {
  if (!requireMethod(req, res, "POST")) return;
  if (!requireAdminMutationGuards(req, res)) return;

  if (!isLiveAuthConfigured()) {
    json(
      res,
      503,
      { ok: false, mode: "local", error: "Live admin is not configured." },
      { "Cache-Control": "no-store" }
    );
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    json(
      res,
      err.status || 400,
      { ok: false, error: err.message || "Invalid request body" },
      { "Cache-Control": "no-store" }
    );
    return;
  }

  const password = String(body?.password || "");
  const secret = process.env.ADMIN_SESSION_SECRET;
  const storedHash = process.env.ADMIN_PASSWORD_HASH;
  const ipHash = hashIp(getClientIp(req), secret);

  try {
    const sql = getSql();
    await ensureSchema(sql);
    if (await isRateLimited(sql, ipHash)) {
      json(
        res,
        429,
        { ok: false, error: "Too many login attempts. Please wait 15 minutes and try again." },
        { "Cache-Control": "no-store" }
      );
      return;
    }

    const valid = verifyPassword(password, storedHash);
    await recordLoginAttempt(sql, ipHash, valid);

    if (!valid) {
      await recordAudit(sql, { action: "login_fail", ipHash });
      json(
        res,
        401,
        { ok: false, error: "Invalid credentials." },
        { "Cache-Control": "no-store" }
      );
      return;
    }

    await recordAudit(sql, { action: "login_ok", ipHash });
    const cookie = createSessionCookie(secret);
    json(
      res,
      200,
      { ok: true, mode: "live" },
      {
        "Cache-Control": "no-store",
        "Set-Cookie": cookie
      }
    );
  } catch {
    json(
      res,
      503,
      { ok: false, error: "Database unavailable." },
      { "Cache-Control": "no-store" }
    );
  }
}
