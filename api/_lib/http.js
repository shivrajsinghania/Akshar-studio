export const MAX_BODY_BYTES = 200 * 1024; // 200 KB

export function json(res, status, data, extraHeaders = {}) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  for (const [k, v] of Object.entries(extraHeaders)) {
    if (v !== undefined && v !== null) {
      res.setHeader(k, v);
    }
  }
  res.end(JSON.stringify(data));
}

export function requireMethod(req, res, allowed) {
  const list = Array.isArray(allowed) ? allowed : [allowed];
  if (!list.includes(req.method)) {
    res.setHeader("Allow", list.join(", "));
    json(res, 405, { ok: false, error: "Method not allowed" }, { "Cache-Control": "no-store" });
    return false;
  }
  return true;
}

export function isSameOrigin(req) {
  const origin = req.headers?.origin;
  if (!origin) return false;
  const host = req.headers?.["x-forwarded-host"] || req.headers?.host;
  if (!host) return false;
  try {
    const parsed = new URL(origin);
    return parsed.host.toLowerCase() === String(host).toLowerCase();
  } catch {
    return false;
  }
}

export function requireAdminMutationGuards(req, res) {
  const contentType = String(req.headers?.["content-type"] || "").toLowerCase();
  if (!contentType.includes("application/json")) {
    json(res, 415, { ok: false, error: "Content-Type must be application/json" }, { "Cache-Control": "no-store" });
    return false;
  }
  if (req.headers?.["x-admin"] !== "1") {
    json(res, 403, { ok: false, error: "Missing X-Admin header" }, { "Cache-Control": "no-store" });
    return false;
  }
  if (!isSameOrigin(req)) {
    json(res, 403, { ok: false, error: "Origin mismatch" }, { "Cache-Control": "no-store" });
    return false;
  }
  return true;
}

export async function readJsonBody(req, maxBytes = MAX_BODY_BYTES) {
  // Vercel may pre-parse req.body; still enforce size limit
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
      const serialized = Buffer.byteLength(JSON.stringify(req.body), "utf8");
      if (serialized > maxBytes) {
        const err = new Error("Payload too large");
        err.status = 413;
        throw err;
      }
      return req.body;
    }
    const rawStr = Buffer.isBuffer(req.body) ? req.body.toString("utf8") : String(req.body);
    if (Buffer.byteLength(rawStr, "utf8") > maxBytes) {
      const err = new Error("Payload too large");
      err.status = 413;
      throw err;
    }
    return rawStr ? JSON.parse(rawStr) : {};
  }

  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        const err = new Error("Payload too large");
        err.status = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8").trim();
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        const err = new Error("Invalid JSON body");
        err.status = 400;
        reject(err);
      }
    });
    req.on("error", reject);
  });
}
