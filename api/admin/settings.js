import { ensureSchema, getSql, isLiveAuthConfigured } from "../_lib/db.js";
import {
  verifySessionCookie,
  getClientIp,
  hashIp,
  recordAudit,
  maskAuditDetail
} from "../_lib/auth.js";
import {
  json,
  requireMethod,
  requireAdminMutationGuards,
  readJsonBody
} from "../_lib/http.js";
import { ALLOWED_SETTING_KEYS, validateSetting } from "../_lib/validate.js";

export default async function handler(req, res) {
  if (!requireMethod(req, res, ["GET", "PUT", "DELETE"])) return;

  if (!isLiveAuthConfigured()) {
    json(res, 503, { ok: false, mode: "local" }, { "Cache-Control": "no-store" });
    return;
  }

  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!verifySessionCookie(req, secret)) {
    json(res, 401, { ok: false, error: "Unauthorized" }, { "Cache-Control": "no-store" });
    return;
  }

  const sql = getSql();
  try {
    await ensureSchema(sql);
  } catch {
    json(res, 503, { ok: false, error: "Database error" }, { "Cache-Control": "no-store" });
    return;
  }
  const ipHash = hashIp(getClientIp(req), secret);

  if (req.method === "GET") {
    try {
      const rows = await sql`select key, value, updated_at from settings order by key asc`;
      const settings = {};
      const updatedAt = {};
      for (const row of rows) {
        if (ALLOWED_SETTING_KEYS.has(row.key)) {
          settings[row.key] = row.value;
          updatedAt[row.key] = row.updated_at;
        }
      }
      json(res, 200, { ok: true, settings, updatedAt }, { "Cache-Control": "no-store" });
    } catch {
      json(res, 503, { ok: false, error: "Database error" }, { "Cache-Control": "no-store" });
    }
    return;
  }

  if (!requireAdminMutationGuards(req, res)) return;

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    json(
      res,
      err.status || 400,
      { ok: false, error: err.message || "Invalid JSON" },
      { "Cache-Control": "no-store" }
    );
    return;
  }

  const key = String(body?.key || "").trim();
  if (!ALLOWED_SETTING_KEYS.has(key)) {
    json(res, 400, { ok: false, error: `Unknown setting key "${key}".` }, { "Cache-Control": "no-store" });
    return;
  }

  if (req.method === "DELETE") {
    try {
      await sql`delete from settings where key = ${key}`;
      await recordAudit(sql, { action: "delete", key, ipHash });
      json(res, 200, { ok: true, deleted: key }, { "Cache-Control": "no-store" });
    } catch {
      json(res, 503, { ok: false, error: "Database error" }, { "Cache-Control": "no-store" });
    }
    return;
  }

  // PUT { key, value }
  const check = validateSetting(key, body?.value);
  if (!check.ok) {
    json(res, 400, { ok: false, error: check.error }, { "Cache-Control": "no-store" });
    return;
  }

  try {
    // If deleting the last item of a list, remove override so config.js default applies
    if (
      (key === "contact.whatsappNumbers" || key === "payment.upiAccounts" || key === "samples") &&
      Array.isArray(check.value) &&
      check.value.length === 0
    ) {
      await sql`delete from settings where key = ${key}`;
      await recordAudit(sql, { action: "delete", key, ipHash, detail: { reason: "empty_list" } });
      json(res, 200, { ok: true, key, deleted: true }, { "Cache-Control": "no-store" });
      return;
    }

    await sql`
      insert into settings (key, value, updated_at)
      values (${key}, ${JSON.stringify(check.value)}::jsonb, now())
      on conflict (key) do update
        set value = excluded.value,
            updated_at = now()
    `;
    await recordAudit(sql, {
      action: "set",
      key,
      ipHash,
      detail: maskAuditDetail(key, check.value)
    });
    json(res, 200, { ok: true, key, value: check.value }, { "Cache-Control": "no-store" });
  } catch {
    json(res, 503, { ok: false, error: "Database error" }, { "Cache-Control": "no-store" });
  }
}
