/**
 * 10 al Día · recepción de leads.
 *
 * POST { nombre, telefono?, clinica?, agencia?, comentario?, tipo, _hp? }
 * Manda un correo a hola@10aldia.com con los datos. Sin dependencias.
 *
 * Variables: NEMI_SMTP_USER, NEMI_SMTP_PASS, NEMI_SMTP_HOST (smtp.zoho.eu),
 * NEMI_SMTP_PORT (465), NEMI_SMTP_FROM, NEMI_LEADS_TO.
 */
const tls = require("node:tls");

function config() {
  const user = (process.env.NEMI_SMTP_USER || "").trim();
  const pass = process.env.NEMI_SMTP_PASS || "";
  if (!user || !pass) return null;
  return {
    host: (process.env.NEMI_SMTP_HOST || "smtp.zoho.eu").trim(),
    port: Number(process.env.NEMI_SMTP_PORT || 465) || 465,
    user,
    pass,
    from: (process.env.NEMI_SMTP_FROM || user).trim(),
    to: (process.env.NEMI_LEADS_TO || "hola@10aldia.com").trim(),
  };
}

class Dialogo {
  constructor(socket) {
    this.buffer = "";
    this.esperas = [];
    this.error = null;
    socket.setEncoding("utf8");
    socket.on("data", (trozo) => {
      this.buffer += trozo;
      this.intentar();
    });
    socket.on("error", (e) => this.fallar(e));
    socket.on("close", () => this.fallar(new Error("conexión cerrada")));
  }
  fallar(e) {
    if (this.error) return;
    this.error = e;
    while (this.esperas.length) this.esperas.shift().rechazar(e);
  }
  intentar() {
    while (this.esperas.length) {
      const lineas = this.buffer.split("\r\n");
      const fin = lineas.findIndex((l) => /^\d{3} /.test(l));
      if (fin === -1) return;
      const respuesta = lineas.slice(0, fin + 1).join("\n");
      this.buffer = lineas.slice(fin + 1).join("\r\n");
      this.esperas.shift().resolver(respuesta);
    }
  }
  leer(ms = 15000) {
    if (this.error) return Promise.reject(this.error);
    return new Promise((resolver, rechazar) => {
      const t = setTimeout(() => {
        this.esperas = this.esperas.filter((e) => e.rechazar !== rechazar);
        rechazar(new Error("tiempo de espera SMTP agotado"));
      }, ms);
      this.esperas.push({
        resolver: (v) => { clearTimeout(t); resolver(v); },
        rechazar: (e) => { clearTimeout(t); rechazar(e); },
      });
      this.intentar();
    });
  }
  async orden(cmd, esperado, ms) {
    this.socket.write(`${cmd}\r\n`);
    const respuesta = await this.leer(ms);
    const codigo = Number(respuesta.slice(0, 3));
    if (!esperado.includes(codigo)) {
      throw new Error(`SMTP ${codigo} en "${cmd.split(" ")[0]}": ${respuesta.slice(0, 200)}`);
    }
    return respuesta;
  }
}
Dialogo.prototype.socket = null;

function cabeceraSegura(v) {
  return String(v).replace(/[\r\n]+/g, " ").trim();
}
function asunto(texto) {
  return `=?UTF-8?B?${Buffer.from(texto, "utf8").toString("base64")}?=`;
}
function construirMensaje(cfg, asuntoTexto, cuerpo) {
  const b64 = Buffer.from(cuerpo, "utf8").toString("base64").replace(/(.{76})/g, "$1\r\n");
  return [
    `From: ${cabeceraSegura(cfg.from)}`,
    `To: ${cabeceraSegura(cfg.to)}`,
    "Reply-To: hola@10aldia.com",
    `Subject: ${asunto(asuntoTexto)}`,
    `Date: ${new Date().toUTCString()}`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="utf-8"',
    "Content-Transfer-Encoding: base64",
    "",
    b64,
    "",
  ].join("\r\n");
}

async function enviarCorreo(cfg, asuntoTexto, cuerpo) {
  const socket = tls.connect({ host: cfg.host, port: cfg.port, servername: cfg.host });
  await new Promise((resolver, rechazar) => {
    const t = setTimeout(() => rechazar(new Error("conexión SMTP agotada")), 12000);
    socket.once("secureConnect", () => { clearTimeout(t); resolver(); });
    socket.once("error", (e) => { clearTimeout(t); rechazar(e); });
  });
  const d = new Dialogo(socket);
  d.socket = socket;
  try {
    const saludo = await d.leer();
    if (!saludo.startsWith("220")) throw new Error(`SMTP saludo: ${saludo.slice(0, 120)}`);
    await d.orden("EHLO 10aldia.com", [250]);
    await d.orden("AUTH LOGIN", [334]);
    await d.orden(Buffer.from(cfg.user, "utf8").toString("base64"), [334]);
    await d.orden(Buffer.from(cfg.pass, "utf8").toString("base64"), [235]);
    await d.orden(`MAIL FROM:<${cabeceraSegura(cfg.from)}>`, [250]);
    await d.orden(`RCPT TO:<${cabeceraSegura(cfg.to)}>`, [250, 251]);
    await d.orden("DATA", [354]);
    const mensaje = construirMensaje(cfg, asuntoTexto, cuerpo);
    await d.orden(mensaje + ".", [250], 20000);
    socket.write("QUIT\r\n");
  } finally {
    socket.end();
    socket.destroy();
  }
}

