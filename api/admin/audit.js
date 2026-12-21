import { ensureSchema, getSql, isLiveAuthConfigured } from "../_lib/db.js";
import { verifySessionCookie } from "../_lib/auth.js";
import { json, requireMethod } from "../_lib/http.js";

export default async function handler(req, res) {
  if (!requireMethod(req, res, "GET")) return;

  if (!isLiveAuthConfigured()) {
    json(res, 503, { ok: false, mode: "local" }, { "Cache-Control": "no-store" });
    return;
  }

  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!verifySessionCookie(req, secret)) {
    json(res, 401, { ok: false, error: "Unauthorized" }, { "Cache-Control": "no-store" });
    return;
  }

  try {
    const sql = getSql();
    await ensureSchema(sql);
    const rows = await sql`
      select id, at, action, key, left(ip_hash, 12) as ip_prefix, detail
      from audit_log
      order by at desc
      limit 100
    `;
    json(res, 200, { ok: true, rows }, { "Cache-Control": "no-store" });
  } catch {
    json(res, 503, { ok: false, error: "Database error" }, { "Cache-Control": "no-store" });
  }
}
