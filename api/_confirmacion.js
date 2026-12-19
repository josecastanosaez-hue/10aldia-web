/* Firma y lectura de tokens de confirmación / baja (sin base de datos). */
const crypto = require("node:crypto");
const DURACION_MS = 48 * 60 * 60 * 1000;

function secreto() {
  return String(process.env.CONFIRMAR_SECRET || process.env.LEAD10_TOKEN || process.env.NEMI_SMTP_PASS || "").trim();
}

function crearToken(datos, ahora) {
  const s = secreto();
  if (!s) throw new Error("Falta CONFIRMAR_SECRET (o LEAD10_TOKEN) para firmar el enlace.");
  ahora = ahora || Date.now();
  const payload = Object.assign({}, datos, { iat: ahora, exp: ahora + DURACION_MS });
  const b = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const firma = crypto.createHmac("sha256", s).update(b).digest("base64url");
  return b + "." + firma;
}

function leerToken(token) {
  if (typeof token !== "string" || token.length > 6000) return { ok: false, error: "token" };
  const p = token.split(".");
  if (p.length !== 2) return { ok: false, error: "formato" };
  const s = secreto();
  if (!s) return { ok: false, error: "secreto" };
  const esperado = crypto.createHmac("sha256", s).update(p[0]).digest("base64url");
  const a = Buffer.from(p[1]), b = Buffer.from(esperado);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return { ok: false, error: "firma" };
  let datos;
  try { datos = JSON.parse(Buffer.from(p[0], "base64url").toString("utf8")); } catch { return { ok: false, error: "json" }; }
  if (!datos || !datos.exp || Date.now() > datos.exp) return { ok: false, error: "caducado" };
  return { ok: true, datos };
}

module.exports = { crearToken, leerToken, DURACION_MS };
