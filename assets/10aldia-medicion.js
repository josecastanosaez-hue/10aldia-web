(function () {
  // Pega aquí el Measurement ID de GA4 (G-XXXXXXXXXX). Vacío = solo medición propia.
  var GA4 = "G-47BRTVVZGY";
  var ENDPOINT = "https://automatizaciones-10aldia.vercel.app/api/evento";
  var KEY = "10aldia_atribucion";
  var keys = ["utm_source","utm_medium","utm_campaign","utm_content","utm_term"];
  function limpio(v, n) { return String(v == null ? "" : v).slice(0, n || 120); }
  var atr = {};
  try { atr = JSON.parse(sessionStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
  try {
    var p = new URLSearchParams(location.search); var nuevo = {};
    keys.forEach(function (k) { var v = p.get(k); if (v) nuevo[k] = limpio(v); });
    if (Object.keys(nuevo).length) {
      atr = nuevo; atr.referrer = limpio(document.referrer, 300);
      atr.pagina_origen = limpio(location.pathname.split("/").pop() || "index.html", 80);
      sessionStorage.setItem(KEY, JSON.stringify(atr));
    } else if (!atr.referrer && document.referrer) {
      atr.referrer = limpio(document.referrer, 300);
      atr.pagina_origen = limpio(location.pathname.split("/").pop() || "index.html", 80);
      sessionStorage.setItem(KEY, JSON.stringify(atr));
    }
  } catch (e) {}
  window.__10aldia_atribucion = function () { return atr; };
  var vid = ""; try { vid = localStorage.getItem("10aldia_vid") || ""; if (!vid) { vid = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem("10aldia_vid", vid); } } catch (e) {}
  function enviar(evento, extra) {
    try {
      var body = Object.assign({ evento: evento, pagina: limpio(location.pathname.split("/").pop() || "index.html", 80), ts: new Date().toISOString(), vid: vid }, atr, extra || {});
      var json = JSON.stringify(body);
      if (typeof gtagEvento === "function") gtagEvento(evento);
      if (navigator.sendBeacon) navigator.sendBeacon(ENDPOINT, new Blob([json], { type: "application/json" }));
      else fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: json, keepalive: true }).catch(function () {});
    } catch (e) {}
  }
  if (GA4) {
    var gs = document.createElement("script"); gs.async = true; gs.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA4); document.head.appendChild(gs);
    window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); }; window.gtag("js", new Date()); window.gtag("config", GA4, { send_page_view: false });
  }
  function gtagEvento(evento) { if (GA4 && typeof window.gtag === "function") window.gtag("event", evento, { page_location: location.href, page_title: document.title }); }
  window.ten10Evento = enviar;
  enviar("page_view");
  document.addEventListener("click", function (e) {
    var t = e.target; while (t && t !== document) { if (t.tagName === "A" && t.href && t.href.indexOf("wa.me") >= 0) { enviar("whatsapp_click"); break; } t = t.parentElement; }
  }, true);
  var formEmpezado = false;
  document.addEventListener("input", function (e) {
    if (!formEmpezado && e.target && e.target.closest && e.target.closest('form[action="/api/lead"]')) { formEmpezado = true; enviar("form_start"); }
  }, true);
  document.addEventListener("submit", function (e) {
    var f = e.target; if (f && f.matches && f.matches('form[action="/api/lead"]')) { var t = f.querySelector("[name=tipo]"); enviar("form_submit", { tipo: t ? limpio(t.value, 60) : "" }); }
  }, true);
  var precio = document.getElementById("precio");
  if (precio && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (x) { return x.isIntersecting; })) { enviar("view_price"); io.disconnect(); } }, { threshold: 0.25 }); io.observe(precio);
  }
  var medio = false;
  window.addEventListener("scroll", function () { if (!medio && document.documentElement.scrollHeight > 0 && (window.scrollY + window.innerHeight) / document.documentElement.scrollHeight >= 0.5) { medio = true; enviar("scroll_50"); } }, { passive: true });
})();
