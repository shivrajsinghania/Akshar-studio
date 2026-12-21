import { clearSessionCookie } from "../_lib/auth.js";
import { json, requireMethod, requireAdminMutationGuards } from "../_lib/http.js";

export default async function handler(req, res) {
  if (!requireMethod(req, res, "POST")) return;
  if (!requireAdminMutationGuards(req, res)) return;

  json(
    res,
    200,
    { ok: true },
    {
      "Cache-Control": "no-store",
      "Set-Cookie": clearSessionCookie()
    }
  );
}
