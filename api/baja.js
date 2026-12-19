const { leerToken } = require("./_confirmacion.js");
const lead = require("./lead.js");

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const token = String((req.query && req.query.token) || "");
  const v = leerToken(token);
  if (!v.ok) return res.redirect(302, "/baja.html?estado=invalido");
  const d = v.datos || {};
  try {
    const cfg = lead.config();
    if (!cfg) throw new Error("SMTP no configurado");
    const texto = [
      "BAJA solicitada por el paciente · cirugía estética",
      "",
      "Nombre:     " + (d.n || ""),
      "Email:      " + (d.e || ""),
      "Teléfono:   " + (d.t || ""),
      "",
      "El paciente ha pulsado el enlace de baja del correo. No volver a contactarle.",
      "Fecha: " + new Date().toLocaleString("es-ES", { timeZone: "Europe/Madrid" }),
      "",
      "10 al Día · hola@10aldia.com · WhatsApp 623 93 40 95"
    ].join("\n");
    await lead.enviarCorreo(cfg, "[10 al Día] BAJA · cirugía estética · " + (d.n || ""), texto);
    return res.redirect(302, "/baja.html?estado=ok");
  } catch (e) {
    console.error("[10aldia baja]", e && e.message);
    return res.redirect(302, "/baja.html?estado=error");
  }
};
