/* Simulador de la nómina de cualquier docente */
(function () {
  'use strict';
  var D = window.DATOS, C = window.Calculo, UI = window.UI;
  if (!UI) return;
  var $ = UI.$, $$ = UI.$$, el = UI.el, eur = UI.eur, pct = UI.pct, fmt = UI.fmt, r2 = UI.r2, NB = UI.NB;
  var MIA = UI.MIA, MES = MIA.mes;

  // =============================================================
  // El simulador
  // =============================================================
  (function () {
    var form = $('#sim-form'); if (!form) return;
    var selCuerpo = $('#sim-cuerpo'), selCargo = $('#sim-cargo'), anios = $('#sim-anios'), aniosOut = $('#sim-anios-out');
    var ayuda = $('#sim-anios-ayuda'), sexenios = $('#sim-sexenios'), tutoria = $('#sim-tutoria');
    var alumnos = $('#sim-alumnos'), alumnosOut = $('#sim-alumnos-out'), alumnosCampo = $('#sim-alumnos-campo');
    var salida = $('#sim-resultado');
    D.cuerpos.forEach(function (c) { var o = el('option', null, c.nombre); o.value = c.id; selCuerpo.appendChild(o); });
    var CARGOS = {
      instituto: [['ninguno', 'Ninguno'], ['dep0', 'Jefatura de departamento de 1 o 2 miembros'], ['dep1', 'Jefatura de departamento de 3 a 6 miembros'], ['dep2', 'Jefatura de departamento de 7 a 10 miembros'], ['dep3', 'Jefatura de departamento de más de 10 miembros'], ['adjunta', 'Jefatura de estudios adjunta'], ['equipo', 'Jefatura de estudios, secretaría o vicedirección'], ['direccion', 'Dirección del instituto']],
      colegio: [['ninguno', 'Ninguno'], ['equipo', 'Jefatura de estudios o secretaría del colegio'], ['direccion', 'Dirección del colegio']],
      inspeccion: [['ninguno', 'Ninguno'], ['inspector', 'Inspector de Educación'], ['inspectorJefe', 'Inspector jefe de distrito']]
    };
    function cuerpoActual() { return C.cuerpo(D, selCuerpo.value); }
    function rellenarCargos(valor) {
      var cu = cuerpoActual(), lista = CARGOS[cu.tipoCentro];
      selCargo.textContent = '';
      lista.forEach(function (c) { var o = el('option', null, c[1]); o.value = c[0]; selCargo.appendChild(o); });
      var valido = lista.some(function (c) { return c[0] === valor; });
      selCargo.value = valido ? valor : (cu.tipoCentro === 'inspeccion' ? 'inspector' : 'ninguno');
      tutoria.disabled = cu.tutoria === 0;
      if (tutoria.disabled) tutoria.checked = false;
    }
    function situacion() { return form.querySelector('input[name="sim-situacion"]:checked').value; }
    function opciones() {
      return { cuerpo: selCuerpo.value, anios: +anios.value, sexenios: sexenios.checked, tutoria: tutoria.checked && !tutoria.disabled, cargo: selCargo.value, alumnos: +alumnos.value, interino: situacion() === 'interino' };
    }
    function cifraSim(dl, nombre, valor) {
      var d = el('div', 'sim-cifra');
      d.appendChild(el('dt', null, nombre)); d.appendChild(el('dd', 'num', valor));
      dl.appendChild(d);
    }
    function pintar() {
      var o = opciones(), cu = cuerpoActual();
      var nt = C.numTrienios(o.anios), ns = o.sexenios ? C.numSexenios(o.anios, D) : 0;
      aniosOut.textContent = o.anios + (o.anios === 1 ? ' año' : ' años');
      anios.setAttribute('aria-valuetext', aniosOut.textContent);
      ayuda.textContent = nt + (nt === 1 ? ' trienio' : ' trienios') + (o.sexenios ? ' y ' + ns + (ns === 1 ? ' sexenio' : ' sexenios') : '') + '.' + (o.interino && (nt || ns) ? ' El personal interino tiene que pedirlos.' : '');
      alumnosCampo.hidden = !(o.cargo === 'direccion' || o.cargo === 'equipo');
      alumnosOut.textContent = fmt(o.alumnos);
      var cfg = C.configDocente(D, o), R = C.nomina(cfg, D);
      salida.textContent = '';
      var dl = el('dl', 'sim-cifras');
      cifraSim(dl, 'Nómina de un mes normal', eur(R.mes.bruto, 2));
      cifraSim(dl, 'Cada paga extra', eur(R.pagaExtra, 2));
      cifraSim(dl, 'Bruto al año', eur(R.bruto, 2));
      if (o.interino) {
        cifraSim(dl, 'Neto al año, hecha la declaración', eur(R.netoAnual, 2));
        cifraSim(dl, 'Neto de un mes normal', eur(R.mes.neto, 2));
        cifraSim(dl, 'Coste para la Administración al año', eur(R.coste, 2));
      }
      salida.appendChild(dl);
      var difMes = R.mes.bruto - MES.bruto;
      var frase = Math.abs(difMes) < 0.005 ? 'Es mi caso: la misma nómina que la mía.' : 'Son ' + eur(Math.abs(difMes), 2) + ' brutos al mes ' + (difMes > 0 ? 'más' : 'menos') + ' que mi nómina de un mes normal.';
      salida.appendChild(el('p', 'nota', frase + (o.interino ? ' Retención del caso tipo: ' + pct(R.retencion.tipo, 2) + '. IRPF del año en Madrid: ' + eur(R.irpf, 2) + '.' : ' Las cotizaciones y el IRPF de un funcionario de carrera dependen de si está en Clases Pasivas y MUFACE o en el Régimen General, así que aquí solo calculo el bruto.')));
      var filas = [['Sueldo', cfg.sueldo], ['Trienios (' + nt + ')', r2(nt * cfg.trienio)], ['Complemento de destino', cfg.destino], ['Complemento específico', cfg.especifico], ['Sexenios (' + ns + ')', cfg.sexenios], ['Cargo', cfg.cargo], ['Tutoría', cfg.tutoria]].filter(function (f) { return f[1] > 0 || f[0] === 'Sueldo'; });
      var t = el('table'); t.appendChild(el('caption', 'vh', 'Desglose de una nómina ordinaria'));
      var tb = el('tbody');
      filas.forEach(function (f) { var tr = el('tr'); tr.appendChild(UI.cabFila(f[0])); tr.appendChild(el('td', 'num', eur(f[1], 2))); tb.appendChild(tr); });
      var tot = el('tr', 'total'); tot.appendChild(UI.cabFila('Nómina de un mes normal')); tot.appendChild(el('td', 'num', eur(R.mes.bruto, 2))); tb.appendChild(tot);
      t.appendChild(tb);
      var det = el('details', 'mas'); det.appendChild(el('summary', null, 'Ver el desglose del mes'));
      var caja = el('div', 'tabla'); caja.appendChild(t); det.appendChild(caja);
      salida.appendChild(det);
      dibujarCarrera(cu, o.anios);
    }
    function aplicar(o) {
      selCuerpo.value = o.cuerpo; rellenarCargos(o.cargo);
      form.querySelector('input[name="sim-situacion"][value="' + (o.interino ? 'interino' : 'carrera') + '"]').checked = true;
      anios.value = String(o.anios); sexenios.checked = o.sexenios;
      if (!tutoria.disabled) tutoria.checked = o.tutoria;
      alumnos.value = String(o.alumnos);
      pintar();
    }
    var MIO = { cuerpo: 'secundaria', interino: true, anios: 0, sexenios: true, tutoria: true, cargo: 'ninguno', alumnos: 1000 };
    // Enlace directo: ?sim=cuerpo.situacion.años.sexenios.tutoría.cargo.alumnos
    var q = new URLSearchParams(location.search).get('sim'), inicial = MIO;
    if (q) {
      var p = q.split('.');
      if (p.length === 7 && D.cuerpos.some(function (c) { return c.id === p[0]; })) {
        inicial = { cuerpo: p[0], interino: p[1] !== 'c', anios: Math.min(42, Math.max(0, parseInt(p[2], 10) || 0)), sexenios: p[3] === '1', tutoria: p[4] === '1', cargo: p[5], alumnos: Math.min(2400, Math.max(100, parseInt(p[6], 10) || 1000)) };
      }
    }
    selCuerpo.addEventListener('change', function () { rellenarCargos(selCargo.value); pintar(); });
    [selCargo, anios, sexenios, tutoria, alumnos].forEach(function (n) { n.addEventListener('input', pintar); n.addEventListener('change', pintar); });
    $$('input[name="sim-situacion"]', form).forEach(function (r) { r.addEventListener('change', pintar); });
    $('#sim-mio').addEventListener('click', function () { aplicar(MIO); });
    $('#sim-enlace').addEventListener('click', function () {
      var o = opciones();
      var cod = [o.cuerpo, o.interino ? 'i' : 'c', o.anios, o.sexenios ? 1 : 0, o.tutoria ? 1 : 0, o.cargo, o.alumnos].join('.');
      UI.copiar(UI.urlBase() + '?sim=' + cod + '#calculadora', this, 'Enlace copiado');
    });

    // La carrera
    var figC = $('#fig-carrera'), contC = $('#carrera-grafico'), cuerpoGrafico = null, aniosGrafico = 0;
    function serie(cu, conSexenios) {
      var p = [];
      for (var a = 0; a <= 42; a++) p.push([a, C.nomina(C.configDocente(D, { cuerpo: cu.id, anios: a, sexenios: conSexenios, tutoria: false, cargo: 'ninguno' }), D).fijo]);
      return p;
    }
    var refrescarTablaC = UI.vistaTabla(figC, function () {
      var con = serie(cuerpoGrafico, true), sin = serie(cuerpoGrafico, false), filas = [];
      for (var a = 0; a <= 42; a += 3) filas.push({ destacada: a === aniosGrafico, celdas: [a + ' años', eur(con[a][1], 2), eur(sin[a][1], 2)] });
      return UI.tabla(['Años de servicio', 'Con trienios y sexenios', 'Solo con trienios'], filas);
    });
    function dibujarCarrera(cu, marca) {
      cuerpoGrafico = cu; aniosGrafico = marca;
      var series = [
        { nombre: 'Con trienios y sexenios', clase: 's1', puntos: serie(cu, true), escalon: true },
        { nombre: 'Solo con trienios', clase: 'g1', puntos: serie(cu, false), escalon: true }
      ];
      var v0 = series[0].puntos[0][1], v36 = series[0].puntos[36][1];
      $('#carrera-titulo').textContent = 'Cómo crece el sueldo con los años: ' + cu.nombre.toLowerCase();
      $('#carrera-sub').textContent = 'De ' + eur(v0, 2) + ' al mes sin antigüedad a ' + eur(v36, 2) + ' con 36 años de servicio, trienios y cinco sexenios: un ' + fmt((v36 / v0 - 1) * 100) + NB + '% más.';
      var xs = []; for (var i = 0; i <= 42; i++) xs.push(i);
      var maxV = Math.max.apply(null, series[0].puntos.map(function (p) { return p[1]; }));
      UI.lineas(contC, series, {
        xMin: 0, xMax: 42, yMin: 0, yMax: Math.ceil(maxV / 1000) * 1000, yPaso: 1000, xMarcas: [0, 6, 12, 18, 24, 30, 36, 42],
        formatoX: function (x) { return String(x); }, formatoY: function (v) { return fmt(v) + NB + '€'; },
        etiquetaFinal: function (s, v) { return eur(v); },
        marcas: series.map(function (s) { return { x: marca, y: s.puntos[marca][1], clase: s.clase }; }),
        sigue: xs,
        tip: function (x, valor) { return [x + (x === 1 ? ' año de servicio' : ' años de servicio'), series.map(function (s, i) { return s.nombre + ': ' + eur(valor(i), 2); })]; },
        aria: 'Nómina ordinaria según los años de servicio: ' + series.map(function (s) { return s.nombre + ', de ' + eur(s.puntos[0][1]) + ' a ' + eur(s.puntos[42][1]); }).join('; ')
      });
      refrescarTablaC();
    }
    UI.alRedimensionar(function () { if (cuerpoGrafico) dibujarCarrera(cuerpoGrafico, aniosGrafico); });
    rellenarCargos(inicial.cargo);
    aplicar(inicial);
  })();

  // =============================================================
  // Complementos
  // =============================================================
  (function () {
    var tb = $('#tabla-cuerpos tbody');
    if (tb) D.cuerpos.forEach(function (c) {
      var tr = el('tr', c.mio ? 'destacada' : null), td = UI.cabFila(c.nombre);
      if (c.mio) td.appendChild(el('small', 'etq', 'el mío'));
      td.appendChild(el('small', 'det', c.detalle));
      tr.appendChild(td);
      [c.sueldo, c.destino, c.especifico, r2(c.sueldo + c.destino + c.especifico)].forEach(function (v) { tr.appendChild(el('td', 'num', eur(v, 2))); });
      tb.appendChild(tr);
    });
    var ts = $('#tabla-sexenios tbody'), ac = 0;
    if (ts) ['Primero', 'Segundo', 'Tercero', 'Cuarto', 'Quinto'].forEach(function (n, i) {
      ac = r2(ac + D.sexenios[i]);
      var tr = el('tr'); tr.appendChild(UI.cabFila(n)); tr.appendChild(el('td', 'num', eur(D.sexenios[i], 2))); tr.appendChild(el('td', 'num', eur(ac, 2)));
      ts.appendChild(tr);
    });
    var tc = $('#tabla-carrera tbody');
    if (tc) D.carrera.profesores.forEach(function (v, i) {
      var tr = el('tr'); tr.appendChild(UI.cabFila(String(i + 1)));
      [v, v / 12, D.carrera.maestros[i], D.carrera.maestros[i] / 12].forEach(function (x) { tr.appendChild(el('td', 'num', eur(x))); });
      tc.appendChild(tr);
    });

    var rango = $('#alumnos'), out = $('#alumnos-out'), cuerpo = $('#tabla-direccion tbody');
    if (!rango) return;
    var K = D.cargos, nota = $('#direccion-nota'), anuncio = $('#direccion-anuncio');
    var alTope = Math.ceil((K.tope - K.direccionFijo) / K.porAlumno - 1e-9);
    function cargos(n) { var dir = Math.min(r2(K.direccionFijo + K.porAlumno * n), K.tope); return { dir: dir, equipo: r2(dir * K.equipoInstituto) }; }
    function fila(nombre, v, etiqueta) {
      var tr = el('tr'), td = UI.cabFila(nombre);
      if (etiqueta) td.appendChild(el('small', 'etq', etiqueta));
      tr.appendChild(td);
      tr.appendChild(el('td', 'num', eur(v, 2)));
      tr.appendChild(el('td', 'num', eur(r2(MIA.fijo + v), 2)));
      return tr;
    }
    function pintar() {
      var n = parseInt(rango.value, 10), c = cargos(n);
      out.textContent = fmt(n) + NB + 'alumnos';
      rango.setAttribute('aria-valuetext', fmt(n) + ' alumnos');
      cuerpo.textContent = '';
      cuerpo.appendChild(fila('Dirección', c.dir, c.dir >= K.tope ? 'en el tope' : ''));
      cuerpo.appendChild(fila('Jefatura de estudios, secretaría y vicedirección', c.equipo));
      cuerpo.appendChild(fila('Jefatura de estudios adjunta', K.adjunta, 'fijo'));
    }
    function anunciar() {
      var n = parseInt(rango.value, 10), c = cargos(n);
      anuncio.textContent = 'Con ' + fmt(n) + ' alumnos, la dirección cobra ' + eur(c.dir, 2) + ' al mes de complemento, y la jefatura de estudios, la secretaría y la vicedirección, ' + eur(c.equipo, 2) + '.';
    }
    nota.textContent = 'La última columna suma el complemento al sueldo de un profesor de Secundaria sin antigüedad, ' + eur(MIA.fijo, 2) + ' al mes. La orden pone un tope de ' + eur(K.tope, 2) + ' al mes, y la dirección lo alcanza a partir de ' + fmt(alTope) + ' alumnos.';
    rango.addEventListener('input', pintar);
    rango.addEventListener('change', anunciar);
    pintar();
  })();
})();
