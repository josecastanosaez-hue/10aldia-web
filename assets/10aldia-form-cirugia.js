/* Doble opt-in del formulario de cirugía estética: llama a la persona a confirmar
   teléfono, peso y motivo en una segunda pantalla y después valida su email. */
(function () {
  var f = document.querySelector('form[action="/api/lead"]');
  if (!f) return;
  var paso2 = document.getElementById('paso2');
  var msg = f.querySelector('.form-msg');
  var payload = null;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); }
  function digitos(s) { return String(s || '').replace(/\D/g, ''); }

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!f.reportValidity()) return;
    var fd = new FormData(f), p = {};
    fd.forEach(function (v, k) { p[k] = v; });
    if (p.acepto !== 'on') { alert('Falta aceptar el consentimiento.'); return; }
    var atr = window.__10aldia_atribucion ? window.__10aldia_atribucion() : {};
    Object.keys(atr).forEach(function (k) { if (p[k] == null || p[k] === '') p[k] = atr[k]; });
    p.pagina_origen = p.pagina_origen || 'cirugia-estetica-paciente.html';
    p.referrer = p.referrer || (document.referrer || '').slice(0, 300);
    payload = p;

    document.getElementById('confResumen').innerHTML = '<b>Nombre:</b> ' + esc(p.nombre) + ' · <b>Email:</b> ' + esc(p.email) + ' · <b>WhatsApp:</b> ' + esc(p.telefono) + ' · <b>Peso:</b> ' + esc(p.peso) + ' kg · <b>Motivo:</b> ' + esc(p.comentario);
    document.getElementById('confTelefono').value = '';
    document.getElementById('confPeso').value = '';
    document.getElementById('confMotivo').value = '';
    document.getElementById('confAcepto').checked = false;
    document.getElementById('confMsg').textContent = '';
    f.style.display = 'none';
    paso2.hidden = false;
    paso2.scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.getElementById('confTelefono').focus();
  });

  document.getElementById('confVolver').addEventListener('click', function () {
    paso2.hidden = true; f.style.display = ''; f.querySelector('button[type=submit]').disabled = false;
  });

  document.getElementById('confEnviar').addEventListener('click', async function () {
    var out = document.getElementById('confMsg');
    var t = document.getElementById('confTelefono').value;
    var peso = document.getElementById('confPeso').value;
    var motivo = document.getElementById('confMotivo').value;

    if (digitos(t).slice(-9) !== digitos(payload.telefono).slice(-9)) { out.textContent = 'El WhatsApp no coincide con el que escribiste. Corrígelo.'; out.style.color = '#9B2C2C'; return; }
    if (String(Number(String(peso).replace(',', '.'))) !== String(Number(String(payload.peso).replace(',', '.')))) { out.textContent = 'El peso no coincide con lo que escribiste. Corrígelo.'; out.style.color = '#9B2C2C'; return; }
    if (motivo.trim().toLowerCase() !== String(payload.comentario).trim().toLowerCase()) { out.textContent = 'El motivo no coincide con lo que escribiste. Corrígelo.'; out.style.color = '#9B2C2C'; return; }
    if (!document.getElementById('confAcepto').checked) { out.textContent = 'Marca la casilla: confirmo que estos datos son míos.'; out.style.color = '#9B2C2C'; return; }

    var boton = document.getElementById('confEnviar');
    boton.disabled = true; boton.textContent = 'Enviando…';
    payload.doble_optin = '1';
    payload.motivo = payload.comentario;
    try {
      var r = await fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      var j = await r.json().catch(function () { return {}; });
      if (!r.ok || !j.ok) throw new Error(j.error || 'No se pudo enviar.');
      var nombre = String(payload.nombre || '').split(' ')[0];
      if (j.doble_optin === false) {
        paso2.innerHTML = '<h2>Recibido, ' + esc(nombre) + '.</h2><p>Hemos recibido tu solicitud, pero no hemos podido enviarte el correo de confirmación ahora mismo. Escríbenos al <a href="https://wa.me/34623934095">WhatsApp 623 93 40 95</a> o a <a href="mailto:hola@10aldia.com">hola@10aldia.com</a> y lo confirmamos contigo a mano.</p>';
      } else {
        paso2.innerHTML = '<h2>Ahora mira tu correo, ' + esc(nombre) + '.</h2><p>Te hemos enviado un enlace de confirmación a <b>' + esc(payload.email) + '</b>. Ábrelo y pulsa «Confirmar». <strong>Hasta entonces no pasamos tu caso a ninguna clínica.</strong></p><p>Si no lo ves, mira en spam. El enlace caduca en 48 horas. Cada correo lleva un enlace de baja.</p><p class="estado">Doble opt-in: 1) confirmas en pantalla · 2) confirmas en tu correo.</p>';
      }
    } catch (err) {
      out.textContent = (err.message || 'Error') + ' Escríbenos a hola@10aldia.com.';
      out.style.color = '#9B2C2C';
      boton.disabled = false; boton.textContent = 'Confirmo y solicito la valoración';
    }
  });
})();