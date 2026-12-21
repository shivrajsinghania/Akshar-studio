import { isLiveAuthConfigured, isDbConfigured } from "../_lib/db.js";
import { verifySessionCookie } from "../_lib/auth.js";
import { json, requireMethod } from "../_lib/http.js";

export default async function handler(req, res) {
  if (!requireMethod(req, res, "GET")) return;

  if (!isLiveAuthConfigured()) {
    json(
      res,
      503,
      { ok: false, mode: "local" },
      { "Cache-Control": "no-store" }
    );
    return;
  }

  const secret = process.env.ADMIN_SESSION_SECRET;
  const authed = verifySessionCookie(req, secret);
  if (!authed) {
    json(
      res,
      401,
      { ok: false, mode: "live" },
      { "Cache-Control": "no-store" }
    );
    return;
  }

  // Only report boolean configured/not-configured status, never values
  json(
    res,
    200,
    {
      ok: true,
      mode: "live",
      env: {
        DATABASE_URL: isDbConfigured(),
        ADMIN_PASSWORD_HASH: Boolean(process.env.ADMIN_PASSWORD_HASH),
        ADMIN_SESSION_SECRET: Boolean(process.env.ADMIN_SESSION_SECRET),
        TELEGRAM_BOT_TOKEN: Boolean(process.env.TELEGRAM_BOT_TOKEN)
      }
    },
    { "Cache-Control": "no-store" }
  );
}
