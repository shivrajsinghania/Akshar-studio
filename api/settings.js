import { ensureSchema, getSql, isDbConfigured } from "./_lib/db.js";
import { json, requireMethod } from "./_lib/http.js";

const PUBLIC_CACHE = "public, s-maxage=300, stale-while-revalidate=600";

export default async function handler(req, res) {
  if (!requireMethod(req, res, "GET")) return;

  if (!isDbConfigured()) {
    json(res, 503, { ok: false }, { "Cache-Control": "no-store" });
    return;
  }

  try {
    const sql = getSql();
    await ensureSchema(sql);
    const rows = await sql`select key, value from settings`;
    const map = {};
    for (const row of rows) {
      map[row.key] = row.value;
    }

    const out = { ok: true };

    if (Array.isArray(map["contact.whatsappNumbers"]) && map["contact.whatsappNumbers"].length > 0) {
      const activeWa =
        map["contact.whatsappNumbers"].find((x) => x.active) || map["contact.whatsappNumbers"][0];
      if (activeWa?.value) {
        out.whatsappNumber = activeWa.value;
      }
    }

    if (Array.isArray(map["payment.upiAccounts"]) && map["payment.upiAccounts"].length > 0) {
      const activeUpi =
        map["payment.upiAccounts"].find((x) => x.active) || map["payment.upiAccounts"][0];
      if (activeUpi) {
        out.upi = {
          id: activeUpi.upiId || "",
          payeeName: activeUpi.payeeName || "",
          qrImage: activeUpi.qrDataUrl || ""
        };
      }
    }

    if (map.owner && typeof map.owner === "object") {
      out.owner = map.owner;
    }
    if (map.rates && typeof map.rates === "object") {
      out.rates = map.rates;
    }
    if (Array.isArray(map.samples) && map.samples.length > 0) {
      out.samples = map.samples;
    }
    if (map.features && typeof map.features === "object") {
      out.features = map.features;
    }

    json(res, 200, out, { "Cache-Control": PUBLIC_CACHE });
  } catch {
    json(res, 503, { ok: false }, { "Cache-Control": "no-store" });
  }
}
