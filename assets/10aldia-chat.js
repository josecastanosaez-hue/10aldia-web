(function () {
  if (window.__10aldiaChatLoaded) return;
  window.__10aldiaChatLoaded = true;
  var path = location.pathname.replace(/^\/+/, "") || "index.html";
  var esB2C = /-paciente|-propietario/.test(path);
  var pagina = location.pathname === "/" ? "/" : "/" + path;
  var historia = [];
  var ocupado = false;

  var style = document.createElement("style");
  style.textContent = [
    ".aldia-chat-launcher{position:fixed;right:16px;bottom:16px;z-index:9998;display:inline-flex;align-items:center;gap:8px;border:1px solid rgba(18,50,83,.18);background:#123253;color:#fff;border-radius:999px;padding:11px 16px;font:700 13px/1 DM Sans,system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 24px rgba(18,50,83,.28)}",
    ".aldia-chat-launcher:hover{background:#0d2742}",
    ".aldia-chat-launcher svg{width:17px;height:17px;flex:none}",
    ".aldia-chat-panel{position:fixed;right:16px;bottom:74px;z-index:9999;width:min(370px,calc(100vw - 24px));max-height:min(590px,calc(100vh - 96px));display:none;flex-direction:column;background:#fff;border:1px solid rgba(18,50,83,.18);border-radius:16px;overflow:hidden;box-shadow:0 18px 60px rgba(18,50,83,.28);font:14px/1.45 DM Sans,system-ui,sans-serif;color:#1d2a38}",
    ".aldia-chat-panel.abierto{display:flex}",
    ".aldia-chat-head{background:#123253;color:#fff;padding:13px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px}",
    ".aldia-chat-head b{display:block;font-size:14px;letter-spacing:.01em}",
    ".aldia-chat-head span{display:block;font-size:11px;opacity:.75;margin-top:2px}",
    ".aldia-chat-close{background:transparent;border:0;color:#fff;font-size:22px;line-height:1;cursor:pointer;padding:2px 6px}",
    ".aldia-chat-log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:9px;background:#FAF8F4}",
    ".aldia-chat-msg{max-width:88%;padding:9px 12px;border-radius:12px;white-space:pre-wrap;word-wrap:break-word;font-size:13.5px}",
    ".aldia-chat-msg--bot{align-self:flex-start;background:#fff;border:1px solid rgba(18,50,83,.12);border-bottom-left-radius:4px}",
    ".aldia-chat-msg--user{align-self:flex-end;background:#123253;color:#fff;border-bottom-right-radius:4px}",
    ".aldia-chat-msg--error{align-self:flex-start;background:#fdf0f3;border:1px solid #e8b9c5}",
    ".aldia-chat-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 10px}",
    ".aldia-chat-chip{border:1px solid rgba(18,50,83,.2);background:#fff;color:#123253;border-radius:999px;padding:6px 10px;font:600 11.5px/1.2 DM Sans,system-ui,sans-serif;cursor:pointer}",
    ".aldia-chat-chip:hover{background:#f4f7fa}",
    ".aldia-chat-form{display:flex;gap:6px;padding:10px 12px;border-top:1px solid rgba(18,50,83,.1);background:#fff}",
    ".aldia-chat-form input{flex:1;min-width:0;border:1px solid rgba(18,50,83,.22);border-radius:9px;padding:9px 10px;font:14px DM Sans,system-ui,sans-serif;outline:none}",
    ".aldia-chat-form input:focus{border-color:#123253}",
    ".aldia-chat-form button{border:0;border-radius:9px;background:#C86B85;color:#fff;padding:0 13px;font:700 13px DM Sans,system-ui,sans-serif;cursor:pointer}",
    ".aldia-chat-form button:disabled{opacity:.5;cursor:default}",
    ".aldia-chat-foot{display:flex;justify-content:space-between;gap:8px;padding:0 14px 10px;font-size:11px;color:#5f5f5f;background:#fff}",
    ".aldia-chat-foot a{color:#123253;text-decoration:underline}",
    "@media(max-width:520px){.aldia-chat-panel{right:12px;bottom:70px;max-height:calc(100vh - 88px)}}",
  ].join("");
  document.head.appendChild(style);

  var btn = document.createElement("button");
  btn.type = "button"; btn.className = "aldia-chat-launcher"; btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "aldia-chat-panel");
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3z"/><path d="M19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16z"/></svg><span>¿Dudas? Pregúntame</span>';
  document.body.appendChild(btn);

  var panel = document.createElement("div");
  panel.id = "aldia-chat-panel"; panel.className = "aldia-chat-panel"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Asistente de 10 al Día");
  panel.innerHTML = '<div class="aldia-chat-head"><div><b>Asistente 10 al Día</b><span>IA · respuestas orientativas</span></div><button type="button" class="aldia-chat-close" aria-label="Cerrar asistente">×</button></div><div class="aldia-chat-log" aria-live="polite"></div><div class="aldia-chat-chips"></div><form class="aldia-chat-form"><label for="aldia-chat-input" style="position:absolute;left:-9999px">Pregunta</label><input id="aldia-chat-input" type="text" maxlength="400" autocomplete="off" placeholder="Escribe tu duda…"><button type="submit">Enviar</button></form><div class="aldia-chat-foot"><span>Respuestas informativas. No es consejo médico. No escribas datos de salud.</span><a href="https://wa.me/34623934095?text=Hola%2C%20quiero%20informaci%C3%B3n" target="_blank" rel="noreferrer">WhatsApp 623 93 40 95</a></div>';
  document.body.appendChild(panel);
  var log = panel.querySelector(".aldia-chat-log");
  var form = panel.querySelector(".aldia-chat-form");
  var input = panel.querySelector("#aldia-chat-input");
  var chips = panel.querySelector(".aldia-chat-chips");
  var submit = form.querySelector("button");

  function add(role, text) {
    var d = document.createElement("div"); d.className = "aldia-chat-msg aldia-chat-msg--" + role; d.textContent = text; log.appendChild(d); log.scrollTop = log.scrollHeight;
  }
  function abrir() {
    panel.classList.add("abierto"); btn.setAttribute("aria-expanded", "true");
    if (window.gtag) window.gtag("event", "chat_abrir", { pagina: pagina });
    setTimeout(function () { input.focus(); }, 50);
  }
  function cerrar() { panel.classList.remove("abierto"); btn.setAttribute("aria-expanded", "false"); btn.focus(); }
  btn.addEventListener("click", function () { panel.classList.contains("abierto") ? cerrar() : abrir(); });
  panel.querySelector(".aldia-chat-close").addEventListener("click", cerrar);

  add("bot", esB2C ? "Hola. Soy el asistente de 10 al Día. Te explico cómo funciona, gratis y sin compromiso. ¿Qué quieres saber?" : "Hola. Soy el asistente de 10 al Día. Puedo explicarte cómo funciona, los precios y la prueba de 7 días. ¿Qué quieres saber?");

  var preguntas = esB2C ? ["¿Es gratis?", "¿Cómo me contactáis?", "¿Qué clínica me toca?"] : ["¿Cuánto cuesta?", "¿Cómo funciona la prueba?", "¿Y si no se sienta?"];
  preguntas.forEach(function (q) {
    var c = document.createElement("button"); c.type = "button"; c.className = "aldia-chat-chip"; c.textContent = q;
    c.addEventListener("click", function () { preguntar(q); }); chips.appendChild(c);
  });

  function preguntar(q) {
    q = (q || "").trim(); if (!q || ocupado) return;
    if (q.length > 400) q = q.slice(0, 400);
    ocupado = true; submit.disabled = true;
    var previa = historia.slice(-6);
    add("user", q); historia.push({ role: "user", text: q });
    input.value = "";
    if (window.gtag) window.gtag("event", "chat_pregunta", { pagina: pagina });
    fetch("/api/10aldia/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: q, pagina: pagina, historial: previa }) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) {
        if (!x.ok || !x.j.answer) throw new Error((x.j && x.j.error) || "sin respuesta");
        add("bot", x.j.answer); historia.push({ role: "assistant", text: x.j.answer });
      })
      .catch(function () { add("error", "Ahora mismo no puedo responder. Escríbenos al WhatsApp 623 93 40 95 o a hola@10aldia.com."); })
      .then(function () { ocupado = false; submit.disabled = false; input.focus(); });
  }

  form.addEventListener("submit", function (e) { e.preventDefault(); preguntar(input.value); });
})();
