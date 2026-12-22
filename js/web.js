/*
  Mi nómina de profesor, euro a euro: la página
  Pone las cifras en los textos, dibuja los gráficos y mueve los recibos.
  Sin dependencias. Necesita datos.js y calculo.js.
*/
(function () {
  'use strict';
  var D = window.DATOS, C = window.Calculo;
  if (!D || !C) return;
  var fmt = C.fmt, eur = C.eur, pct = C.pct, signo = C.signo, r2 = C.r2, NB = C.NB;
  var N = C.nomina(C.configMia(D), D), M = N.mes, X = C.cifras(D);
  var quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Utilidades ----------
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || document).querySelectorAll(s)); }
  function el(t, cls, txt) {
    var e = document.createElement(t);
    if (cls) e.className = cls;
    if (txt !== undefined && txt !== null) e.textContent = txt;
    return e;
  }
  // Dibuja en todos los huecos con ese nombre
  function dibuja(nombre, fn) { $$('[data-g="' + nombre + '"]').forEach(function (n) { n.textContent = ''; fn(n); }); }
  function tabla(nombre, cabeceras, filas) {
    $$('[data-t="' + nombre + '"]').forEach(function (caja) {
      var t = el('table'), h = el('tr'), th = el('thead'), tb = el('tbody');
      cabeceras.forEach(function (c, i) { var x = el('th', i ? 'num' : null, c); x.scope = 'col'; h.appendChild(x); });
      th.appendChild(h); t.appendChild(th);
      filas.forEach(function (f) {
        var tr = el('tr', f.yo ? 'yo' : null);
        (f.c || f).forEach(function (c, i) { var x = el(i ? 'td' : 'th', i ? 'num' : null, c); if (!i) x.scope = 'row'; tr.appendChild(x); });
        tb.appendChild(tr);
      });
      t.appendChild(tb); caja.textContent = ''; caja.appendChild(t);
    });
  }
  function copiar(texto, boton, hecho) {
    var antes = boton.dataset.antes || boton.textContent; boton.dataset.antes = antes;
    function ok() { boton.textContent = hecho; setTimeout(function () { boton.textContent = antes; }, 2200); }
    if (navigator.clipboard) navigator.clipboard.writeText(texto).then(ok, function () { window.prompt('Copia este texto:', texto); });
    else window.prompt('Copia este texto:', texto);
  }
  function segmento(caja, fn) {
    if (!caja) return;
    caja.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      $$('button', caja).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      fn(b.dataset.op);
    });
  }

  // ---------- Etiqueta flotante ----------
  var tip = el('div'); tip.id = 'tip'; tip.hidden = true; document.body.appendChild(tip);
  function coloca(ev) {
    var a = tip.offsetWidth, x = Math.min(Math.max(8, ev.clientX - a / 2), document.documentElement.clientWidth - a - 8);
    var arriba = ev.clientY - tip.offsetHeight - 14;
    tip.style.left = x + window.scrollX + 'px';
    tip.style.top = (arriba > 4 ? arriba : ev.clientY + 20) + window.scrollY + 'px';
  }
  function muestra(ev, titulo, lineas) {
    tip.textContent = ''; tip.appendChild(el('b', null, titulo));
    lineas.forEach(function (l) { tip.appendChild(el('div', null, l)); });
    tip.hidden = false; coloca(ev);
  }
  function oculta() { tip.hidden = true; }
  function conTip(nodo, titulo, lineas) {
    nodo.addEventListener('pointerenter', function (ev) { muestra(ev, titulo, lineas); });
    nodo.addEventListener('pointermove', coloca);
    nodo.addEventListener('pointerleave', function (ev) { if (ev.pointerType !== 'touch') oculta(); });
    nodo.dataset.tip = '';
  }
  document.addEventListener('pointerdown', function (ev) { if (!ev.target.closest('[data-tip], .lineas')) oculta(); });
  window.addEventListener('scroll', oculta, { passive: true });

  // ---------- Cifras de los textos ----------
  $$('[data-c]').forEach(function (e) { var v = X[e.dataset.c]; if (v !== undefined && e.textContent !== v) e.textContent = v; });
  $$('[data-precio]').forEach(function (e) {
    var p = X[e.dataset.precio].split(',');
    e.textContent = p[0]; if (p[1]) e.appendChild(el('sup', null, ',' + p[1]));
  });

  // =============================================================
  // El recibo y su código de barras
  // =============================================================
  var NOMBRES = { n: 'Neto', e: 'IVA y otros, al gastar', i: 'IRPF', t: 'Cotización del trabajador', a: 'Cotización del empleador' };
  function codigo(cont, partes, suave) {
    var clases = [];
    partes.forEach(function (p) { for (var i = 0; i < p[1]; i++) clases.push(p[0]); });
    while (cont.children.length < clases.length) cont.appendChild(el('i'));
    while (cont.children.length > clases.length) cont.removeChild(cont.lastChild);
    [].forEach.call(cont.children, function (b, i) {
      function pon() { b.className = clases[i]; b.dataset.k = clases[i]; }
      if (b.dataset.k === clases[i]) return;
      if (suave && !quieto) setTimeout(pon, i * 5); else pon();
    });
  }
  // Al señalar una línea se iluminan sus barras, y al revés
  function enlaza(raiz) {
    var actual = null;
    function foco(k) {
      actual = k; raiz.classList.toggle('con-foco', !!k);
      $$('[data-k]', raiz).forEach(function (n) { n.classList.toggle('foco', n.dataset.k === k); });
    }
    function clave(ev) { var n = ev.target.closest && ev.target.closest('[data-k]'); return n && raiz.contains(n) ? n.dataset.k : null; }
    raiz.addEventListener('pointerover', function (ev) { if (ev.pointerType !== 'touch') foco(clave(ev)); });
    raiz.addEventListener('pointerleave', function (ev) { if (ev.pointerType !== 'touch') foco(null); });
    raiz.addEventListener('click', function (ev) { if (ev.pointerType === 'touch') { var k = clave(ev); foco(k === actual ? null : k); } });
  }
  // Devuelve una función que pinta los valores { n, e, i, t, a } en euros
  function recibo(raiz) {
    var barras = $('.codigo', raiz), partido = $('.partido', raiz), deCien = !!$('.claves', raiz);
    enlaza(raiz);
    function pon(k, texto) { $$('[data-v="' + k + '"]', raiz).forEach(function (n) { n.textContent = texto; }); }
    return function (v, suave) {
      var claves = ['n', 'e', 'i', 't', 'a'].filter(function (k) { return v[k]; });
      var total = C.suma(claves.map(function (k) { return v[k]; })), R = C.reparto100(claves.map(function (k) { return v[k]; })), dec = v.e ? 0 : 2;
      codigo(barras, claves.map(function (k, j) { return [k, R[j]]; }), suave);
      claves.forEach(function (k, j) { pon(k, deCien ? R[j] + NB + '€' : fmt(v[k], dec)); });
      $$('[data-k="e"]:not(i)', raiz).forEach(function (n) { n.hidden = !v.e; });
      pon('total', eur(total, dec)); pon('mio', R[0] + NB + '€'); pon('resto', (100 - R[0]) + NB + '€');
      if (partido) { partido.style.setProperty('--izq', R[0] + 'fr'); partido.style.setProperty('--der', (100 - R[0]) + 'fr'); }
      barras.setAttribute('aria-label', 'De cada 100 euros: ' + claves.map(function (k, j) { return NOMBRES[k] + ', ' + R[j]; }).join('; '));
      return R;
    };
  }
  function conIva(v, sumar) {
    if (!sumar) return v;
    var e = (v.n + v.i + v.t + v.a) * (D.indirectos.iva + D.indirectos.especiales) / 100;
    return { n: v.n - e, e: e, i: v.i, t: v.t, a: v.a };
  }
  var ANIO = { n: N.netoAnual, i: N.irpf, t: N.ssTrab, a: N.ssEmp }, MES = { n: M.neto, i: M.irpf, t: M.ss, a: M.ssAdmin };

  // Portada
  (function () {
    var raiz = $('#recibo-mio'); if (!raiz) return;
    var pinta = recibo(raiz), periodo = 'a', iva = $('[data-iva]', raiz);
    function ya(suave) {
      pinta(conIva(periodo === 'a' ? ANIO : MES, iva.checked), suave);
      $('[data-r="periodo"]', raiz).textContent = periodo === 'a' ? 'año 2026' : 'un mes de 2026';
      $('[data-r="mio"]', raiz).textContent = iva.checked ? 'Me queda' : 'A mi cuenta';
      $('[data-r="iva"]', raiz).textContent = iva.checked ? 'IVA incluido, es una estimación' : 'IVA no incluido';
    }
    segmento($('.segmento', raiz), function (v) { periodo = v; ya(true); });
    iva.addEventListener('change', function () { ya(true); });
    ya(false);
  })();

  // Impuestos: el código de barras ancho
  (function () {
    var raiz = $('#reparto'); if (!raiz) return;
    var pinta = recibo(raiz), iva = $('[data-iva]', raiz);
    function ya(suave) {
      var R = pinta(conIva(ANIO, iva.checked), suave);
      $('[data-r="n"]', raiz).textContent = (iva.checked ? 'Unos ' + eur(Math.round((ANIO.n - N.coste * 0.059) / 10) * 10) : eur(ANIO.n)) + ' al año.';
      $('[data-r="frase"]', raiz).textContent = iva.checked
        ? 'Después del IVA me quedan unos ' + R[0] + '. Impuestos y cotizaciones, unos ' + (100 - R[0]) + '.'
        : 'Para mí, ' + R[0] + '. Para impuestos y cotizaciones, ' + (100 - R[0]) + '.';
    }
    iva.addEventListener('change', function () { ya(true); });
    ya(false);
  })();

  // =============================================================
  // Gráficos
  // =============================================================
  // filas: { n, det, v, txt, extra, yo, clase, tip: [título, líneas] }
  function barras(cont, filas, o) {
    o = o || {};
    var max = o.max || Math.max.apply(null, filas.map(function (f) { return f.v; }));
    filas.forEach(function (f) {
      var r = el('div', 'barra' + (f.yo ? ' yo' : '') + (f.clase ? ' ' + f.clase : ''));
      var n = el('span', 'n-b', f.n); if (f.det) n.appendChild(el('small', null, f.det));
      var p = el('span', 'pista'), i = el('i'), b = el('b', null, f.txt);
      i.style.width = 'calc((100% - ' + (o.hueco || '6rem') + ') * ' + Math.max(0, f.v / max).toFixed(4) + ')';
      if (f.extra) b.appendChild(el('small', null, f.extra));
      p.appendChild(i); p.appendChild(b); r.appendChild(n); r.appendChild(p);
      if (f.tip) conTip(r, f.tip[0], f.tip[1]);
      cont.appendChild(r);
    });
  }

  // Más que, menos que
  var mio25 = C.nomina(C.subir(C.configMia(D), (1 / (1 + D.subidaDesde2025 / 100) - 1) * 100), D).bruto / 12;
  var S = D.salarios2025, NETOS = C.netoComunidades(D);
  var madrid = NETOS.filter(function (f) { return f.nombre === 'Madrid'; })[0], otras = NETOS.filter(function (f) { return f !== madrid; });
  var P = D.poder;
  var BALANZA = [
    { n: 'Salario mediano de España', det: 'La mitad gana menos que eso', v: mio25 / S.mediana, a: 'trabajadores' },
    { n: 'Salario medio de España', v: mio25 / S.media, a: 'trabajadores' },
    { n: 'Salario medio de Madrid', v: mio25 / S.madrid, a: 'trabajadores' },
    { n: 'Personas con estudios superiores', v: mio25 / S.superiores, a: 'trabajadores' },
    { n: 'Profesionales científicos e intelectuales', det: 'El grupo en el que está la docencia', v: mio25 / S.profesionales, a: 'trabajadores' },
    { n: 'Profesorado de otras comunidades', det: 'Con diez años de servicio', v: madrid.bruto / C.media(otras.map(function (f) { return f.bruto; })), a: 'comunidades' },
    { n: 'Mi mismo puesto en 2010', det: 'En poder de compra', v: (12 * N.fijo + 2 * N.pagaExtra) / P.anual2010 / (P.ipcHoy / P.hitos[0].ipc), a: 'poder' }
  ].map(function (f) { f.v = (f.v - 1) * 100; return f; }).sort(function (a, b) { return b.v - a.v; });
  dibuja('balanza', function (cont) {
    var min = -18, max = 80, cero = -min / (max - min) * 100, aqui = /comparaciones/.test(document.body.dataset.pagina);
    cont.style.setProperty('--cero', cero + '%');
    var cab = el('div', 'balanza-cab'), eje = el('span'); cab.setAttribute('aria-hidden', 'true');
    eje.appendChild(el('b', null, 'Menos')); eje.appendChild(el('b', null, 'Cobro más que'));
    cab.appendChild(el('span')); cab.appendChild(eje); cont.appendChild(cab);
    BALANZA.forEach(function (f) {
      var menos = f.v < 0, r = el('a', 'peso' + (menos ? ' menos' : '')), n = el('span', 'n-b');
      r.href = (aqui ? '' : 'comparaciones.html') + '#' + f.a; n.appendChild(el('span', null, f.n));
      if (f.det) n.appendChild(el('small', null, f.det));
      var z = el('span', 'brazo'), i = el('i'), b = el('b', null, signo(f.v) + NB + '%'), ancho = Math.abs(f.v) / (max - min) * 100;
      i.style.left = (menos ? cero - ancho : cero) + '%'; i.style.width = ancho + '%';
      b.style.left = 'calc(' + (menos ? cero : cero + ancho) + '% + .6rem)';
      z.appendChild(i); z.appendChild(b); r.appendChild(n); r.appendChild(z); cont.appendChild(r);
    });
  });

  // La semana de 37 horas y media
  function hm(min) { var h = Math.floor(min / 60), m = min % 60; return h + NB + 'h' + (m ? ' ' + (m < 10 ? '0' : '') + m + NB + 'min' : ''); }
  dibuja('regla', function (cont) {
    var partes = [['Clases', 1045], ['Guardias, tutoría y otras tareas', 605], ['Claustros y evaluaciones', 150], ['Preparar y corregir', 450]];
    var r = el('div', 'regla'), dl = el('dl', 'regla-claves'); r.setAttribute('aria-hidden', 'true');
    partes.forEach(function (p, i) {
      var b = el('i', 'r' + (i + 1)); b.style.flex = p[1] + ' 1 0'; r.appendChild(b);
      var d = el('div', 'r' + (i + 1)); d.appendChild(el('dt', null, p[0])); d.appendChild(el('dd', null, hm(p[1]))); dl.appendChild(d);
    });
    cont.appendChild(r); cont.appendChild(dl);
  });

  // Mi horario
  dibuja('semana', function (cont) {
    var H = D.horario, t = el('table', 'semana'), cg = el('colgroup');
    for (var c = 0; c < 6; c++) cg.appendChild(el('col'));
    t.appendChild(el('caption', 'vh', 'Mi horario semanal del curso ' + H.curso)); t.appendChild(cg);
    var th = el('thead'), tr = el('tr'), v = el('td'); tr.appendChild(v);
    H.dias.forEach(function (d) { var x = el('th', null, window.innerWidth < 560 ? d.slice(0, 3) : d); x.scope = 'col'; x.abbr = d; tr.appendChild(x); });
    th.appendChild(tr); t.appendChild(th);
    var tb = el('tbody');
    H.tramos.forEach(function (tramo, i) {
      var f = el('tr', tramo.recreo ? 'recreo' : null), h = el('th', null, tramo.inicio); h.scope = 'row'; f.appendChild(h);
      if (tramo.recreo) { var re = el('td', null, 'Recreo'); re.colSpan = 5; f.appendChild(re); tb.appendChild(f); return; }
      H.semana.forEach(function (dia) {
        var a = H.actividades[dia[i]], td = el('td', a ? (a.tipo === 'clase' ? 'clase' : 'otra') : null, a ? a.corto : '');
        if (a) { if (a.grupo) td.appendChild(el('small', null, a.grupo)); conTip(td, a.nombre, [a.grupo ? 'Clase con ' + a.grupo : 'En el centro, sin clase', tramo.inicio + ' a ' + tramo.fin]); }
        f.appendChild(td);
      });
      tb.appendChild(f);
    });
    t.appendChild(tb); cont.appendChild(t);
  });

  // Una raya por clase
  dibuja('lectivas', function (cont) {
    var L = D.lectivas;
    [['Privada sin concierto', 'Referencia del convenio, en horas', L.privada], ['Concertada', 'Máximo del convenio, en horas', L.concertada],
      ['Pública de Madrid hasta 2025', null, L.antes], ['Mi horario, 2026-2027', null, L.mias, true],
      ['Acordado', 'Desde 2027, los tutores; desde 2028, el resto', L.acordadas], ['Lo que pide la huelga', null, L.huelga]].forEach(function (f) {
      var r = el('div', 'unidad' + (f[3] ? ' yo' : '')), n = el('span', 'n-b', f[0]), y = el('span', 'rayas'); y.setAttribute('aria-hidden', 'true');
      if (f[1]) n.appendChild(el('small', null, f[1]));
      for (var i = 0; i < f[2]; i++) y.appendChild(el('i'));
      r.appendChild(n); r.appendChild(el('b', null, String(f[2]))); r.appendChild(y); cont.appendChild(r);
    });
  });

  // España, la OCDE y la UE en la misma escala
  function escala(cont, filas, min, max, formato) {
    filas.forEach(function (f) {
      var r = el('div', 'escala-f'), z = el('div', 'raya'); r.appendChild(el('span', null, f.nombre));
      function punto(v, cls, arriba) {
        var x = (v - min) / (max - min) * 100, i = el('i', cls), b = el('b', cls, formato(v)); i.style.left = b.style.left = x + '%';
        if (arriba) b.style.top = '-.55rem';
        z.appendChild(i); z.appendChild(b);
      }
      punto(f.ocde, 'o'); if (f.ue) punto(f.ue, 'u'); punto(f.espana, 'es', true);
      r.appendChild(z); r.setAttribute('role', 'img');
      r.setAttribute('aria-label', f.nombre + ': España, ' + formato(f.espana) + '; OCDE, ' + formato(f.ocde) + (f.ue ? '; UE, ' + formato(f.ue) : ''));
      cont.appendChild(r);
    });
  }
  dibuja('ocdeHoras', function (c) { escala(c, D.ocdeHoras, 580, 860, function (v) { return fmt(v); }); });
  dibuja('ocdeSueldos', function (c) { escala(c, D.ocdeSueldos.map(function (f) { return { nombre: f.nombre, espana: f.espana, ocde: f.ocde }; }), 45000, 100000, function (v) { return fmt(v) + NB + '$'; }); });
  dibuja('piaac', function (c) { barras(c, [{ n: 'Docentes', v: D.piaac.docentes, txt: fmt(D.piaac.docentes) + NB + 'h', yo: true }, { n: 'Otros titulados', v: D.piaac.titulados, txt: fmt(D.piaac.titulados, 1) + NB + 'h' }], { hueco: '4.6rem' }); });

  // Comparaciones
  var K = {}; Object.keys(D.costeLaboral).forEach(function (k) { K[k] = C.media(D.costeLaboral[k]); });
  var TRABAJADORES = {
    sueldo: [['Mi sueldo', mio25, true], ['Salario mediano de España', S.mediana], ['Salario medio de España', S.media], ['Salario medio de Madrid', S.madrid], ['Con estudios superiores', S.superiores], ['Administración Pública', S.administracion], ['Profesionales científicos e intelectuales', S.profesionales]],
    coste: [['Mi puesto', N.coste / 12, true], ['Media de España', K.media], ['Educación', K.educacion], ['Administración Pública', K.administracion], ['Actividades profesionales y técnicas', K.profesionales]]
  };
  function trabajadores(vista) {
    dibuja('trabajadores', function (c) {
      barras(c, TRABAJADORES[vista].slice().sort(function (a, b) { return a[1] - b[1]; }).map(function (f) { return { n: f[0], v: f[1], txt: eur(f[1]), yo: f[2] }; }), { hueco: '5.2rem' });
    });
    $$('#trabajadores [data-ver]').forEach(function (n) { n.hidden = n.dataset.ver !== vista; });
  }
  trabajadores('sueldo'); segmento($('[data-seg="trabajadores"]'), trabajadores);

  function comunidades(vista) {
    dibuja('comunidades', function (c) {
      var filas = vista === 'neto'
        ? NETOS.map(function (f) { return { n: f.nombre, v: f.neto, dif: f.neto - madrid.neto, tip: [f.nombre, ['Bruto al año: ' + eur(f.bruto), 'Cotizaciones: ' + eur(f.ss), 'IRPF: ' + eur(f.irpf), 'Neto: ' + eur(f.neto)]] }; })
        : D.comunidades.map(function (f) { return { n: f[0], v: f[1], dif: f[1] - madrid.mes }; });
      filas.sort(function (a, b) { return b.v - a.v; });
      barras(c, filas.map(function (f) { return { n: f.n, v: f.v, txt: eur(f.v), yo: f.n === 'Madrid', extra: f.n === 'Madrid' ? null : signo(f.dif), tip: f.tip }; }), { hueco: '9rem' });
    });
  }
  comunidades('neto'); segmento($('[data-seg="comunidades"]'), comunidades);
  tabla('comunidades', ['Comunidad', '10 años, al mes', '15 años', 'Máximo', 'Neto al año, 10 años'], D.comunidades.slice().sort(function (a, b) { return b[1] - a[1]; }).map(function (f) {
    var x = NETOS.filter(function (y) { return y.nombre === f[0]; })[0];
    return { yo: f[0] === 'Madrid', c: [f[0], eur(f[1], 2), eur(f[2], 2), eur(f[3], 2), x ? eur(x.neto) : 'Sin calcular'] };
  }));
  dibuja('redesSueldo', function (c) { barras(c, [{ n: 'Pública', v: N.fijo, txt: eur(N.fijo), yo: true }, { n: 'Concertada', v: D.redes.concertada.mes, txt: eur(D.redes.concertada.mes) }, { n: 'Privada', v: D.redes.privada.mes, txt: eur(D.redes.privada.mes) }], { hueco: '5.2rem' }); });
  dibuja('redesClases', function (c) { barras(c, [{ n: 'Pública', v: 19, txt: '19', yo: true }, { n: 'Concertada', v: 25, txt: 'hasta 25' }, { n: 'Privada', v: 27, txt: '27' }], { hueco: '5.2rem' }); });
  var HITOS = P.hitos.map(function (h) { return { n: h.nombre, det: h.nota, mes: h.mes, v: h.mes * P.ipcHoy / h.ipc, ipc: h.ipc }; });
  dibuja('poder', function (c) { barras(c, HITOS.concat([{ n: 'Ahora', v: N.fijo, yo: true }]).map(function (h) { return { n: h.n, det: h.det, v: h.v, txt: eur(h.v), yo: h.yo }; }), { hueco: '5.2rem' }); });
  tabla('poder', ['Momento', 'Sueldo de entonces', 'Precios desde entonces', 'En euros de hoy'], HITOS.map(function (h) { return [h.n, eur(h.mes, 2), '+' + pct((P.ipcHoy / h.ipc - 1) * 100, 1), eur(h.v)]; }).concat([{ yo: true, c: ['Ahora', eur(N.fijo, 2), '', eur(N.fijo)] }]));

  // IRPF por comunidad
  dibuja('irpf', function (c) {
    var filas = D.irpf.ccaa.map(function (f) { return { n: f.nombre, v: C.irpfDe(N.bruto, f.nombre, D) }; });
    filas.push({ n: 'País Vasco', v: C.irpfDe(N.bruto, 'País Vasco', D), foral: true });
    filas.sort(function (a, b) { return a.v - b.v; });
    barras(c, filas.map(function (f) {
      return { n: f.n + (f.foral ? ' (foral)' : ''), v: f.v, txt: eur(f.v), yo: f.n === 'Madrid', extra: f.n === 'Madrid' ? null : signo(f.v - N.irpf) };
    }), { hueco: '8rem' });
  });

  // La huelga en mi nómina
  var E = C.escenarios(D);
  dibuja('escenarios', function (c) { barras(c, E.map(function (e, i) { return { n: e.n, det: e.quien, v: e.neto, txt: '+' + eur(e.neto), clase: i === 0 ? 'tenue' : 'fuerte' }; }), { hueco: '6rem' }); });
  tabla('escenarios', ['Propuesta', 'Bruto al año', 'Neto al año', 'Coste para la Administración'], E.map(function (e) { return [e.n, '+' + eur(e.bruto), '+' + eur(e.neto), '+' + eur(e.coste)]; }));
  tabla('carrera', ['Grado', 'Años de servicio', 'Profesores', 'Maestros'], D.carrera.profesores.map(function (v, i) { return [String(i + 1), String((i + 1) * 6), eur(v), eur(D.carrera.maestros[i])]; }));

  // =============================================================
  // Mi nómina
  // =============================================================
  dibuja('dias', function (c) { for (var i = 0; i < D.extraDiciembre.periodo; i++) c.appendChild(el('i', i >= D.extraDiciembre.periodo - D.extraDiciembre.dias ? 'si' : null)); });
  dibuja('cuatro', function (c) {
    var max = Math.max.apply(null, D.misNominas.map(function (m) { return m.fijo + m.tutoria + m.extra; }));
    c.style.setProperty('--n', D.misNominas.length);
    D.misNominas.forEach(function (m) {
      var col = el('div', 'columna'), pil = el('div', 'pilar'), tot = m.fijo + m.tutoria + m.extra;
      col.appendChild(el('b', null, eur(tot)));
      [['Sueldo fijo', m.fijo, 'r1'], ['Tutoría', m.tutoria, 'r2'], ['Paga extra', m.extra, 'r3']].forEach(function (p) {
        if (!p[1]) return;
        var i = el('i', p[2]); i.style.height = (p[1] / max * 15).toFixed(2) + 'rem'; pil.appendChild(i);
      });
      col.appendChild(pil); col.appendChild(el('span', null, m.mes));
      conTip(col, m.mes + ', ' + eur(tot, 2), [['Sueldo fijo', m.fijo], ['Tutoría', m.tutoria], ['Paga extra', m.extra]].filter(function (p) { return p[1]; }).map(function (p) { return p[0] + ': ' + eur(p[1], 2); }));
      c.appendChild(col);
    });
  });
  dibuja('subidas', function (c) {
    var c05 = C.subir(C.configMia(D), D.subidas.adicional2026), m05 = C.nomina(c05, D).mes.bruto, m27 = C.nomina(C.subir(c05, D.subidas.ano2027), D).mes.bruto;
    barras(c, [{ n: 'Hoy', v: M.bruto, txt: eur(M.bruto), clase: 'tenue' }, { n: 'Con el 0,5' + NB + '% de 2026', v: m05, txt: eur(m05), clase: 'tenue' }, { n: 'Con el 4,5' + NB + '% de 2027', v: m27, txt: eur(m27), yo: true }], { hueco: '5.2rem' });
  });
  function nomina(periodo) {
    var n = D.nomina, cot = D.cotizacion, a = periodo === 'a';
    function l(nombre, mes, anio, texto) { return { n: nombre, v: a ? anio : mes, t: texto }; }
    var trab = cot.trabajador.map(function (t, i) { return l(t.nombre, M.ssConcepto[i], N.trabConcepto[i], t.texto); });
    var emp = cot.empresa.map(function (t, i) { return l(t.nombre, M.ssAdminConcepto[i], N.empConcepto[i], t.texto); });
    var grupos = [
      ['Lo que gano', [
        l('Sueldo base', n.sueldo, 12 * n.sueldo + 2 * n.sueldoExtra, 'Lo fija el Estado y es igual en toda España para el grupo A1, el de los puestos que exigen un título universitario.'),
        l('Complemento de destino', n.destino, 14 * n.destino, 'También es estatal. Depende del nivel del puesto; el mío es el 24.'),
        l('Complemento específico', n.especifico, 14 * n.especifico, 'Lo fija la Comunidad de Madrid y es igual para todo el profesorado de Secundaria y FP. Es lo que más cambia de una comunidad a otra.'),
        l('Tutoría', n.tutoria, N.tutoriaAnual, 'Un complemento por ser tutor de un grupo. Se cobra de septiembre a junio, y esos dos meses, doble.')
      ], 'Sueldo bruto', a ? N.bruto : M.bruto],
      ['Lo que me descuentan', trab.concat([l('IRPF', M.irpf, N.irpf, (a ? 'Lo que paga en el año, una vez hecha la declaración, una persona soltera y sin hijos.' : 'La retención de cada mes para una persona soltera y sin hijos que trabaja el año entero.') + ' En mis nóminas de 2026 me retienen menos, porque empecé en septiembre; la diferencia se ajusta en la declaración.')]), 'Llega a mi cuenta', a ? N.netoAnual : M.neto],
      ['Lo que paga aparte la Administración', emp, 'Coste de mi puesto', a ? N.coste : M.coste]
    ];
    dibuja('nomina', function (cont) {
      grupos.forEach(function (g, i) {
        var s = el('section', 'nomina-g'); s.appendChild(el('h2', null, g[0]));
        g[1].forEach(function (f) {
          var d = el('details', i === 1 ? (f.n === 'IRPF' ? 'i' : 't') : i === 2 ? 'a' : null), r = el('summary'); d.setAttribute('name', 'linea');
          r.appendChild(el('span', null, f.n)); r.appendChild(el('span', null, (i === 1 ? '−' : i === 2 ? '+' : '') + fmt(f.v, 2)));
          d.appendChild(r); d.appendChild(el('p', null, f.t)); s.appendChild(d);
        });
        var z = el('p', 'suma'); z.appendChild(el('span', null, g[2])); z.appendChild(el('b', null, eur(g[3], 2))); s.appendChild(z);
        cont.appendChild(s);
      });
    });
  }
  if ($('#nomina')) { nomina('m'); segmento($('#nomina .segmento'), nomina); }

  // =============================================================
  // Gráfico de líneas
  // =============================================================
  function lineas(cont, series, o) {
    var NS = 'http://www.w3.org/2000/svg';
    function s(t, at, txt) { var e = document.createElementNS(NS, t); for (var k in at) e.setAttribute(k, at[k]); if (txt) e.textContent = txt; return e; }
    var W = Math.max(300, Math.round(cont.clientWidth || 640)), H = Math.round(Math.max(250, Math.min(400, W * .5)));
    var m = { t: 22, r: o.derecha || 74, b: 30, l: o.izquierda || 44 }, w = W - m.l - m.r, h = H - m.t - m.b;
    function px(x) { return m.l + (x - o.x[0]) / (o.x[1] - o.x[0]) * w; }
    function py(y) { return m.t + h - (y - o.y[0]) / (o.y[1] - o.y[0]) * h; }
    function en(p, x, esc) {
      for (var j = 1; j < p.length; j++) if (x < p[j][0]) return esc ? p[j - 1][1] : p[j - 1][1] + (x - p[j - 1][0]) / (p[j][0] - p[j - 1][0]) * (p[j][1] - p[j - 1][1]);
      return p[p.length - 1][1];
    }
    cont.textContent = '';
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': o.aria }), rej = s('g', { 'class': 'rejilla' }), eje = s('g', { 'class': 'eje' });
    for (var v = o.y[0]; v <= o.y[1]; v += o.paso) { rej.appendChild(s('line', { x1: m.l, x2: m.l + w, y1: py(v), y2: py(v) })); eje.appendChild(s('text', { x: m.l - 8, y: py(v) + 5, 'text-anchor': 'end' }, o.fy(v))); }
    o.marcasX.forEach(function (x) { eje.appendChild(s('text', { x: px(x), y: m.t + h + 21, 'text-anchor': 'middle' }, o.fx(x))); });
    svg.appendChild(rej); svg.appendChild(eje);
    var cruz = s('line', { 'class': 'cruz', y1: m.t, y2: m.t + h, visibility: 'hidden' }); svg.appendChild(cruz);
    series.forEach(function (x) {
      var p = x.p, d = 'M' + px(p[0][0]) + ' ' + py(p[0][1]);
      for (var i = 1; i < p.length; i++) d += x.escalon ? 'H' + px(p[i][0]) + 'V' + py(p[i][1]) : 'L' + px(p[i][0]) + ' ' + py(p[i][1]);
      svg.appendChild(s('path', { 'class': x.clase, d: d }));
      if (!x.escalon) p.forEach(function (q) { svg.appendChild(s('circle', { 'class': x.clase, r: 5, cx: px(q[0]), cy: py(q[1]) })); });
      var u = p[p.length - 1]; svg.appendChild(s('text', { 'class': 'rotulo', x: px(u[0]) + 10, y: py(u[1]) + 5 }, x.rotulo));
    });
    if (o.marca) {
      svg.appendChild(s('circle', { 'class': o.marca.clase, r: 7.5, cx: px(o.marca.x), cy: py(o.marca.y) }));
      if (o.marca.texto) svg.appendChild(s('text', { 'class': 'rotulo', x: px(o.marca.x), y: py(o.marca.y) - 15, 'text-anchor': 'middle' }, o.marca.texto));
    }
    var moviles = series.map(function (x) { var c = s('circle', { 'class': x.clase, r: 5.5, visibility: 'hidden' }); svg.appendChild(c); return c; });
    var capa = s('rect', { x: m.l, y: m.t, width: w, height: h, fill: 'transparent' }); svg.appendChild(capa);
    function mueve(ev) {
      var r = svg.getBoundingClientRect(), xv = o.x[0] + ((ev.clientX - r.left) * W / r.width - m.l) / w * (o.x[1] - o.x[0]), c = o.sigue[0];
      o.sigue.forEach(function (x) { if (Math.abs(x - xv) < Math.abs(c - xv)) c = x; });
      cruz.setAttribute('x1', px(c)); cruz.setAttribute('x2', px(c)); cruz.setAttribute('visibility', 'visible');
      var vals = series.map(function (x, i) { var y = en(x.p, c, x.escalon); moviles[i].setAttribute('cx', px(c)); moviles[i].setAttribute('cy', py(y)); moviles[i].setAttribute('visibility', 'visible'); return y; });
      muestra(ev, o.tip(c), series.map(function (x, i) { return x.nombre + ': ' + o.ft(vals[i]); }));
      // La etiqueta va en la parte baja del gráfico, que está vacía, para no tapar las líneas
      var x0 = r.left + px(c) * r.width / W, a = tip.offsetWidth, lado = x0 + 14 + a > document.documentElement.clientWidth - 8 ? x0 - 14 - a : x0 + 14;
      tip.style.left = Math.max(8, lado) + window.scrollX + 'px'; tip.style.top = r.top + (m.t + h * .56) * r.height / H + window.scrollY + 'px';
    }
    capa.addEventListener('pointermove', mueve); capa.addEventListener('pointerdown', mueve);
    capa.addEventListener('pointerleave', function () { cruz.setAttribute('visibility', 'hidden'); oculta(); moviles.forEach(function (c) { c.setAttribute('visibility', 'hidden'); }); });
    cont.appendChild(svg);
  }
  function alCambiarAncho(fn) {
    var a = window.innerWidth, t;
    window.addEventListener('resize', function () { if (Math.abs(window.innerWidth - a) < 8) return; a = window.innerWidth; clearTimeout(t); t = setTimeout(fn, 150); });
  }

  // IRPF y cotizaciones según el sueldo, España y la OCDE
  (function () {
    if (!$('[data-g="cuna"]')) return;
    var Q = D.cuna, nivel = N.bruto / Q.salarioMedioEspana * 100, mia = (1 - N.netoAnual / N.coste) * 100, xs = [];
    for (var x = 67; x < 167; x += 5) xs.push(x); xs.push(100, 167);
    function ya() {
      dibuja('cuna', function (c) {
        lineas(c, [{ nombre: 'España', rotulo: 'España', clase: 'l1', p: Q.espana }, { nombre: 'OCDE', rotulo: 'OCDE', clase: 'l2', p: Q.ocde }], {
          x: [60, 172], y: [0, 50], paso: 10, marcasX: [67, 100, 167], fx: function (v) { return v === 100 ? (c.clientWidth < 420 ? 'Medio' : 'Salario medio') : v + NB + '%'; }, fy: function (v) { return v ? v + NB + '€' : '0'; }, ft: function (v) { return fmt(v, 1) + NB + '€'; },
          marca: { x: nivel, y: mia, clase: 'l3', texto: 'Mi puesto, ' + fmt(mia) + NB + '€' }, sigue: xs, tip: function (v) { return 'Con el ' + fmt(v) + NB + '% del salario medio'; }, derecha: 70,
          aria: 'IRPF y cotizaciones de cada 100 euros de coste laboral. España: 37,9, 41,4 y 46,2 con el 67, el 100 y el 167 % del salario medio. OCDE: 31,3, 35,1 y 39,4. Mi puesto: 43 con el 124 %.'
        });
      });
    }
    ya(); alCambiarAncho(ya);
    tabla('cuna', ['Sueldo, en % del salario medio', 'España', 'Media de la OCDE'], Q.espana.map(function (f, i) { return [f[0] + NB + '%', fmt(f[1], 1) + NB + '%', fmt(Q.ocde[i][1], 1) + NB + '%']; }));
  })();

  // =============================================================
  // El recibo de cualquier sueldo
  // =============================================================
  (function () {
    var raiz = $('#recibo-tuyo'); if (!raiz) return;
    var pinta = recibo(raiz), num = $('#sueldo'), barra = $('#sueldo-barra'), sel = $('#ccaa') || el('select'); sel.textContent = '';
    D.irpf.ccaa.map(function (c) { return c.nombre; }).concat(['País Vasco']).sort(function (a, b) { return a.localeCompare(b, 'es'); }).forEach(function (n) { var o = el('option', null, n); o.value = n; sel.appendChild(o); });
    sel.value = 'Madrid';
    var q = new URLSearchParams(location.search), min = +num.min, max = +num.max;
    function limita(v) { return Math.min(max, Math.max(min, Math.round(v))); }
    if (+q.get('sueldo')) num.value = limita(+q.get('sueldo'));
    if (q.get('comunidad') && $$('option', sel).some(function (o) { return o.value === q.get('comunidad'); })) sel.value = q.get('comunidad');
    function ya() {
      var b = limita(+num.value || min), v = C.reciboDe(b, sel.value, D);
      barra.value = b; pinta({ n: v.neto, i: v.irpf, t: v.ss, a: v.ssEmp });
      if (!$('[data-r="titulo"]', raiz)) return;   // la versión corta de la portada
      $('[data-r="titulo"]', raiz).textContent = 'Sueldo de ' + eur(b);
      $('[data-r="lugar"]', raiz).textContent = sel.value + ', año 2026';
    }
    num.addEventListener('input', function () { if (+num.value >= min && +num.value <= max) ya(); });
    num.addEventListener('change', function () { num.value = limita(+num.value || min); ya(); });
    barra.addEventListener('input', function () { num.value = barra.value; ya(); });
    sel.addEventListener('change', ya);
    if ($('#copiar-recibo')) $('#copiar-recibo').addEventListener('click', function () { copiar(location.origin + location.pathname + '?sueldo=' + limita(+num.value) + '&comunidad=' + encodeURIComponent(sel.value) + '#tu-recibo', this, 'Enlace copiado'); });
    ya();
    if (q.has('sueldo') && !location.hash && $('#tu-recibo')) $('#tu-recibo').scrollIntoView();
  })();

  // =============================================================
  // La nómina de cualquier docente
  // =============================================================
  (function () {
    var raiz = $('#recibo-sim'); if (!raiz) return;
    var pinta = recibo(raiz), cuerpo = $('#s-cuerpo'), cargo = $('#s-cargo'), anios = $('#s-anios'), alumnos = $('#s-alumnos'), tutoria = $('#s-tutoria'), sexenios = $('#s-sexenios');
    var CARGOS = {
      instituto: [['ninguno', 'Ninguno'], ['dep0', 'Jefatura de departamento, 1 o 2 miembros'], ['dep1', 'Jefatura de departamento, 3 a 6'], ['dep2', 'Jefatura de departamento, 7 a 10'], ['dep3', 'Jefatura de departamento, más de 10'], ['adjunta', 'Jefatura de estudios adjunta'], ['equipo', 'Jefatura de estudios, secretaría o vicedirección'], ['direccion', 'Dirección']],
      colegio: [['ninguno', 'Ninguno'], ['equipo', 'Jefatura de estudios o secretaría'], ['direccion', 'Dirección']],
      inspeccion: [['inspector', 'Inspector de Educación'], ['inspectorJefe', 'Inspector jefe de distrito']]
    };
    cuerpo.textContent = '';
    D.cuerpos.forEach(function (c) { var o = el('option', null, c.nombre); o.value = c.id; cuerpo.appendChild(o); });
    cuerpo.value = 'secundaria';
    function cargos(valor) {
      var cu = C.cuerpo(D, cuerpo.value); cargo.textContent = '';
      CARGOS[cu.tipoCentro].forEach(function (c) { var o = el('option', null, c[1]); o.value = c[0]; cargo.appendChild(o); });
      if (valor && CARGOS[cu.tipoCentro].some(function (c) { return c[0] === valor; })) cargo.value = valor;
      tutoria.disabled = !cu.tutoria; if (!cu.tutoria) tutoria.checked = false;
    }
    function opciones() { return { cuerpo: cuerpo.value, anios: +anios.value, sexenios: sexenios.checked, tutoria: tutoria.checked, cargo: cargo.value, alumnos: +alumnos.value }; }
    function serie(id, con) { var p = []; for (var a = 0; a <= 40; a++) p.push([a, C.nomina(C.configDocente(D, { cuerpo: id, anios: a, sexenios: con, tutoria: false, cargo: 'ninguno' }), D).fijo]); return p; }
    function carrera(o) {
      var con = serie(o.cuerpo, true), sin = serie(o.cuerpo, false), xs = con.map(function (p) { return p[0]; }), estrecho = window.innerWidth < 560;
      dibuja('carrera', function (c) {
        lineas(c, [{ nombre: 'Solo con trienios', rotulo: 'Sin sexenios', clase: 'l2', p: sin, escalon: true }, { nombre: 'Con trienios y sexenios', rotulo: 'Con sexenios', clase: 'l1', p: con, escalon: true }], {
          x: [0, 40], y: [0, 5000], paso: 1000, marcasX: estrecho ? [0, 12, 24, 36] : [0, 6, 12, 18, 24, 30, 36], fx: function (v) { return v ? String(v) : '0 años'; }, fy: function (v) { return fmt(v) + (v ? NB + '€' : ''); }, ft: function (v) { return eur(v, 2); },
          marca: { x: o.anios, y: con[o.anios][1], clase: 'l3' }, sigue: xs, tip: function (v) { return v + (v === 1 ? ' año de servicio' : ' años de servicio'); }, izquierda: 62, derecha: 104,
          aria: 'Bruto de un mes normal según los años de servicio: de ' + eur(con[0][1]) + ' al empezar a ' + eur(con[36][1]) + ' con 36 años, con trienios y sexenios'
        });
      });
      $('#carrera-dicho').textContent = 'De ' + eur(con[0][1]) + ' al mes al empezar a ' + eur(con[36][1]) + ' con 36 años de servicio, un ' + pct((con[36][1] / con[0][1] - 1) * 100) + ' más. Cada tres años, un trienio; cada seis, con formación, un sexenio, hasta cinco.';
    }
    function ya() {
      var o = opciones(), cu = C.cuerpo(D, o.cuerpo), R = C.nomina(C.configDocente(D, o), D), nt = C.numTrienios(o.anios), ns = o.sexenios ? C.numSexenios(o.anios, D) : 0;
      pinta({ n: R.netoAnual, i: R.irpf, t: R.ssTrab, a: R.ssEmp });
      $('#s-anios-v').textContent = o.anios; $('#s-alumnos-v').textContent = fmt(o.alumnos);
      $('#s-ayuda').textContent = nt + (nt === 1 ? ' trienio' : ' trienios') + (o.sexenios ? ' y ' + ns + (ns === 1 ? ' sexenio' : ' sexenios') : '');
      $('#s-alumnos-campo').hidden = o.cargo !== 'direccion' && o.cargo !== 'equipo';
      $('[data-r="titulo"]', raiz).textContent = cu.nombre;
      $('[data-r="lugar"]', raiz).textContent = (o.anios ? o.anios + (o.anios === 1 ? ' año' : ' años') + ' de servicio' : 'Sin antigüedad') + ', año 2026';
      $('[data-v="mes"]', raiz).textContent = eur(R.mes.bruto, 2); $('[data-v="bruto"]', raiz).textContent = eur(R.bruto, 2); $('[data-v="netomes"]', raiz).textContent = eur(R.mes.neto, 2);
      carrera(o);
    }
    // Enlace: ?sim=cuerpo.situación.años.sexenios.tutoría.cargo.alumnos
    var p = (new URLSearchParams(location.search).get('sim') || '').split('.');
    if (p.length === 7 && D.cuerpos.some(function (c) { return c.id === p[0]; })) {
      cuerpo.value = p[0]; anios.value = Math.min(40, +p[2] || 0); sexenios.checked = p[3] === '1'; cargos(p[5]); if (!tutoria.disabled) tutoria.checked = p[4] === '1'; alumnos.value = p[6];
    } else cargos('ninguno');
    cuerpo.addEventListener('change', function () { cargos(cargo.value); ya(); });
    [cargo, anios, alumnos, tutoria, sexenios].forEach(function (n) { n.addEventListener('input', ya); });
    $('#s-copiar').addEventListener('click', function () {
      var o = opciones(); copiar(location.origin + location.pathname + '?sim=' + [o.cuerpo, 'i', o.anios, o.sexenios ? 1 : 0, o.tutoria ? 1 : 0, o.cargo, o.alumnos].join('.'), this, 'Enlace copiado');
    });
    ya(); alCambiarAncho(ya);
    tabla('cuerpos', ['Cuerpo', 'Sueldo', 'Destino', 'Específico', 'Total al mes'], D.cuerpos.map(function (c) { return { yo: c.mio, c: [c.nombre + ' (' + c.detalle.split(',').slice(0, 2).join(',') + ')', eur(c.sueldo, 2), eur(c.destino, 2), eur(c.especifico, 2), eur(c.sueldo + c.destino + c.especifico, 2)] }; }));
    var ac = 0; tabla('sexenios', ['Sexenio', 'Al mes', 'Acumulado'], D.sexenios.map(function (v, i) { ac += v; return [(i + 1) + '.º', eur(v, 2), eur(ac, 2)]; }));
  })();

  // Las tablas que no caben se desplazan también con el teclado
  if (window.ResizeObserver) {
    var mira = new ResizeObserver(function (es) {
      es.forEach(function (e) {
        var c = e.target, d = c.closest('details'), t = $('h2', c.closest('section') || document);
        if (c.scrollWidth > c.clientWidth + 1) { c.tabIndex = 0; c.setAttribute('role', 'region'); c.setAttribute('aria-label', 'Tabla. ' + t.textContent + ': ' + (d ? $('summary', d).textContent : 'datos')); }
        else { c.removeAttribute('tabindex'); c.removeAttribute('role'); c.removeAttribute('aria-label'); }
      });
    });
    $$('.tabla').forEach(function (c) { mira.observe(c); });
  }

  // =============================================================
  // Fuentes: descargar y citar
  // =============================================================
  var bajar = $('#descargar'), cita = $('#citar');
  if (bajar) bajar.addEventListener('click', function () {
    var a = el('a'), datos = { titulo: 'Mi nómina de profesor, euro a euro', licencia: 'CC BY 4.0', cifras: X, anio: ANIO, mes: MES, netoComunidades: NETOS, escenariosHuelga: E, parametros: D };
    a.href = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' })); a.download = 'mi-nomina-euro-a-euro.json';
    document.body.appendChild(a); a.click(); a.remove();
  });
  if (cita) cita.addEventListener('click', function () { copiar('«Mi nómina de profesor, euro a euro», joseluis-m, https://joseluis-m.github.io/nomina-docente-madrid/. Datos revisados el ' + D.revisadoTexto + '. Licencia CC BY 4.0.', this, 'Cita copiada'); });

  var comparte = $('#compartir');
  if (comparte) comparte.addEventListener('click', function () {
    var u = 'https://joseluis-m.github.io/nomina-docente-madrid/';
    if (navigator.share) navigator.share({ title: document.title, text: 'Mi sueldo lo pagas tú. Aquí tienes el recibo.', url: u }).catch(function () {});
    else copiar(u, this, 'Enlace copiado');
  });

  // Los enlaces de la primera versión, de una sola página, llevan a la nueva
  if (document.body.dataset.pagina === 'inicio') {
    var destino = { nomina: 'nomina.html', semana: 'jornada.html', contexto: 'comparaciones.html', sueldos: 'comparaciones.html#comunidades', irpf: 'impuestos.html#irpf', huelga: 'huelga.html', simulador: 'simulador.html', complementos: 'simulador.html#complementos', fuentes: 'fuentes.html', limites: 'fuentes.html#metodo' }[location.hash.slice(1)];
    var antes = new URLSearchParams(location.search);
    if (antes.has('sim')) location.replace('simulador.html' + location.search);
    else if (antes.has('sueldo')) location.replace('impuestos.html' + location.search + '#tu-recibo');
    else if (destino) location.replace(destino);
  }
})();
