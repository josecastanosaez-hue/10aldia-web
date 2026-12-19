/* Panel de piloto de ejemplo, calculadora de coste por silla y CSV. */
(function () {
  var PRECIO = { dental: 30, estetica: 45, "cirugia-estetica": 150, inmobiliarias: 90 };
  var NOMBRE = { dental: "Dental", estetica: "Estética", "cirugia-estetica": "Cirugía estética", inmobiliarias: "Inmobiliarias" };

  // Datos INVENTADOS para enseñar el formato. No son clientes reales.
  var DATOS = {
    dental: [
      ["D-001","lun 09/12","anuncio",true,"10:00",true,1,0],["D-002","lun 09/12","whatsapp",true,"12:00",false,0,0],
      ["D-003","mar 10/12","google",true,"16:30",true,0.75,0],["D-004","mar 10/12","orgánico",true,"17:15",true,1,0],
      ["D-005","mié 11/12","anuncio",true,"09:30",false,0,0],["D-006","mié 11/12","whatsapp",true,"11:00",true,0.5,0],
      ["D-007","jue 12/12","google",true,"10:30",true,1,0],["D-008","jue 12/12","orgánico",false,"—","—",0,0],
      ["D-009","vie 13/12","anuncio",true,"09:00",true,0.75,0],["D-010","vie 13/12","whatsapp",true,"13:00",true,0.5,0]
    ],
    estetica: [
      ["E-001","lun 09/12","anuncio",true,"10:00",true,0.75,0],["E-002","lun 09/12","google",true,"12:00",true,0.75,0],
      ["E-003","mar 10/12","whatsapp",true,"17:00",false,0,0],["E-004","mar 10/12","anuncio",true,"17:00",true,1,0],
      ["E-005","mié 11/12","google",true,"12:30",false,0,0],["E-006","mié 11/12","orgánico",true,"16:00",true,0.75,0],
      ["E-007","jue 12/12","whatsapp",true,"09:00",true,1,0],["E-008","jue 12/12","anuncio",false,"—","—",0,0],
      ["E-009","vie 13/12","google",true,"11:00",true,1,0],["E-010","vie 13/12","orgánico",true,"13:00",false,0,0]
    ],
    "cirugia-estetica": [
      ["C-001","lun 09/12","google",true,"10:00",true,1,0],["C-002","mar 10/12","whatsapp",true,"16:00",false,0,0],
      ["C-003","mar 10/12","orgánico",true,"11:00",true,1,0],["C-004","mié 11/12","anuncio",true,"12:00",false,0,0],
      ["C-005","jue 12/12","google",true,"10:00",true,1.5,0],["C-006","jue 12/12","whatsapp",true,"17:00",false,0,0],
      ["C-007","vie 13/12","orgánico",false,"—","—",0,0],["C-008","vie 13/12","google",true,"15:00",true,1,0]
    ],
    inmobiliarias: [
      ["I-001","lun 09/12","valoración",true,"10:00",true,0,1],["I-002","lun 09/12","anuncio",true,"12:00",false,0,0],
      ["I-003","mar 10/12","valoración",true,"17:00",true,0,0],["I-004","mar 10/12","anuncio",true,"11:00",false,0,0],
      ["I-005","mié 11/12","valoración",true,"12:00",true,0,1],["I-006","mié 11/12","anuncio",false,"—","—",0,0],
      ["I-007","jue 12/12","valoración",true,"10:30",true,0,0],["I-008","jue 12/12","anuncio",true,"16:00",false,0,0]
    ]
  };
  var filas = {};
  Object.keys(DATOS).forEach(function (s) {
    filas[s] = DATOS[s].map(function (r) {
      return { caso: r[0], fecha: r[1], origen: r[2], confirmo: r[3], hora: r[4], llego: r[5], horas: r[6], encargo: r[7] };
    });
  });

  var sel = document.getElementById("sectorPanel");
  if (!sel) return;
  function fmt(n, d) { return Number(n).toLocaleString("es-ES", { minimumFractionDigits: d == null ? 0 : d, maximumFractionDigits: d == null ? 0 : d }); }
  function si(v) { return v === true ? "Sí" : (v === false ? "No" : "—"); }

  function pintar() {
    var s = sel.value, f = filas[s], p = PRECIO[s];
    var send = f.filter(function (r) { return r.llego === true; });
    var conf = f.filter(function (r) { return r.confirmo === true; });
    var noShow = f.filter(function (r) { return r.confirmo === true && r.llego === false; });
    var horas = send.reduce(function (a, r) { return a + (r.horas || 0); }, 0);
    var enc = send.reduce(function (a, r) { return a + (r.encargo || 0); }, 0);
    var coste = send.length * p;
    var porSilla = horas ? coste / horas : 0;
    var porEncargo = enc ? coste / enc : 0;

    document.getElementById("avisoPanel").textContent = "EJEMPLO · " + NOMBRE[s] + " · datos inventados para enseñar el panel. No son clientes reales.";
    var k = document.getElementById("kpis");
    k.innerHTML = '<div class="kpi"><b>' + send.length + '</b><span>sentadas de ' + f.length + ' citas</span></div>' +
      '<div class="kpi"><b>' + (conf.length ? Math.round(noShow.length / conf.length * 100) : 0) + ' %</b><span>no-show (' + noShow.length + ' de ' + conf.length + ' confirmadas)</span></div>' +
      '<div class="kpi"><b>' + fmt(coste) + ' €</b><span>coste total del período</span></div>' +
      '<div class="kpi"><b>' + fmt(s === "inmobiliarias" ? porEncargo : porSilla, 2) + ' €</b><span>' + (s === "inmobiliarias" ? "por encargo firmado (" + enc + " encargos)" : "por hora de silla ocupada (" + fmt(horas, 2) + " h)") + '</span></div>';

    var cab = document.querySelectorAll("#panel table thead th");
    if (cab[6]) cab[6].style.display = s === "inmobiliarias" ? "none" : "";
    document.querySelector("#panel table thead th:nth-child(8)").style.display = s === "inmobiliarias" ? "" : "none";

    document.getElementById("tablaPanel").innerHTML = f.map(function (r) {
      var c = r.llego === true ? fmt(p) + " €" : "—";
      return "<tr><td>" + r.caso + "</td><td>" + r.fecha + "</td><td>" + r.origen + "</td><td>" + si(r.confirmo) + "</td><td>" + r.hora + "</td><td>" + si(r.llego) + "</td><td class=\"num\">" + (s === "inmobiliarias" ? "—" : fmt(r.horas, 2)) + "</td><td class=\"num\">" + (s === "inmobiliarias" ? (r.encargo ? "Sí" : "No") : "—") + "</td><td class=\"num\">" + c + "</td></tr>";
    }).join("");
  }
  sel.addEventListener("change", pintar);
  pintar();

  var csv = document.getElementById("bajarCsv");
  if (csv) csv.addEventListener("click", function () {
    var s = sel.value, p = PRECIO[s];
    var cab = ["caso","fecha","origen","confirmo","hora_aceptada","llego","horas_silla","encargo_30d","coste"];
    var lines = [cab.join(",")];
    filas[s].forEach(function (r) {
      lines.push([r.caso, r.fecha, r.origen, r.confirmo ? "si" : "no", r.hora, r.llego === true ? "si" : (r.llego === false ? "no" : ""), r.horas, r.encargo ? 1 : 0, r.llego === true ? p : 0].join(","));
    });
    var blob = new Blob(["\ufeff" + lines.join("\n") + "\n"], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "panel-piloto-" + s + "-ejemplo.csv";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
  });

  var ins = ["calcSentadas","calcPrecio","calcHoras","calcMargen"].map(function (id) { return document.getElementById(id); });
  if (ins[0]) {
    var ver = document.createElement("p"); ver.id = "calcVer"; ver.className = "nota"; ver.style.fontWeight = "600"; ver.style.marginTop = ".7rem";
    document.getElementById("calcKpis").insertAdjacentElement("afterend", ver);
    function calc() {
      var n = Number(ins[0].value) || 0, p = Number(ins[1].value) || 0, h = Number(ins[2].value) || 0, m = Number(ins[3].value) || 0;
      var total = n * p, porSilla = h ? total / h : 0, ingreso = h * m, margen = ingreso - total;
      document.getElementById("calcKpis").innerHTML =
        '<div class="kpi"><b>' + fmt(total) + ' €</b><span>coste total de las sentadas</span></div>' +
        '<div class="kpi"><b>' + fmt(porSilla, 1) + ' €</b><span>por hora de silla ocupada</span></div>' +
        '<div class="kpi"><b>' + fmt(ingreso) + ' €</b><span>ingreso de esas horas (a ' + fmt(m) + ' €/h)</span></div>' +
        '<div class="kpi"><b>' + (margen >= 0 ? "+ " : "− ") + fmt(Math.abs(margen)) + ' €</b><span>lo que queda tras pagar 10 al Día</span></div>';
      if (margen > 0) ver.textContent = "Cabe: el coste por silla (" + fmt(porSilla, 1) + " €/h) es menor que tu ingreso medio por hora de sillón (" + fmt(m) + " €/h).";
      else if (m === 0 && h === 0) ver.textContent = "Pon tus horas de sillón y tu ingreso medio por hora para comparar.";
      else ver.textContent = "No cabe a esos números: revisa tu margen por hora de sillón y las horas que ocupan las sentadas.";
    }
    ins.forEach(function (i) { i.addEventListener("input", calc); });
    calc();
  }
})();
