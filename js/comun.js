/*
  Mi nómina de profesor, euro a euro: piezas comunes
  ---------------------------------------------------
  Formato de cifras, etiquetas flotantes, vistas de tabla y los gráficos que
  usan todas las páginas. Sin dependencias externas. Se carga después de
  datos.js y calculo.js, y antes del archivo de cada página.
*/
(function () {
  'use strict';
  var D = window.DATOS, C = window.Calculo;
  if (!D || !C) return;
  var UI = window.UI = {};

  // =============================================================
  // Formato
  // =============================================================
  var NB = UI.NB = '\u00a0';
  var r2 = UI.r2 = C.r2;
  var fmt = UI.fmt = function (n, dec) {
    var d = dec === undefined ? 0 : dec;
    var s = Math.abs(n).toFixed(d).split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    var cero = Math.abs(n) < 0.5 * Math.pow(10, -d);
    return (n < 0 && !cero ? '−' : '') + s.join(',');
  };
  var eur = UI.eur = function (n, dec) { return fmt(n, dec) + NB + '€'; };
  var pct = UI.pct = function (n, dec) { return fmt(n, dec === undefined ? 1 : dec) + NB + '%'; };
  UI.signo = function (n, dec) { return (n >= 0 ? '+' : '−') + fmt(Math.abs(n), dec); };
  UI.hm = function (min) {
    var h = Math.floor(min / 60), m = Math.round(min - h * 60);
    return (h ? h + NB + 'h' : '') + (h && m ? ' ' : '') + (m ? (h && m < 10 ? '0' : '') + m + NB + 'min' : '');
  };
  var el = UI.el = function (tag, cls, texto) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texto !== undefined && texto !== null) e.textContent = texto;
    return e;
  };
  var $ = UI.$ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = UI.$$ = function (sel, ctx) { return [].slice.call((ctx || document).querySelectorAll(sel)); };
  UI.sw = function (clase) { var i = el('i', 'sw ' + clase); i.setAttribute('aria-hidden', 'true'); return i; };
  UI.urlBase = function () { return location.origin + location.pathname; };
  UI.copiar = function (texto, boton, confirmacion) {
    function hecho() {
      if (!boton) return;
      var original = boton.dataset.original || boton.textContent;
      boton.dataset.original = original;
      boton.textContent = confirmacion || 'Copiado';
      setTimeout(function () { boton.textContent = original; }, 2200);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(hecho, function () { window.prompt('Copia este texto:', texto); });
    } else {
      window.prompt('Copia este texto:', texto);
    }
  };

  // Las cifras del texto llevan un valor escrito en el HTML, para quien no tenga
  // JavaScript. Aquí se cambian por las calculadas; la primera vez, si no
  // coinciden, se avisa en la consola para actualizar el HTML.
  UI.cifra = function (clave, valor) {
    $$('[data-cifra="' + clave + '"]').forEach(function (n) {
      if (n.textContent === valor) { n.dataset.revisada = '1'; return; }
      if (!n.dataset.revisada && window.console && n.textContent.trim()) console.info('Cifra del HTML distinta de la calculada:', clave, '«' + n.textContent + '» → «' + valor + '»');
      n.dataset.revisada = '1';
      n.textContent = valor;
    });
  };

  // =============================================================
  // Mi nómina, calculada una vez para todas las páginas
  // =============================================================
  UI.CFG = C.configMia(D);
  UI.MIA = C.nomina(UI.CFG, D);
  UI.reparto = function (periodo) {
    var M = UI.MIA, X = M.mes;
    return periodo === 'mes'
      ? { neto: X.neto, irpf: X.irpf, ss: X.ss, bruto: X.bruto, ssAdmin: X.ssAdmin, coste: X.coste }
      : { neto: M.netoAnual, irpf: M.irpf, ss: M.ssTrab, bruto: M.bruto, ssAdmin: M.ssEmp, coste: M.coste };
  };
  UI.cifra('comprobadoTexto', D.comprobadoTexto);
  UI.cifra('nominasTexto', D.nominasTexto);

  // =============================================================
  // Etiqueta flotante
  // =============================================================
  var tip = document.getElementById('tip');
  UI.mostrarTip = function (destino, titulo, lineas, ev) {
    if (!tip) return;
    tip.textContent = '';
    tip.appendChild(el('b', null, titulo));
    lineas.forEach(function (l) { if (l) tip.appendChild(el('div', null, l)); });
    tip.hidden = false;
    var r = destino.getBoundingClientRect();
    var conPuntero = ev && ev.clientX !== undefined;
    var x = conPuntero ? ev.clientX + 14 : r.left + Math.min(r.width / 2, 160);
    var y = conPuntero ? ev.clientY + 16 : r.bottom + 8;
    var w = tip.offsetWidth, h = tip.offsetHeight;
    if (x + w > window.innerWidth - 8) x = window.innerWidth - w - 8;
    if (y + h > window.innerHeight - 8) y = (conPuntero ? ev.clientY : r.top) - h - 10;
    tip.style.left = Math.max(8, x) + 'px';
    tip.style.top = Math.max(8, y) + 'px';
  };
  UI.ocultarTip = function () { if (tip) tip.hidden = true; };
  UI.conTip = function (nodo, datos) {
    function mostrar(ev) { var d = datos(); if (d) UI.mostrarTip(nodo, d[0], d[1], ev); }
    nodo.addEventListener('pointermove', mostrar);
    nodo.addEventListener('pointerdown', mostrar);
    nodo.addEventListener('pointerleave', function (ev) { if (ev.pointerType !== 'touch') UI.ocultarTip(); });
    nodo.addEventListener('focus', function () { var d = datos(); if (d) UI.mostrarTip(nodo, d[0], d[1]); });
    nodo.addEventListener('blur', UI.ocultarTip);
  };
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') UI.ocultarTip(); });
  document.addEventListener('pointerdown', function (ev) {
    if (!ev.target.closest('[data-tip], .fila, .euro, .horario td, .lineas, .segmento, .col-c, .paso, .punto-fila')) UI.ocultarTip();
  });
  window.addEventListener('scroll', UI.ocultarTip, { passive: true });

  // =============================================================
  // Gráfico o tabla
  // =============================================================
  UI.vistaTabla = function (figura, construir) {
    var boton = figura.querySelector('button.ver-tabla');
    var grafico = figura.querySelector('.grafico');
    var caja = figura.querySelector('.tabla-alt');
    if (!boton || !caja) return function () {};
    boton.addEventListener('click', function () {
      var ver = caja.hidden;
      if (ver) { caja.textContent = ''; caja.appendChild(construir()); }
      caja.hidden = !ver; if (grafico) grafico.hidden = ver;
      boton.setAttribute('aria-pressed', String(ver));
      boton.textContent = ver ? 'Ver el gráfico' : 'Ver los datos';
    });
    return function refrescar() { if (!caja.hidden) { caja.textContent = ''; caja.appendChild(construir()); } };
  };
  // Primera celda de una fila de datos: cabecera de fila, para que los lectores de pantalla la anuncien
  UI.cabFila = function (texto) { var th = el('th', null, texto); th.scope = 'row'; return th; };
  UI.tabla = function (cabeceras, filas, nota) {
    var frag = document.createDocumentFragment();
    var caja = el('div', 'tabla');
    var t = el('table'), thead = el('thead'), tr = el('tr');
    cabeceras.forEach(function (c, i) { var th = el('th', i ? 'num' : null, c); th.scope = 'col'; tr.appendChild(th); });
    thead.appendChild(tr); t.appendChild(thead);
    var tb = el('tbody');
    filas.forEach(function (f) {
      var r = el('tr', f.destacada ? 'destacada' : (f.total ? 'total' : null));
      f.celdas.forEach(function (c, i) { r.appendChild(i ? el('td', 'num', c) : UI.cabFila(c)); });
      tb.appendChild(r);
    });
    t.appendChild(tb); caja.appendChild(t);
    frag.appendChild(caja);
    if (nota) frag.appendChild(el('p', 'nota', nota));
    return frag;
  };

  // Selector de dos o más vistas: <div class="periodo" data-grupo="x"><button data-periodo="a">
  UI.selector = function (nombre, inicial, alCambiar) {
    var cont = $('.periodo[data-grupo="' + nombre + '"]');
    if (!cont) { alCambiar(inicial); return; }
    var estado = null;
    function fijar(p) {
      estado = p;
      $$('button', cont).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.periodo === p)); });
      alCambiar(p);
    }
    $$('button', cont).forEach(function (b) {
      b.addEventListener('click', function () { if (b.dataset.periodo !== estado) fijar(b.dataset.periodo); });
    });
    fijar(inicial);
  };

  // =============================================================
  // Barras horizontales
  // filas: [{ n, v, destacada, clase, extras, etiqueta }]
  // o: { formato, leer, unidad, maximo, referencia: { v, texto }, conDif }
  // =============================================================
  UI.barras = function (cont, filas, o) {
    o = o || {};
    var formato = o.formato || function (v) { return eur(v); };
    var leer = o.leer || formato;
    var max = o.maximo || Math.max.apply(null, filas.map(function (f) { return f.v; }).concat(o.referencia ? [o.referencia.v] : []));
    var existentes = {};
    $$('.fila', cont).forEach(function (n) { existentes[n.dataset.k] = n; });
    var vistos = {};
    filas.forEach(function (f) {
      var n = existentes[f.n];
      if (!n) {
        n = el('div', 'fila'); n.dataset.k = f.n; n.tabIndex = 0; n.setAttribute('role', 'img');
        n.appendChild(el('span', 'nombre'));
        var pista = el('span', 'pista'); pista.appendChild(el('span', 'barra')); n.appendChild(pista);
        n.appendChild(el('span', 'valor num'));
        UI.conTip(n, function () { return n._tip; });
      }
      vistos[f.n] = true;
      var nombre = n.querySelector('.nombre'); nombre.textContent = f.n;
      if (f.etiqueta) nombre.appendChild(el('small', 'etq', f.etiqueta));
      n.classList.toggle('destacada', !!f.destacada);
      var barra = n.querySelector('.barra');
      barra.className = 'barra ' + (f.clase || (f.destacada ? 's1' : 'g2'));
      barra.style.width = Math.max(0, f.v / max * 100).toFixed(2) + '%';
      var pista = n.querySelector('.pista'), ref = pista.querySelector('.ref');
      if (o.referencia) {
        if (!ref) { ref = el('span', 'ref'); ref.setAttribute('aria-hidden', 'true'); pista.appendChild(ref); }
        ref.style.left = (o.referencia.v / max * 100).toFixed(2) + '%';
      } else if (ref) ref.remove();
      var val = n.querySelector('.valor'); val.textContent = formato(f.v);
      if (o.conDif && f.dif !== undefined) val.appendChild(el('span', 'dif', f.destacada ? '' : UI.signo(f.dif)));
      var extras = f.extras || [];
      n.setAttribute('aria-label', [f.n, leer(f.v)].concat(extras).join(', '));
      n._tip = [formato(f.v) + (o.unidad || ''), [f.n].concat(extras)];
      cont.appendChild(n);
    });
    Object.keys(existentes).forEach(function (k) { if (!vistos[k]) existentes[k].remove(); });
  };

  // =============================================================
  // Cascada: del coste al neto
  // pasos: [{ n, v, tipo: 'total' | 'resta' | 'subtotal', clase, nota }]
  // =============================================================
  UI.cascada = function (cont, pasos, o) {
    o = o || {};
    cont.textContent = '';
    var max = pasos[0].v, actual = 0;
    pasos.forEach(function (p) {
      var ini, fin;
      if (p.tipo === 'total') { actual = p.v; ini = 0; fin = p.v; }
      else if (p.tipo === 'resta') { ini = actual - p.v; fin = actual; actual = ini; }
      else { ini = 0; fin = actual; p.v = actual; }
      var fila = el('div', 'paso ' + p.tipo); fila.tabIndex = 0;
      var nombre = el('span', 'nombre', p.n);
      if (p.etiqueta) nombre.appendChild(el('small', 'etq', p.etiqueta));
      fila.appendChild(nombre);
      var pista = el('span', 'pista'), barra = el('span', 'barra ' + (p.clase || (p.tipo === 'resta' ? 'g1' : 'tinta')));
      barra.style.left = (ini / max * 100).toFixed(3) + '%';
      barra.style.width = ((fin - ini) / max * 100).toFixed(3) + '%';
      pista.appendChild(barra);
      if (p.tipo === 'resta') { var guia = el('span', 'guia-c'); guia.style.left = (fin / max * 100).toFixed(3) + '%'; pista.appendChild(guia); }
      fila.appendChild(pista);
      var valor = (p.tipo === 'resta' ? '−' : '') + eur(p.v, o.dec || 0);
      fila.appendChild(el('span', 'valor num', valor));
      var parte = o.textoParte === false ? '' : pct(p.v / max * 100, 1) + ' ' + (o.textoParte || 'de lo que cuesta el puesto');
      fila.setAttribute('role', 'img'); fila.setAttribute('aria-label', p.n + ': ' + valor + (parte ? ', ' + parte : ''));
      UI.conTip(fila, function () { return [valor + (o.unidad || ''), [p.n, parte, p.nota]]; });
      cont.appendChild(fila);
    });
  };

  // =============================================================
  // Puntos sobre una escala común (OCDE, comunidades)
  // filas: [{ n, puntos: [{ v, clase, nombre }], destacada, valor }]
  // o: { min, max, formato, marcas: [valores del eje] }
  // =============================================================
  UI.puntos = function (cont, filas, o) {
    o = o || {};
    cont.textContent = '';
    var formato = o.formato || function (v) { return eur(v); };
    var todos = [];
    filas.forEach(function (f) { f.puntos.forEach(function (p) { todos.push(p.v); }); });
    var min = o.min !== undefined ? o.min : Math.min.apply(null, todos);
    var max = o.max !== undefined ? o.max : Math.max.apply(null, todos);
    function X(v) { return ((v - min) / (max - min) * 100).toFixed(3) + '%'; }
    filas.forEach(function (f) {
      var fila = el('div', 'punto-fila' + (f.destacada ? ' destacada' : '')); fila.tabIndex = 0;
      fila.appendChild(el('span', 'nombre', f.n));
      var pista = el('span', 'pista');
      var vs = f.puntos.map(function (p) { return p.v; });
      if (f.puntos.length > 1) {
        var tramo = el('span', 'tramo');
        tramo.style.left = X(Math.min.apply(null, vs));
        tramo.style.width = ((Math.max.apply(null, vs) - Math.min.apply(null, vs)) / (max - min) * 100).toFixed(3) + '%';
        pista.appendChild(tramo);
      }
      f.puntos.slice().sort(function (a, b) { return (a.clase === 's1') - (b.clase === 's1'); }).forEach(function (p) {
        var d = el('span', 'punto ' + (p.clase || 'g1')); d.style.left = X(p.v);
        pista.appendChild(d);
      });
      fila.appendChild(pista);
      fila.appendChild(el('span', 'valor num', f.valor !== undefined ? f.valor : formato(f.puntos[0].v)));
      var lineas = f.puntos.map(function (p) { return (p.nombre ? p.nombre + ': ' : '') + formato(p.v); });
      fila.setAttribute('role', 'img'); fila.setAttribute('aria-label', f.n + '. ' + lineas.join('; '));
      UI.conTip(fila, function () { return [f.n, lineas.concat(f.extras || [])]; });
      cont.appendChild(fila);
    });
    if (o.marcasEstrecho && (cont.clientWidth || 640) < 520) o = Object.assign({}, o, { marcas: o.marcasEstrecho });
    if (o.marcas) {
      var eje = el('div', 'punto-eje'); eje.setAttribute('aria-hidden', 'true');
      eje.appendChild(el('span'));
      var marcas = el('span', 'marcas');
      o.marcas.forEach(function (v, i) {
        var m = el('span', i === 0 && v <= min ? 'ini' : (i === o.marcas.length - 1 && v >= max ? 'fin' : null), o.formatoEje ? o.formatoEje(v) : formato(v));
        m.style.left = X(v); marcas.appendChild(m);
      });
      eje.appendChild(marcas); eje.appendChild(el('span'));
      cont.appendChild(eje);
    }
  };

  // =============================================================
  // Barra apilada por grupos (la jornada)
  // =============================================================
  UI.apilada = function (cont, grupos, total, o) {
    cont.textContent = '';
    grupos.forEach(function (gr) {
      var v = gr.partes.reduce(function (a, x) { return a + x[1]; }, 0);
      var g = el('div', 'grupo'); g.style.flex = v + ' 1 0';
      var t = el('div', 'grupo-txt', gr.texto + ' '); t.appendChild(el('b', null, o.valor(v))); g.appendChild(t);
      g.appendChild(el('div', 'llave'));
      var barras = el('div', 'segmentada'), pcts = el('div', 'pcts');
      gr.partes.forEach(function (x) {
        var p = x[1] / total * 100;
        var s = el('span', 'segmento ' + x[2]); s.style.flex = x[1] + ' 1 0'; s.tabIndex = 0; s.setAttribute('role', 'img');
        s.setAttribute('aria-label', x[0] + ': ' + o.valor(x[1]) + ', ' + fmt(p, 1) + ' % ' + o.deTotal);
        UI.conTip(s, function () { return [o.tip(x[1]), [x[0], fmt(p, 1) + NB + '% ' + o.deTotal]]; });
        barras.appendChild(s);
        var e = el('span', null, fmt(p) + NB + '%'); e.style.flex = x[1] + ' 1 0'; e.setAttribute('aria-hidden', 'true'); pcts.appendChild(e);
      });
      g.appendChild(barras); g.appendChild(pcts);
      cont.appendChild(g);
    });
  };

  // =============================================================
  // Columnas apiladas (los cobros del año)
  // cols: [{ n, largo, partes: [[nombre, v, clase]], destacada }]
  // =============================================================
  UI.columnas = function (cont, cols, o) {
    cont.textContent = '';
    var max = Math.max.apply(null, cols.map(function (c) { return c.partes.reduce(function (a, x) { return a + x[1]; }, 0); }));
    var techo = Math.ceil(max / 500) * 500, arriba = Math.floor(techo / 1000) * 1000;
    var zona = el('div', 'columnas-zona');
    var rej = el('div', 'columnas-rejilla'); rej.setAttribute('aria-hidden', 'true');
    // Una línea cada 1.000 €; la unidad, solo en la de arriba
    for (var v = arriba; v >= 0; v -= 1000) {
      var l = el('div', 'linea-y'); l.style.bottom = (v / techo * 100) + '%';
      l.appendChild(el('span', null, fmt(v) + (v === arriba ? NB + '€' : ''))); rej.appendChild(l);
    }
    zona.appendChild(rej);
    var fila = el('div', 'columnas-fila');
    cols.forEach(function (c) {
      var tot = c.partes.reduce(function (a, x) { return a + x[1]; }, 0);
      var col = el('div', 'col-c' + (c.destacada ? ' destacada' : '')); col.tabIndex = 0; col.setAttribute('role', 'img');
      var pila = el('div', 'pila'); pila.style.height = (tot / techo * 100).toFixed(2) + '%';
      c.partes.forEach(function (x) {
        if (x[1] <= 0) return;
        var s = el('span', 'seg ' + x[2]); s.style.flex = x[1] + ' 1 0'; pila.appendChild(s);
      });
      col.appendChild(pila);
      var lineas = c.partes.map(function (x) { return x[0] + ': ' + eur(x[1], 2); });
      col.setAttribute('aria-label', c.largo + '. ' + lineas.join('; ') + '. Bruto: ' + eur(tot, 2));
      UI.conTip(col, function () { return [c.largo, ['Bruto: ' + eur(tot, 2)].concat(lineas)]; });
      fila.appendChild(col);
    });
    zona.appendChild(fila);
    cont.appendChild(zona);
    var nombres = el('div', 'columnas-nombres'); nombres.setAttribute('aria-hidden', 'true');
    cols.forEach(function (c) {
      var n = el('span', c.destacada ? 'destacada' : null);
      n.appendChild(el('span', 'largo', c.n));
      n.appendChild(el('span', 'corto', c.corto || c.n));
      nombres.appendChild(n);
    });
    cont.appendChild(nombres);
  };

  // =============================================================
  // Líneas (SVG): la carrera y la cuña fiscal
  // series: [{ nombre, clase, puntos: [[x, y]], escalon }]
  // o: { xMin, xMax, yMin, yMax, yPaso, xMarcas, formatoX, formatoY, marcas: [{ x, y, clase, texto }],
  //      sigue: [valores de x para la cruceta], tip: function (x) → [título, líneas], etiquetaFinal, aria }
  // =============================================================
  UI.lineas = function (cont, series, o) {
    var NS = 'http://www.w3.org/2000/svg';
    function s(tag, at) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); return e; }
    var ancho = Math.max(280, Math.round(cont.clientWidth || 640));
    var alto = Math.round(Math.max(o.altoMin || 220, Math.min(o.altoMax || 320, ancho * (o.proporcion || 0.42))));
    var m = { t: 16, r: o.margenDer !== undefined ? o.margenDer : (ancho < 480 ? 62 : 86), b: 34, l: ancho < 480 ? 54 : 62 };
    var w = ancho - m.l - m.r, h = alto - m.t - m.b;
    function X(x) { return m.l + (x - o.xMin) / (o.xMax - o.xMin) * w; }
    function Y(y) { return m.t + h - (y - o.yMin) / (o.yMax - o.yMin) * h; }
    function valorEn(serie, x) {
      var p = serie.puntos;
      for (var i = 0; i < p.length; i++) if (p[i][0] === x) return p[i][1];
      for (var j = 1; j < p.length; j++) if (x < p[j][0]) {
        if (serie.escalon) return p[j - 1][1];
        var t = (x - p[j - 1][0]) / (p[j][0] - p[j - 1][0]); return p[j - 1][1] + t * (p[j][1] - p[j - 1][1]);
      }
      return p[p.length - 1][1];
    }
    cont.textContent = '';
    var svg = s('svg', { viewBox: '0 0 ' + ancho + ' ' + alto, width: ancho, height: alto, role: 'img', 'aria-label': o.aria || '' });
    var rej = s('g', { 'class': 'rejilla' }), eje = s('g', { 'class': 'eje' });
    for (var v = o.yMin; v <= o.yMax + 1e-9; v += o.yPaso) {
      if (v > o.yMin) rej.appendChild(s('line', { x1: m.l, x2: m.l + w, y1: Y(v), y2: Y(v) }));
      var tt = s('text', { x: m.l - 8, y: Y(v) + 4, 'text-anchor': 'end' }); tt.textContent = o.formatoY(v); eje.appendChild(tt);
    }
    (o.xMarcas || []).forEach(function (x, i) {
      var tx = s('text', { x: X(x), y: m.t + h + 20, 'text-anchor': i === 0 && X(x) - m.l < 20 ? 'start' : 'middle' });
      tx.textContent = o.formatoX(x, i); eje.appendChild(tx);
    });
    svg.appendChild(rej);
    svg.appendChild(s('line', { 'class': 'base', x1: m.l, x2: m.l + w, y1: Y(o.yMin), y2: Y(o.yMin) }));
    svg.appendChild(eje);
    var cruz = s('line', { 'class': 'cruz', y1: m.t, y2: m.t + h, x1: 0, x2: 0, visibility: 'hidden' });
    svg.appendChild(cruz);
    series.forEach(function (x) {
      var p = x.puntos, d = 'M' + X(p[0][0]) + ' ' + Y(p[0][1]);
      for (var i = 1; i < p.length; i++) d += x.escalon ? 'H' + X(p[i][0]) + 'V' + Y(p[i][1]) : 'L' + X(p[i][0]) + ' ' + Y(p[i][1]);
      svg.appendChild(s('path', { 'class': 'serie ' + x.clase, d: d }));
      if (x.conPuntos) p.forEach(function (q) { svg.appendChild(s('circle', { 'class': 'punto-s ' + x.clase, r: 3.5, cx: X(q[0]), cy: Y(q[1]) })); });
    });
    // Etiquetas al final de cada serie, separadas si se pisan
    if (o.etiquetaFinal) {
      var finales = series.map(function (x) { var u = x.puntos[x.puntos.length - 1]; return { y: Y(u[1]), t: o.etiquetaFinal(x, u[1]), x: X(u[0]) }; });
      finales.sort(function (a, b) { return a.y - b.y; });
      for (var k = 1; k < finales.length; k++) if (finales[k].y - finales[k - 1].y < 15) finales[k].y = finales[k - 1].y + 15;
      finales.forEach(function (f) {
        var t = s('text', { 'class': 'etiqueta', x: f.x + 8, y: f.y + 4 }); t.textContent = f.t; svg.appendChild(t);
      });
    }
    // Marcas fijas (por ejemplo, mi puesto)
    var marcasFijas = (o.marcas || []).map(function (mk) {
      var c = s('circle', { 'class': 'punto ' + mk.clase, r: 5.5, cx: X(mk.x), cy: Y(mk.y) });
      svg.appendChild(c);
      if (mk.texto) {
        // A la derecha del punto si cabe dentro del área del gráfico; si no, a la izquierda
        var anchoTxt = mk.texto.length * 6.6;
        var izq = X(mk.x) + 10 + anchoTxt > m.l + w && X(mk.x) - 10 - anchoTxt >= 0;
        var t = s('text', { 'class': 'etiqueta', x: X(mk.x) + (izq ? -10 : 10), y: Y(mk.y) - 10, 'text-anchor': izq ? 'end' : 'start' });
        t.textContent = mk.texto; svg.appendChild(t);
      }
      return c;
    });
    // Puntos que siguen a la cruceta
    var moviles = series.map(function (x) {
      var c = s('circle', { 'class': 'punto ' + x.clase, r: 4.5, cx: -20, cy: -20, visibility: 'hidden' });
      svg.appendChild(c); return c;
    });
    var capa = s('rect', { x: m.l, y: m.t, width: w, height: h, fill: 'transparent' });
    svg.appendChild(capa);
    var xs = o.sigue || [];
    function mover(ev) {
      if (!xs.length) return;
      var r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) * (ancho / r.width);
      var xv = o.xMin + (px - m.l) / w * (o.xMax - o.xMin), mejor = xs[0];
      xs.forEach(function (x) { if (Math.abs(x - xv) < Math.abs(mejor - xv)) mejor = x; });
      cruz.setAttribute('x1', X(mejor)); cruz.setAttribute('x2', X(mejor)); cruz.setAttribute('visibility', 'visible');
      moviles.forEach(function (c, i) { c.setAttribute('cx', X(mejor)); c.setAttribute('cy', Y(valorEn(series[i], mejor))); c.setAttribute('visibility', 'visible'); });
      var t = o.tip(mejor, function (i) { return valorEn(series[i], mejor); });
      UI.mostrarTip(svg, t[0], t[1], ev);
    }
    capa.addEventListener('pointermove', mover);
    capa.addEventListener('pointerdown', mover);
    capa.addEventListener('pointerleave', function () {
      cruz.setAttribute('visibility', 'hidden'); UI.ocultarTip();
      moviles.forEach(function (c) { c.setAttribute('visibility', 'hidden'); });
    });
    cont.appendChild(svg);
    return { svg: svg, marcas: marcasFijas };
  };

  // Vuelve a dibujar al cambiar el ancho de la ventana
  UI.alRedimensionar = function (fn) {
    var t, ancho = window.innerWidth;
    window.addEventListener('resize', function () {
      if (Math.abs(window.innerWidth - ancho) < 8) return;
      ancho = window.innerWidth;
      clearTimeout(t); t = setTimeout(fn, 150);
    });
  };


  // =============================================================
  // Cálculos que comparten varias páginas
  // =============================================================

  // La jornada semanal en una barra
  UI.barraSemana = function (cont) {
    if (!cont) return;
    var PER = 55, clases = 19 * PER, fijo = 11 * PER, noFijo = 150, fuera = 450;
    UI.apilada(cont, [
      { texto: 'En el centro', partes: [['Clases, 19 periodos', clases, 'h1'], ['Otras tareas con horario fijo, 11 periodos', fijo, 'h2'], ['Claustros y evaluaciones, sin horario fijo', noFijo, 'h3']] },
      { texto: 'Fuera del centro', partes: [['Preparación y corrección', fuera, 'h4']] }
    ], clases + fijo + noFijo + fuera, { valor: UI.hm, tip: function (v) { return UI.hm(v) + ' a la semana'; }, deTotal: 'de la jornada' });
  };

  // Comparación entre comunidades: neto estimado con los años de D.aniosCcaa2026
  UI.ccaa = (function () {
    var filas = C.comparativaCcaa(D);
    var mad = filas.filter(function (f) { return f.nombre === 'Madrid'; })[0];
    var otras = filas.filter(function (f) { return f.nombre !== 'Madrid'; });
    function media(fn) { return otras.reduce(function (a, f) { return a + fn(f); }, 0) / otras.length; }
    function irpfCon(nombre, bruto) {
      return nombre === 'País Vasco' ? C.irpfPaisVasco(bruto, D.irpf) : C.irpfComun(bruto, C.comunidad(D.irpf, nombre), D.irpf);
    }
    var mediaBruto = media(function (f) { return f.bruto; });
    var mediaSS = media(function (f) { return f.ss; });
    var mediaIrpf = media(function (f) { return f.irpf; });
    var mediaIrpfBrutoMadrid = media(function (f) { return irpfCon(f.nombre, mad.bruto); });
    var porNeto = filas.slice().sort(function (a, b) { return b.neto - a.neto; });
    var porMes = D.sueldoCcaa2026.slice().sort(function (a, b) { return b[1] - a[1]; });
    var rankMes = 0; porMes.forEach(function (f, i) { if (f[0] === 'Madrid') rankMes = i + 1; });
    return {
      filas: filas, mad: mad, otras: otras,
      mediaMes: media(function (f) { return f.mes; }),
      mediaBruto: mediaBruto, mediaNeto: media(function (f) { return f.neto; }),
      // De dónde sale la diferencia de neto con la media
      difBruto: mediaBruto - mad.bruto,
      difSS: mediaSS - mad.ss,
      irpfPorSueldo: mediaIrpf - mediaIrpfBrutoMadrid,
      ventajaEscala: mediaIrpfBrutoMadrid - mad.irpf,
      rankNeto: porNeto.indexOf(mad) + 1, totalNeto: filas.length,
      rankMes: rankMes, totalMes: porMes.length,
      max: porNeto[0], min: porNeto[porNeto.length - 1]
    };
  })();
  UI.ccaa.difNeto = UI.ccaa.mediaNeto - UI.ccaa.mad.neto;

  // Lo que supondría cada propuesta de la huelga en mi nómina, al año
  UI.escenarios = function () {
    var CFG = UI.CFG, MIA = UI.MIA, H = D.huelga, g = D.carrera.profesores;
    var S27 = C.nomina(C.subir(C.subir(CFG, D.subidas.adicional2026), D.subidas.maximo2027), D);
    return [
      ['Subidas estatales: 0,5' + NB + '% de 2026 y 4,5' + NB + '% de 2027', S27, 'Para todos los empleados públicos'],
      ['Carrera profesional, grado 1 (desde 6 años de servicio)', C.nomina(Object.assign({}, CFG, { otros12: g[0] / 12 }), D), 'Propuesta de la Consejería, importe completo'],
      ['Carrera profesional, grado 6 (desde 36 años)', C.nomina(Object.assign({}, CFG, { otros12: g[g.length - 1] / 12 }), D), 'Propuesta de la Consejería, importe completo'],
      ['600' + NB + '€ al mes en el complemento específico', C.nomina(Object.assign({}, CFG, { especifico: r2(CFG.especifico + H.subidaMensual) }), D), 'Lo que piden los convocantes, en 14 pagas']
    ].map(function (e) {
      var X = e[1];
      return { n: e[0], quien: e[2], bruto: r2(X.bruto - MIA.bruto), neto: r2(X.netoAnual - MIA.netoAnual), coste: r2(X.coste - MIA.coste) };
    });
  };
  UI.pintarEscenarios = function (cont) {
    var esc = UI.escenarios();
    UI.barras(cont, esc.map(function (e, i) {
      return { n: e.n, v: e.neto, clase: 's1', extras: [e.quien, 'Bruto: ' + eur(e.bruto) + ' más al año', 'Coste para la Administración: ' + eur(e.coste) + ' más'] };
    }), { formato: function (v) { return '+' + eur(v); }, unidad: ' netos más al año' });
    return esc;
  };

  // =============================================================
  // Detalles de la página
  // =============================================================
  window.addEventListener('beforeprint', function () { $$('details').forEach(function (d) { d.open = true; }); });

  // Enlace a cada sección junto a su título
  $$('main section[id] > h2, main section[id] > .cab-seccion > h2').forEach(function (h) {
    var sec = h.closest('section');
    var a = el('a', 'ancla', '#');
    a.href = '#' + sec.id; a.title = 'Enlace a esta sección'; a.tabIndex = -1;
    a.setAttribute('aria-hidden', 'true');
    h.appendChild(a);
  });

  // Marca en el índice de la página la sección que se está leyendo
  (function () {
    var caja = $('.en-pagina'); if (!caja || !('IntersectionObserver' in window)) return;
    var enlaces = $$('a', caja), porId = {};
    enlaces.forEach(function (a) { porId[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        var a = porId[e.target.id]; if (!a) return;
        enlaces.forEach(function (x) { x.removeAttribute('aria-current'); });
        a.setAttribute('aria-current', 'location');
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    $$('main section[id]').forEach(function (s) { if (porId[s.id]) io.observe(s); });
  })();

  // La pestaña actual, visible en el móvil
  (function () {
    var actual = $('.pestanas a[aria-current="page"]'), caja = $('.pestanas');
    if (actual && caja && caja.scrollWidth > caja.clientWidth) caja.scrollLeft = actual.offsetLeft - 16;
  })();
})();