function limpiar(v, max) {
  return String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, max);
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Método no permitido" });
  }

  let b = req.body;
  if (typeof b === "string") {
    try { b = JSON.parse(b || "{}"); } catch { b = {}; }
  }
  b = b || {};

  // honeypot: si viene relleno, es un bot. Respondemos ok y no hacemos nada.
  if (b._hp) return res.status(200).json({ ok: true });

  const nombre = limpiar(b.nombre, 80);
  const telefono = limpiar(b.telefono, 30);
  const clinica = limpiar(b.clinica || b.agencia, 120);
  const comentario = limpiar(b.comentario, 2000);
  const ciudad = limpiar(b.ciudad, 80);
  const provincia = limpiar(b.provincia, 80);
  const barrio = limpiar(b.barrio || b.zona, 80);
  const zona = barrio;
  const tipo = limpiar(b.tipo, 30) || "web";
  const utm_source = limpiar(b.utm_source, 120);
  const utm_medium = limpiar(b.utm_medium, 120);
  const utm_campaign = limpiar(b.utm_campaign, 120);
  const utm_content = limpiar(b.utm_content, 120);
  const utm_term = limpiar(b.utm_term, 120);
  const pagina_origen = limpiar(b.pagina_origen, 80);
  const referrer = limpiar(b.referrer, 300);

  if (nombre.length < 2) return res.status(400).json({ ok: false, error: "Falta el nombre." });
  if (!telefono && comentario.length < 5) return res.status(400).json({ ok: false, error: "Déjanos un teléfono o un comentario." });

  const cfg = config();
  if (!cfg) return res.status(503).json({ ok: false, error: "El correo no está configurado." });

  const etiquetas = { dental: "Clínica dental", estetica: "Clínica de estética", inmobiliarias: "Agencia inmobiliaria",
    "cirugia-estetica": "Clínica de cirugía estética",
    "demanda-estetica": "PACIENTE · estética (simulación gratis)",
    "demanda-dental": "PACIENTE · dental (segunda opinión)",
    "demanda-cirugia-estetica": "PACIENTE · cirugía estética (valoración gratis)",
    "demanda-inmobiliarias": "PROPIETARIO · inmobiliarias (valoración gratis)" };
  const tipoTxt = etiquetas[tipo] || tipo;

  const cuerpo = [
    "Lead nuevo desde 10aldia.com",
    "",
    `Tipo:      ${tipoTxt}`,
    `Nombre:    ${nombre}`,
    clinica ? `Negocio:   ${clinica}` : "",
    telefono ? `Teléfono:  ${telefono}` : "",
    ciudad ? `Ciudad:    ${ciudad}` : "",
    provincia ? `Provincia: ${provincia}` : "",
    barrio ? `Barrio:    ${barrio}` : "",
    (utm_source || utm_medium || utm_campaign) ? `Origen:    ${[utm_source, utm_medium, utm_campaign].filter(Boolean).join(" / ")}` : "",
    "",
    "Comentario:",
    comentario || "(no ha escrito nada)",
    "",
    `Fecha: ${new Date().toLocaleString("es-ES", { timeZone: "Europe/Madrid" })}`,
    "",
    "10 al Día · hola@10aldia.com · WhatsApp 623 93 40 95",
  ].filter(Boolean).join("\n");

  // 1) guardar en el CRM (best effort: si falla, el correo sale igual)
  try {
    if (process.env.LEAD10_TOKEN) {
      const rc = await fetch("https://nemesiis.com/api/lead10", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-lead-token": process.env.LEAD10_TOKEN },
        body: JSON.stringify({ nombre, negocio: clinica, telefono, comentario, tipo, ciudad, provincia, barrio, zona, utm_source, utm_medium, utm_campaign, utm_content, utm_term, pagina_origen, referrer }),
        signal: AbortSignal.timeout(6000),
      });
      if (!rc.ok) console.error("[10aldia crm]", rc.status);
    }
  } catch (e) {
    console.error("[10aldia crm]", e && e.message);
  }

  // 2) aviso por correo
  try {
    await enviarCorreo(cfg, `[10 al Día] ${tipoTxt} · ${nombre}`, cuerpo);
  } catch (e) {
    console.error("[10aldia lead]", e && e.message);
    return res.status(502).json({ ok: false, error: "No se pudo enviar. Llama o escribe por WhatsApp." });
  }
  return res.status(200).json({ ok: true });
};
