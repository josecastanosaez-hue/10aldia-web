const { crearToken, leerToken } = require("./_confirmacion.js");
const lead = require("./lead.js");

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const token = String((req.query && req.query.token) || "");
  const v = leerToken(token);
  if (!v.ok) return res.redirect(302, "/confirmado.html?estado=invalido");
  const d = v.datos || {};
  try {
    const cfg = lead.config();
    if (!cfg) throw new Error("SMTP no configurado");
    const texto = [
      "Paciente CONFIRMADO por doble opt-in · cirugía estética",
      "",
      "Nombre:     " + (d.n || ""),
      "Email:      " + (d.e || ""),
      "Teléfono:   " + (d.t || ""),
      "Peso:       " + (d.p || "") + " kg",
      "Motivo:     " + (d.m || ""),
      "Ciudad:     " + (d.c || ""),
      "Provincia:  " + (d.pr || ""),
      "",
      "Confirmó desde su correo: " + new Date().toLocaleString("es-ES", { timeZone: "Europe/Madrid" }),
      "",
      "El paciente puede pedir la baja con el mismo enlace.",
      "10 al Día · hola@10aldia.com · WhatsApp 623 93 40 95"
    ].join("\n");
    await lead.enviarCorreo(cfg, "[10 al Día] PACIENTE CONFIRMADO · cirugía estética · " + (d.n || ""), texto);
    return res.redirect(302, "/confirmado.html?estado=ok");
  } catch (e) {
    console.error("[10aldia confirmar]", e && e.message);
    return res.redirect(302, "/confirmado.html?estado=error");
  }
};
