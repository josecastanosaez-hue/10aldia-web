(function () {
  var forms = document.querySelectorAll('form[action="/api/lead"]');
  forms.forEach(function (f) {
    f.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!f.reportValidity()) return;
      var data = new FormData(f);
      var payload = {};
      data.forEach(function (v, k) { payload[k] = v; });
      var atr = window.__10aldia_atribucion ? window.__10aldia_atribucion() : {};
      Object.keys(atr).forEach(function (k) { if (payload[k] == null || payload[k] === '') payload[k] = atr[k]; });
      payload.pagina_origen = payload.pagina_origen || (location.pathname.split('/').pop() || 'index.html');
      payload.referrer = payload.referrer || (document.referrer || '').slice(0, 300);
      var msg = f.querySelector('.form-msg');
      var btn = f.querySelector('button[type="submit"]');
      var original = btn ? btn.innerHTML : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Enviando…'; }
      if (msg) msg.style.display = 'none';
      try {
        var r = await fetch('/api/lead', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        var j = await r.json().catch(function () { return {}; });
        if (!r.ok || !j.ok) throw new Error(j.error || 'No se pudo enviar.');
        var nombre = (payload.nombre || '').split(' ')[0];
        f.innerHTML = '<p style="font-weight:700;font-size:1.05rem;margin:0 0 .4rem">Hecho' + (nombre ? ', ' + nombre : '') + '. Te escribimos hoy por WhatsApp.</p>' +
          '<p style="margin:0">Si tienes prisa, escríbenos al <a href="https://wa.me/34623934095">WhatsApp 623 93 40 95</a> o a <a href="mailto:hola@10aldia.com">hola@10aldia.com</a>.</p>';
      } catch (err) {
        if (msg) { msg.style.display = 'block'; msg.textContent = (err.message || 'Error') + ' Escríbenos a hola@10aldia.com.'; }
        if (btn) { btn.disabled = false; btn.innerHTML = original; }
      }
    });
  });
})();
