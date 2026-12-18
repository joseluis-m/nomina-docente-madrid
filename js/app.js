/*
  Mi nómina de profesor, euro a euro: interfaz
  ---------------------------------------------
  Lee los datos (datos.js), calcula con calculo.js y dibuja la página.
  Sin dependencias externas.
*/
(function () {
  'use strict';
  var D = window.DATOS, C = window.Calculo;
  if (!D || !C) return;

  // =============================================================
  // Utilidades
  // =============================================================
  var NB = '\u00a0';
  var r2 = C.r2;
  function fmt(n, dec) {
    var d = dec === undefined ? 0 : dec;
    var s = Math.abs(n).toFixed(d).split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    var cero = Math.abs(n) < 0.5 * Math.pow(10, -d);
    return (n < 0 && !cero ? '-' : '') + s.join(',');
  }
  function eur(n, dec) { return fmt(n, dec) + NB + '€'; }
  function pct(n, dec) { return fmt(n, dec === undefined ? 1 : dec) + NB + '%'; }
  function signo(n, dec) { return (n >= 0 ? '+' : '−') + fmt(Math.abs(n), dec); }
  function el(tag, cls, texto) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texto !== undefined && texto !== null) e.textContent = texto;
    return e;
  }
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return [].slice.call((ctx || document).querySelectorAll(sel)); }
  function sw(clase) { var i = el('i', 'sw ' + clase); i.setAttribute('aria-hidden', 'true'); return i; }
  function hm(min) {
    var h = Math.floor(min / 60), m = Math.round(min - h * 60);
    return (h ? h + NB + 'h' : '') + (h && m ? ' ' : '') + (m ? (h && m < 10 ? '0' : '') + m + NB + 'min' : '');
  }
  function copiar(texto, boton, confirmacion) {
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
  }
  function urlBase() { return location.origin + location.pathname; }

  // Cifras del texto: los elementos [data-cifra] traen un valor escrito en el HTML
  // y aquí se sustituye por el calculado. Si no coinciden, se avisa en la consola.
  // Sustituye las cifras escritas en el HTML por las calculadas. La primera vez
  // avisa en la consola si no coinciden: así se ve qué texto hay que actualizar.
  function cifra(clave, valor) {
    $$('[data-cifra="' + clave + '"]').forEach(function (n) {
      if (n.textContent === valor) { n.dataset.revisada = '1'; return; }
      if (!n.dataset.revisada && window.console && n.textContent.trim()) console.info('Cifra del HTML distinta de la calculada:', clave, '«' + n.textContent + '» → «' + valor + '»');
      n.dataset.revisada = '1';
      n.textContent = valor;
    });
  }

  // Etiqueta flotante
  var tip = document.getElementById('tip');
  function mostrarTip(destino, titulo, lineas, ev) {
    tip.textContent = '';
    tip.appendChild(el('b', null, titulo));
    lineas.forEach(function (l) { tip.appendChild(el('div', null, l)); });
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
  }
  function ocultarTip() { tip.hidden = true; }
  function conTip(nodo, datos) {
    function mostrar(ev) { var d = datos(); if (d) mostrarTip(nodo, d[0], d[1], ev); }
    nodo.addEventListener('pointermove', mostrar);
    nodo.addEventListener('pointerdown', mostrar);
    nodo.addEventListener('pointerleave', function (ev) { if (ev.pointerType !== 'touch') ocultarTip(); });
    nodo.addEventListener('focus', function () { var d = datos(); if (d) mostrarTip(nodo, d[0], d[1]); });
    nodo.addEventListener('blur', ocultarTip);
  }
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') ocultarTip(); });
  document.addEventListener('pointerdown', function (ev) {
    if (!ev.target.closest('.segmento, .fila, .euro, .horario td, .lineas, .apilada')) ocultarTip();
  });
  window.addEventListener('scroll', ocultarTip, { passive: true });

  // Gráfico o tabla
  function vistaTabla(figura, construir) {
    var boton = figura.querySelector('button.ver-tabla');
    var grafico = figura.querySelector('.grafico');
    var caja = figura.querySelector('.tabla');
    if (!boton || !caja) return function () {};
    boton.addEventListener('click', function () {
      var ver = caja.hidden;
      if (ver) { caja.textContent = ''; caja.appendChild(construir()); }
      caja.hidden = !ver; grafico.hidden = ver;
      boton.setAttribute('aria-pressed', String(ver));
      boton.textContent = ver ? 'Ver como gráfico' : 'Ver como tabla';
    });
    return function refrescar() { if (!caja.hidden) { caja.textContent = ''; caja.appendChild(construir()); } };
  }
  function tabla(cabeceras, filas, nota) {
    var frag = document.createDocumentFragment();
    var t = el('table'), thead = el('thead'), tr = el('tr');
    cabeceras.forEach(function (c, i) { var th = el('th', i ? 'num' : null, c); th.scope = 'col'; tr.appendChild(th); });
    thead.appendChild(tr); t.appendChild(thead);
    var tb = el('tbody');
    filas.forEach(function (f) {
      var r = el('tr', f.destacada ? 'destacada' : null);
      f.celdas.forEach(function (c, i) { r.appendChild(el('td', i ? 'num' : null, c)); });
      tb.appendChild(r);
    });
    t.appendChild(tb);
    frag.appendChild(t);
    if (nota) frag.appendChild(el('p', 'nota', nota));
    return frag;
  }

  // Barras horizontales ordenadas. filas: [{ n, v, destacada, dif, extras }]
  function pintarBarras(cont, filas, o) {
    o = o || {};
    var formato = o.formato || function (v) { return eur(v); };
    var leer = o.leer || formato;
    var max = o.maximo || Math.max.apply(null, filas.map(function (f) { return f.v; }));
    var existentes = {};
    $$('.fila', cont).forEach(function (n) { existentes[n.dataset.k] = n; });
    filas.forEach(function (f) {
      var n = existentes[f.n];
      if (!n) {
        n = el('div', 'fila'); n.dataset.k = f.n; n.tabIndex = 0;
        n.appendChild(el('span', 'nombre', f.n));
        var pista = el('span', 'pista'); pista.appendChild(el('span', 'barra' + (o.clase ? ' ' + o.clase : ''))); n.appendChild(pista);
        n.appendChild(el('span', 'valor num'));
        conTip(n, function () { return n._tip; });
      }
      n.classList.toggle('destacada', !!f.destacada);
      n.querySelector('.barra').style.width = Math.max(0, f.v / max * 100).toFixed(2) + '%';
      var val = n.querySelector('.valor'); val.textContent = formato(f.v);
      if (f.dif !== undefined) val.appendChild(el('span', 'dif', f.destacada ? '' : signo(f.dif)));
      var extras = f.extras || [];
      n.setAttribute('aria-label', [f.n, leer(f.v)].concat(extras).join(', '));
      n._tip = [formato(f.v) + (o.unidad || ''), [f.n].concat(extras)];
      cont.appendChild(n);
    });
  }

  // Barras agrupadas: grupos [{ nombre, filas: [{ n, v, clase }] }]
  function pintarGrupos(cont, grupos, o) {
    cont.textContent = '';
    var max = Math.max.apply(null, grupos.map(function (g) { return Math.max.apply(null, g.filas.map(function (f) { return f.v; })); }));
    grupos.forEach(function (g) {
      var caja = el('div', 'grupo-b');
      caja.appendChild(el('h4', null, g.nombre));
      g.filas.forEach(function (f) {
        var n = el('div', 'fila' + (f.destacada ? ' destacada' : '')); n.tabIndex = 0;
        n.appendChild(el('span', 'nombre', f.n));
        var pista = el('span', 'pista'), b = el('span', 'barra ' + f.clase);
        b.style.width = (f.v / max * 100).toFixed(2) + '%';
        pista.appendChild(b); n.appendChild(pista);
        n.appendChild(el('span', 'valor num', o.formato(f.v)));
        n.setAttribute('aria-label', g.nombre + ', ' + f.n + ': ' + o.formato(f.v));
        conTip(n, function () { return [o.formato(f.v), [f.n, g.nombre]]; });
        caja.appendChild(n);
      });
      cont.appendChild(caja);
    });
  }

  // Barra apilada por grupos (decorativa: la tabla que la acompaña tiene los datos)
  function barraApilada(cont, grupos, total, o) {
    cont.textContent = '';
    cont.setAttribute('aria-hidden', 'true');
    grupos.forEach(function (gr) {
      var v = gr.partes.reduce(function (a, x) { return a + x[1]; }, 0);
      var g = el('div', 'grupo'); g.style.flex = v + ' 1 0';
      var t = el('div', 'grupo-txt', gr.texto + ' '); t.appendChild(el('b', null, o.valor(v))); g.appendChild(t);
      g.appendChild(el('div', 'llave'));
      var barras = el('div', 'segmentada'), pcts = el('div', 'pcts');
      gr.partes.forEach(function (x) {
        var p = x[1] / total * 100;
        var s = el('span', 'segmento ' + x[2]); s.style.flex = x[1] + ' 1 0';
        conTip(s, function () { return [o.tip(x[1]), [x[0], fmt(p, 1) + NB + '% ' + o.deTotal]]; });
        barras.appendChild(s);
        var e = el('span', null, fmt(p) + NB + '%'); e.style.flex = x[1] + ' 1 0'; pcts.appendChild(e);
      });
      g.appendChild(barras); g.appendChild(pcts);
      cont.appendChild(g);
    });
  }

  // Selector de periodo (cada grupo, independiente)
  function periodo(nombre, inicial, alCambiar) {
    var cont = $('.periodo[data-grupo="' + nombre + '"]');
    if (!cont) return;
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
  }

  // =============================================================
  // Mi nómina
  // =============================================================
  var CFG = C.configMia(D);
  var MIA = C.nomina(CFG, D);
  var MES = MIA.mes;
  var P = {
    mes: { neto: MES.neto, irpf: MES.irpf, ss: MES.ss, bruto: MES.bruto, ssAdmin: MES.ssAdmin, coste: MES.coste },
    anio: { neto: MIA.netoAnual, irpf: MIA.irpf, ss: MIA.ssTrab, bruto: MIA.bruto, ssAdmin: MIA.ssEmp, coste: MIA.coste }
  };
  var TIPO_RET = pct(MIA.retencion.tipo, 2);
  var MADRID = C.comunidad(D.irpf, 'Madrid');

  cifra('nominasTexto', D.nominasTexto);
  cifra('comprobadoTexto', D.comprobadoTexto);
  cifra('tipoRet', TIPO_RET);
  cifra('tipoRetExacto', pct(MIA.retencion.exacto, 3));
  cifra('ipcNov', pct(D.subidas.ipcNoviembre2026, 1));
  cifra('perdida', pct(D.huelga.perdidaPoderAdquisitivo, 1));

  // =============================================================
  // Portada: 100 euros
  // =============================================================
  (function () {
    var rejilla = $('#cien-rejilla'), leyenda = $('#cien-leyenda'), nota = $('#cien-nota');
    if (!rejilla) return;
    var CLASES = ['s1', 's2', 's3', 's4'];
    // El HTML ya trae las 100 casillas del reparto del año, para quien no tenga JavaScript
    var celdas = Array.prototype.slice.call(rejilla.querySelectorAll('.euro'));
    if (celdas.length !== 100) {
      rejilla.textContent = ''; celdas = [];
      for (var i = 0; i < 100; i++) { var c = el('span', 'euro'); rejilla.appendChild(c); celdas.push(c); }
    }
    var actual = 'anio', valores = [];
    var NOMBRES = ['A mi cuenta', 'IRPF', 'Mi cotización a la Seguridad Social', 'Cotización de la Administración'];
    function resaltar(k) {
      rejilla.classList.toggle('foco', k !== null);
      celdas.forEach(function (c) { c.classList.toggle('activo', k !== null && +c.dataset.k === k); });
    }
    function fila(clase, muestra, nombre, v, total, k) {
      var tr = el('tr', clase), td = el('td');
      if (muestra) {
        var clave = el('span', 'clave');
        clave.appendChild(sw(muestra));
        clave.appendChild(document.createTextNode(nombre));
        td.appendChild(clave);
        tr.addEventListener('pointerenter', function () { resaltar(k); });
        tr.addEventListener('pointerleave', function () { resaltar(null); });
      } else {
        td.textContent = nombre;
      }
      if (k === 1) td.appendChild(el('small', 'etq', 'caso tipo'));
      tr.appendChild(td);
      tr.appendChild(el('td', 'num', eur(v, 2)));
      tr.appendChild(el('td', 'num parte', v === total ? '100' + NB + '%' : pct(v / total * 100, 1)));
      return tr;
    }
    function pintar(p) {
      actual = p;
      var d = P[p];
      valores = [d.neto, d.irpf, d.ss, d.ssAdmin];
      var n = C.reparto100(valores), idx = 0;
      n.forEach(function (cuantos, k) {
        for (var j = 0; j < cuantos; j++) { var c = celdas[idx++]; c.className = 'euro ' + CLASES[k]; c.dataset.k = k; }
      });
      cifra('cien', String(n[0]));
      leyenda.textContent = '';
      var cap = el('caption', 'vh', 'A dónde va el coste de mi puesto, ' + (p === 'anio' ? 'en un año' : 'en un mes normal'));
      leyenda.appendChild(cap);
      var tb = el('tbody');
      tb.appendChild(fila(null, 's1', NOMBRES[0], d.neto, d.coste, 0));
      tb.appendChild(fila(null, 's2', p === 'anio' ? 'IRPF del año' : 'IRPF, retención de la nómina', d.irpf, d.coste, 1));
      tb.appendChild(fila(null, 's3', NOMBRES[2], d.ss, d.coste, 2));
      tb.appendChild(fila('sub', null, 'Sueldo bruto', d.bruto, d.coste));
      tb.appendChild(fila(null, 's4', NOMBRES[3], d.ssAdmin, d.coste, 3));
      tb.appendChild(fila('total', null, 'Lo que paga la Comunidad de Madrid', d.coste, d.coste));
      leyenda.appendChild(tb);
      nota.textContent = p === 'anio'
        ? 'Un año completo como tutor, con las dos pagas extra y hecha la declaración de la renta, que en este caso sale a devolver. El IRPF es el de un caso tipo: una persona soltera, sin hijos y menor de 65 años.'
        : 'Un mes normal del curso, con la tutoría y sin paga extra. El IRPF es la retención que tendría un caso tipo: una persona soltera, sin hijos y menor de 65 años.';
      $('#cien-frase').setAttribute('aria-label', 'De cada 100 euros que cuesta mi puesto, ' + n[0] + ' llegan a mi cuenta' + (p === 'anio' ? ' en un año.' : ' en un mes normal.'));
    }
    rejilla.addEventListener('pointermove', function (ev) {
      var c = ev.target.closest('.euro'); if (!c) return;
      var k = +c.dataset.k; resaltar(k);
      var d = P[actual];
      mostrarTip(c, eur(valores[k], 2) + (actual === 'anio' ? ' al año' : ' al mes'), [NOMBRES[k], pct(valores[k] / d.coste * 100, 1) + ' del coste del puesto'], ev);
    });
    rejilla.addEventListener('pointerleave', function () { resaltar(null); ocultarTip(); });
    periodo('portada', 'anio', pintar);
  })();

  // Compartir
  (function () {
    var b = $('#compartir'); if (!b) return;
    b.addEventListener('click', function () {
      var datos = { title: document.title, text: 'De cada 100 € que cuesta el puesto de un profesor de FP interino en Madrid, ' + C.reparto100([P.anio.neto, P.anio.irpf, P.anio.ss, P.anio.ssAdmin])[0] + ' llegan a su cuenta.', url: urlBase() };
      if (navigator.share) navigator.share(datos).catch(function () {});
      else copiar(datos.url, b, 'Enlace copiado');
    });
  })();

  // =============================================================
  // La nómina, línea a línea
  // =============================================================
  var COBRO = [
    ['Sueldo', CFG.sueldo, 'La parte básica. Depende del grupo de clasificación, y el profesorado de Secundaria está en el A1, el más alto de la función pública. La fija el Estado cada año y es la misma para cualquier funcionario A1 de España. La de 2026 incluye las subidas del 2,5' + NB + '% y del 1,5' + NB + '% aprobadas en diciembre de 2025.'],
    ['Complemento de destino', CFG.destino, 'Depende del nivel del puesto, que en Secundaria es el 24. Su cuantía la publica cada año la Comunidad de Madrid en su orden de nóminas.'],
    ['Complemento específico general docente', CFG.especifico, 'Paga las características propias del puesto docente. Lo fija cada comunidad autónoma, y por eso es la parte que más cambia de una región a otra.'],
    ['Productividad por tutoría', CFG.tutoria, 'La cobro por ser tutor de 1.º de ASIR. Es un complemento de productividad, así que solo se cobra mientras se ejerce la tutoría. Se paga de septiembre a junio, doble en septiembre y en junio, y en julio y agosto no hay. Este curso empezó a llegar en noviembre, con los atrasos de septiembre y octubre.']
  ];
  (function () {
    var doc = $('#nomina-doc'), nota = $('#nomina-nota'), abrirTodo = $('#abrir-todo');
    if (!doc) return;
    function sincronizar() {
      var cerradas = $$('.linea[aria-expanded="false"]', doc).length;
      abrirTodo.setAttribute('aria-pressed', String(cerradas === 0));
      abrirTodo.textContent = cerradas === 0 ? 'Cerrar todas las explicaciones' : 'Abrir todas las explicaciones';
    }
    function abrir(b, si) {
      document.getElementById(b.getAttribute('aria-controls')).hidden = !si;
      b.setAttribute('aria-expanded', String(si));
    }
    function linea(cont, l, id) {
      var b = el('button', 'linea'); b.type = 'button';
      b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', id);
      var izq = el('span', null, l.n);
      if (l.pct) izq.appendChild(el('small', null, l.pct));
      if (l.etq) izq.appendChild(el('small', 'etq', l.etq));
      b.appendChild(izq);
      var guia = el('span', 'guia'); guia.setAttribute('aria-hidden', 'true'); b.appendChild(guia);
      b.appendChild(el('span', 'num', eur(l.v, 2)));
      var ch = el('i', 'chev'); ch.setAttribute('aria-hidden', 'true'); b.appendChild(ch);
      var d = el('div', 'detalle'); d.id = id; d.hidden = true; d.appendChild(el('p', null, l.txt));
      b.addEventListener('click', function () { abrir(b, d.hidden); sincronizar(); });
      cont.appendChild(b); cont.appendChild(d);
    }
    function bloque(clase, titulo, lista, textoSuma, vSuma, prefijo) {
      var c = el('div', clase);
      c.appendChild(el('h3', null, titulo));
      lista.forEach(function (l, i) { linea(c, l, prefijo + '-' + i); });
      var s = el('div', 'suma'); s.appendChild(el('span', null, textoSuma)); s.appendChild(el('span', 'num', eur(vSuma, 2)));
      c.appendChild(s);
      return c;
    }
    function resultado(clase, muestra, texto, v) {
      var r = el('div', 'resultado' + (clase ? ' ' + clase : '')), t = el('span');
      if (muestra) t.appendChild(sw(muestra));
      t.appendChild(document.createTextNode(texto));
      r.appendChild(t); r.appendChild(el('span', 'num', eur(v, 2)));
      return r;
    }
    function cotizaciones(lista, importes) {
      return lista.map(function (t, i) { return { n: t.nombre, pct: fmt(t.tipo, 2) + NB + '%', v: importes[i], txt: t.texto }; });
    }
    function pintar(p) {
      var anio = p === 'anio', d = P[p], k = 'n' + p + '-';
      doc.textContent = '';
      var cab = el('div', 'nomina-cab');
      var s1 = el('span'); s1.appendChild(el('strong', null, 'Profesores de Enseñanza Secundaria')); cab.appendChild(s1);
      ['Grupo A1, nivel 24', 'Funcionario interino', 'Tutor de 1.º de ASIR', anio ? 'Año 2026 completo' : 'Un mes normal de 2026'].forEach(function (t) { cab.appendChild(el('span', null, t)); });
      doc.appendChild(cab);

      var cobro = anio ? [
        { n: 'Doce mensualidades', v: r2(MIA.fijo * 12), txt: 'Las doce nóminas del año sin la tutoría, de ' + eur(MIA.fijo, 2) + ' cada una. Suman ' + eur(CFG.sueldo * 12, 2) + ' de sueldo, ' + eur(CFG.destino * 12, 2) + ' de complemento de destino y ' + eur(CFG.especifico * 12, 2) + ' de complemento específico.' },
        { n: 'Productividad por tutoría', v: MIA.tutoriaAnual, txt: 'Un año entero como tutor. Se cobra de septiembre a junio, con septiembre y junio dobles, así que son doce veces ' + eur(CFG.tutoria, 2) + '. En julio y agosto no hay, y no entra en las pagas extra. Yo la cobro desde este curso.' },
        { n: 'Paga extra de junio', v: MIA.pagaExtra, txt: 'Suma el sueldo que la norma fija para las pagas extra, que es más bajo que el mensual (' + eur(CFG.sueldoExtra, 2) + '), el complemento de destino (' + eur(CFG.destino, 2) + ') y una mensualidad del complemento específico (' + eur(CFG.especifico, 2) + '). No lleva cotizaciones aparte, porque ya se pagan repartidas entre las doce mensualidades.' },
        { n: 'Paga extra de diciembre', v: MIA.pagaExtra, txt: 'Igual que la de junio.' }
      ] : COBRO.map(function (l) { return { n: l[0], v: l[1], txt: l[2] }; });

      var desc = cotizaciones(D.cotizacion.trabajador, anio ? MIA.trabConcepto : MES.ssConcepto);
      desc.push(anio
        ? { n: 'IRPF', pct: TIPO_RET, etq: 'caso tipo', v: MIA.retAnual, txt: 'La misma retención del ' + TIPO_RET + ' en las catorce pagas del año. En un mes normal son ' + eur(MES.irpf, 2) + ', algo más en septiembre y junio por la tutoría doble y algo menos en julio y agosto, y ' + eur(MIA.retExtra, 2) + ' en cada paga extra.' }
        : { n: 'IRPF', pct: TIPO_RET, etq: 'caso tipo', v: MES.irpf, txt: 'No publico mi retención, que depende de mi situación personal. Esta es la que tendría un caso tipo, una persona soltera, sin hijos y menor de 65 años que cobrara este sueldo todo el año. Sale del algoritmo oficial de la Agencia Tributaria para 2026 y es el ' + TIPO_RET + ' del bruto. Es la misma en las quince comunidades de régimen común, porque la retención no tiene en cuenta la escala de cada comunidad. Esa diferencia se ajusta después, en la declaración.' });

      var cols = el('div', 'cols');
      cols.appendChild(bloque('col', 'Lo que cobro', cobro, 'Sueldo bruto', d.bruto, k + 'cobro'));
      cols.appendChild(bloque('col', 'Lo que me descuentan', desc, 'Descuentos', r2(d.ss + (anio ? MIA.retAnual : MES.irpf)), k + 'desc'));
      doc.appendChild(cols);

      if (anio) {
        doc.appendChild(resultado('paso', null, 'Neto cobrado en las catorce pagas', MIA.netoNominas));
        doc.appendChild(bloque('bloque', 'La declaración de la renta del caso tipo', [
          { n: 'Ya retenido en las nóminas', v: MIA.retAnual, txt: 'Lo que se fue adelantando en las catorce pagas del año.' },
          { n: 'IRPF del año en Madrid', etq: 'caso tipo', v: MIA.irpf, txt: 'Lo que le corresponde pagar al caso tipo por el año completo. Aquí sí cuenta la escala de cada comunidad, y la de Madrid es más baja que la que se usa para calcular las retenciones.' }
        ], MIA.devolucion >= 0 ? 'Sale a devolver' : 'Sale a pagar', Math.abs(MIA.devolucion), k + 'decl'));
        doc.appendChild(resultado('neto', 's1', 'Neto del año, hecha la declaración', MIA.netoAnual));
      } else {
        doc.appendChild(resultado('neto', 's1', 'Neto que llegaría a mi cuenta', MES.neto));
      }
      doc.appendChild(bloque('bloque', 'Lo que paga además la Administración', cotizaciones(D.cotizacion.empresa, anio ? MIA.empConcepto : MES.ssAdminConcepto), 'Cotizaciones de la Administración', d.ssAdmin, k + 'admin'));
      doc.appendChild(resultado(null, null, anio ? 'Lo que cuesta mi puesto al año' : 'Lo que cuesta mi puesto al mes', d.coste));

      nota.textContent = anio
        ? 'La declaración se presenta al año siguiente, así que la devolución llega más tarde que las nóminas. Repartido entre doce meses, el neto del año equivale a ' + eur(MIA.netoAnual / 12, 2) + ' al mes. La base de cotización de un mes normal es de ' + eur(MES.base, 2) + ', porque suma al sueldo del mes la parte proporcional de las pagas extra.'
        : 'En junio y diciembre se cobra además una paga extra de ' + eur(MIA.pagaExtra, 2) + ' brutos, que con la misma retención son ' + eur(MIA.netoExtra, 2) + ' netos. La tutoría se cobra doble en septiembre y junio, y en julio y agosto no se cobra. Antes de IRPF, el sueldo del mes se queda en ' + eur(MES.bruto - MES.ss, 2) + '.';
      sincronizar();
    }
    abrirTodo.addEventListener('click', function () {
      var si = $$('.linea[aria-expanded="false"]', doc).length > 0;
      $$('.linea', doc).forEach(function (b) { abrir(b, si); });
      sincronizar();
    });
    periodo('nomina', 'mes', pintar);
  })();

  // Lo que viene: subidas pendientes
  var SUBIDA05 = C.nomina(C.subir(CFG, D.subidas.adicional2026), D);
  var SUBIDA27 = C.nomina(C.subir(C.subir(CFG, D.subidas.adicional2026), D.subidas.maximo2027), D);
  (function () {
    var tb = $('#tabla-subidas tbody'); if (!tb) return;
    [
      ['2026, lo que cobro hoy', MIA, false],
      ['2026 con el 0,5' + NB + '% pendiente', SUBIDA05, true],
      ['2027 con la subida del 4,5' + NB + '%', SUBIDA27, true]
    ].forEach(function (f) {
      var tr = el('tr'), td = el('td', null, f[0]);
      if (f[2]) td.appendChild(el('small', 'etq', 'estimación'));
      tr.appendChild(td);
      tr.appendChild(el('td', 'num', eur(f[1].mes.bruto, 2)));
      tr.appendChild(el('td', 'num', eur(f[1].bruto, 2)));
      tb.appendChild(tr);
    });
  })();

  // =============================================================
  // Mi semana
  // =============================================================
  (function () {
    var H = D.horario, t = $('#horario'); if (!t) return;
    var thead = el('thead'), tr = el('tr');
    var esquina = el('th', null); esquina.appendChild(el('span', 'vh', 'Hora')); tr.appendChild(esquina);
    H.dias.forEach(function (d) { var th = el('th', null, d); th.scope = 'col'; tr.appendChild(th); });
    thead.appendChild(tr); t.appendChild(thead);
    var tb = el('tbody');
    H.tramos.forEach(function (tramo, i) {
      var fila = el('tr', tramo.recreo ? 'fila-recreo' : null);
      var th = el('th', 'hora'); th.scope = 'row';
      th.textContent = tramo.recreo ? 'Recreo' : tramo.inicio;
      if (!tramo.recreo) { th.appendChild(el('br')); th.appendChild(document.createTextNode(tramo.fin)); }
      fila.appendChild(th);
      H.semana.forEach(function (dia, j) {
        var v = dia[i], td;
        if (v === 'R') { td = el('td', 'recreo'); td.appendChild(el('span', 'vh', 'Recreo')); }
        else if (!v) { td = el('td', 'libre'); td.appendChild(el('span', 'vh', 'Fuera del centro')); }
        else {
          var a = H.actividades[v];
          td = el('td', a.tipo === 'clase' ? 'clase' : 'comp');
          td.appendChild(el('b', null, a.corto));
          if (a.grupo) td.appendChild(el('span', 'g', a.grupo));
          td.appendChild(el('span', 'vh', a.nombre));
          (function (a, d) {
            conTip(td, function () { return [a.tipo === 'clase' ? 'Clase de ' + a.corto : a.corto, [a.nombre + (a.grupo ? ', ' + a.grupo : ''), d + ', de ' + tramo.inicio + ' a ' + tramo.fin]]; });
          })(a, H.dias[j]);
        }
        fila.appendChild(td);
      });
      tb.appendChild(fila);
    });
    t.appendChild(tb);
  })();

  // Reparto de la jornada semanal
  (function () {
    var cont = $('#semana-barra'); if (!cont) return;
    var PER = 55, clases = 19 * PER, fijo = 11 * PER, noFijo = 150, fuera = 450;
    barraApilada(cont, [
      { texto: 'En el centro', partes: [['Clases', clases, 'h1'], ['Otras tareas en el horario fijo', fijo, 'h2'], ['Claustros y evaluaciones, sin horario fijo', noFijo, 'h3']] },
      { texto: 'Fuera del centro', partes: [['Preparación y corrección', fuera, 'h4']] }
    ], clases + fijo + noFijo + fuera, { valor: hm, tip: function (v) { return hm(v) + ' a la semana'; }, deTotal: 'de la jornada' });
  })();

  // Clases a la semana
  (function () {
    var fig = $('#fig-lectivas'); if (!fig) return;
    var mio = D.lectivas.filter(function (f) { return f.mio; })[0].valor;
    function unidad(f) { return f.valor + NB + (f.unidad === 'h' ? 'h' : 'periodos'); }
    var filas = D.lectivas.map(function (f) {
      var dif = f.valor - mio;
      return { n: f.nombre, v: f.valor, destacada: !!f.mio, _f: f, extras: f.mio ? ['Periodos de 55 minutos: ' + hm(f.valor * 55) + ' de clase'] : [(dif > 0 ? dif + ' más' : dif < 0 ? -dif + ' menos' : 'Igual') + ' que mi horario actual'] };
    });
    var porNombre = {}; filas.forEach(function (f) { porNombre[f.n] = f._f; });
    pintarBarras($('.barras', fig), filas, { formato: function (v) { return String(v); }, leer: function (v) { return v + ' a la semana'; }, maximo: 27 });
    // El valor de cada fila con su unidad
    $$('.fila', fig).forEach(function (n) {
      var f = porNombre[n.dataset.k], fila = filas.filter(function (x) { return x.n === n.dataset.k; })[0];
      n.querySelector('.valor').textContent = unidad(f);
      n._tip = [unidad(f) + ' a la semana', [f.nombre].concat(fila.extras)];
      n.setAttribute('aria-label', [f.nombre, unidad(f) + ' a la semana'].concat(fila.extras).join(', '));
    });
    vistaTabla(fig, function () {
      return tabla(['Horario', 'Clases a la semana', 'Frente al mío'], D.lectivas.map(function (f) {
        return { destacada: f.mio, celdas: [f.nombre, unidad(f), f.mio ? '' : signo(f.valor - mio)] };
      }));
    });
  })();

  // =============================================================
  // En contexto
  // =============================================================
  (function () {
    var X = D.contexto, I = X.ine2024;
    // INE
    var fig = $('#fig-ine');
    if (fig) {
      var filas = [
        { n: 'Mediana de España, 2024', v: I.medianaEspana },
        { n: 'Media de España, 2024', v: I.mediaEspana },
        { n: 'Media de la Comunidad de Madrid, 2024', v: I.mediaMadrid },
        { n: 'Mi sueldo bruto, 2026', v: MIA.bruto, destacada: true }
      ];
      filas.forEach(function (f) { if (!f.destacada) f.extras = ['Mi bruto es un ' + fmt((MIA.bruto / f.v - 1) * 100) + NB + '% mayor']; });
      pintarBarras($('.barras', fig), filas, { unidad: ' al año' });
      $('#ine-sub').textContent = 'Mi bruto es un ' + fmt((MIA.bruto / I.mediaMadrid - 1) * 100) + NB + '% mayor que el salario medio de la Comunidad de Madrid y un ' + fmt((MIA.bruto / I.mediaEspana - 1) * 100) + NB + '% mayor que el de España, aunque mi cifra es de 2026 y las del INE, de 2024.';
      vistaTabla(fig, function () {
        return tabla(['Salario', 'Bruto al año', 'Mi bruto, en comparación'], filas.map(function (f) {
          return { destacada: f.destacada, celdas: [f.n, eur(f.v, 2), f.destacada ? '' : '+' + fmt((MIA.bruto / f.v - 1) * 100) + NB + '%'] };
        }));
      });
    }
    // Redes
    var pub = CFG.sueldo + CFG.destino + CFG.especifico;
    cifra('redesPublicaMes', eur(pub, 2));
    cifra('redesConcertadaMes', eur(X.concertada.salario + X.concertada.autonomico, 2));
    cifra('redesPrivadaMes', eur(X.privada.base + X.privada.dedicacion, 2));
    cifra('redesPublicaAnio', eur(r2(MIA.fijo * 12 + MIA.pagaExtra * 2), 2));
    cifra('redesPrivadaAnio', eur(X.privada.anual, 2));
    cifra('redesPrivadaGM', eur(X.privada.anualGradoMedio, 2));

    // OCDE: sueldos y horas
    function grupos(lista, formato) {
      return lista.map(function (g) {
        return { nombre: g.nombre, filas: [
          { n: 'España', v: g.espana, clase: 's1', destacada: true },
          { n: 'Media de la OCDE', v: g.ocde, clase: 'g1' },
          { n: 'Media de la UE', v: g.ue, clase: 'g2' }
        ] };
      });
    }
    function usd(v) { return fmt(v) + NB + '$'; }
    function horas(v) { return fmt(v) + NB + 'h'; }
    var fs = $('#fig-ocde-sueldos');
    if (fs) {
      pintarGrupos($('.grupos', fs), grupos(X.ocdeSueldos), { formato: usd });
      var s = X.ocdeSueldos;
      $('#ocde-sueldos-sub').textContent = 'En España, el sueldo reglamentario es un ' + fmt((s[0].espana / s[0].ocde - 1) * 100) + NB + '% mayor que la media de la OCDE al empezar, un ' + fmt((s[1].espana / s[1].ocde - 1) * 100) + NB + '% mayor a los 15 años y un ' + fmt((s[2].espana / s[2].ocde - 1) * 100) + NB + '% mayor al máximo de la escala.';
      vistaTabla(fs, function () {
        return tabla(['Momento de la carrera', 'España', 'Media OCDE', 'Media UE'], s.map(function (g) { return { celdas: [g.nombre, usd(g.espana), usd(g.ocde), usd(g.ue)] }; }), 'Dólares estadounidenses convertidos con paridades de poder adquisitivo, 2025.');
      });
    }
    var fh = $('#fig-ocde-horas');
    if (fh) {
      pintarGrupos($('.grupos', fh), grupos(X.ocdeHoras), { formato: horas });
      var mias = Math.round(19 * 55 / 60 * X.semanasLectivas);
      $('#ocde-horas-sub').textContent = 'En secundaria, España está por debajo de la media de la OCDE y por encima de la de la UE; en primaria, por encima de las dos. Mis 19 periodos de 55 minutos durante ' + X.semanasLectivas + ' semanas son unas ' + fmt(mias) + ' horas al año.';
      vistaTabla(fh, function () {
        return tabla(['Etapa', 'España', 'Media OCDE', 'Media UE'], X.ocdeHoras.map(function (g) { return { celdas: [g.nombre, horas(g.espana), horas(g.ocde), horas(g.ue)] }; }), 'Horas lectivas netas reglamentarias al año, curso 2024-2025.');
      });
    }

    // Cuña fiscal
    var fc = $('#fig-cuna');
    if (fc) {
      var mia = { nombre: 'Mi puesto, 2026', irpf: MIA.irpf / MIA.coste * 100, ssTrabajador: MIA.ssTrab / MIA.coste * 100, ssEmpleador: MIA.ssEmp / MIA.coste * 100, destacada: true };
      mia.total = mia.irpf + mia.ssTrabajador + mia.ssEmpleador;
      var filasC = [mia].concat(X.cuna.map(function (c) { return { nombre: c.nombre + ', 2025', irpf: c.irpf, ssTrabajador: c.ssTrabajador, ssEmpleador: c.ssEmpleador, total: c.total }; }));
      var cont = $('.apiladas', fc), maxT = Math.max.apply(null, filasC.map(function (f) { return f.total; }));
      filasC.forEach(function (f) {
        var fila = el('div', 'apilada' + (f.destacada ? ' destacada' : '')); fila.tabIndex = 0;
        fila.appendChild(el('span', 'nombre', f.nombre));
        var pista = el('span', 'pista');
        [['IRPF', f.irpf, 's2'], ['Cotización del trabajador', f.ssTrabajador, 's3'], ['Cotización del empleador', f.ssEmpleador, 's4']].forEach(function (p) {
          var s = el('span', 'segmento ' + p[2]); s.style.flex = '0 0 calc(' + (p[1] / maxT * 100).toFixed(3) + '% - 2px)';
          conTip(s, function () { return [pct(p[1], 1), [p[0], f.nombre]]; });
          pista.appendChild(s);
        });
        fila.appendChild(pista);
        fila.appendChild(el('span', 'total num', pct(f.total, 1)));
        fila.setAttribute('aria-label', f.nombre + ': ' + pct(f.total, 1) + ' del coste laboral; IRPF ' + pct(f.irpf, 1) + ', cotización del trabajador ' + pct(f.ssTrabajador, 1) + ', cotización del empleador ' + pct(f.ssEmpleador, 1));
        cont.appendChild(fila);
      });
      $('#cuna-sub').textContent = 'De cada 100' + NB + '€ de coste laboral, en mi puesto se quedan ' + fmt(mia.total, 1) + ' en IRPF y cotizaciones; con el salario medio de España, ' + fmt(X.cuna[0].total, 1) + ', y en la media de la OCDE, ' + fmt(X.cuna[1].total, 1) + '.';
      vistaTabla(fc, function () {
        return tabla(['Caso', 'IRPF', 'Cotización del trabajador', 'Cotización del empleador', 'Total'], filasC.map(function (f) {
          return { destacada: f.destacada, celdas: [f.nombre, pct(f.irpf, 1), pct(f.ssTrabajador, 1), pct(f.ssEmpleador, 1), pct(f.total, 1)] };
        }), 'Porcentaje del coste laboral total. En la OCDE, la suma de las partes puede no coincidir con el total por redondeo.');
      });
    }
  })();

  // =============================================================
  // IRPF por comunidades
  // =============================================================
  var ORD = ['', 'la más baja', 'la segunda más baja', 'la tercera más baja', 'la cuarta más baja', 'la quinta más baja'];
  (function () {
    var fig = $('#fig-irpf'); if (!fig) return;
    var rango = $('#sueldo'), out = $('#sueldo-out'), resumen = $('#irpf-resumen'), sub = $('#irpf-sub');
    var atajos = $$('.atajos button'), foral = $('#foral'), enNomina = $('#irpf-nomina');
    var bruto = MIA.bruto, filasActuales = [];
    $('#este-sueldo').dataset.v = String(MIA.bruto);
    // Enlace directo: ?sueldo=45000
    var pedido = parseFloat(new URLSearchParams(location.search).get('sueldo'));
    if (pedido >= 12000 && pedido <= 200000) bruto = pedido;
    rango.value = String(Math.round(Math.min(60000, Math.max(24000, bruto)) / 250) * 250);

    function fraseDeclaracion(dec) {
      if (Math.abs(dec) < 1) return 'la declaración saldría casi a cero';
      return dec < 0 ? 'recuperaría ' + eur(-dec) : 'tendría que pagar ' + eur(dec) + ' más';
    }
    function calcular() {
      var ret = C.retencion(bruto, undefined, D.irpf);
      var filas = D.irpf.ccaa.map(function (c) { return { n: c.nombre, v: C.irpfComun(bruto, c, D.irpf), destacada: c.nombre === 'Madrid', nota: c.nota }; });
      filas.sort(function (a, b) { return a.v - b.v; });
      var mad = filas.filter(function (f) { return f.destacada; })[0];
      var otras = filas.filter(function (f) { return !f.destacada; });
      var media = otras.reduce(function (a, f) { return a + f.v; }, 0) / otras.length;
      var maxF = filas[filas.length - 1], pos = filas.indexOf(mad) + 1;
      filas.forEach(function (f) {
        var d = f.v - mad.v; f.dif = d; f.dec = f.v - ret.importe;
        f.extras = [];
        if (!f.destacada) f.extras.push(d >= 0 ? eur(d) + ' más que en Madrid' : eur(-d) + ' menos que en Madrid');
        f.extras.push(Math.abs(f.dec) < 1 ? 'La declaración sale casi a cero' : (f.dec < 0 ? 'La declaración devuelve ' + eur(-f.dec) : 'En la declaración se pagan ' + eur(f.dec)));
        if (f.nota) f.extras.push(f.nota);
      });
      filasActuales = filas;
      out.textContent = eur(bruto);
      rango.setAttribute('aria-valuetext', eur(bruto) + ' brutos al año');
      sub.textContent = 'Con ' + eur(bruto) + ' brutos al año, rentas de 2026';
      var t = 'Con ' + eur(bruto) + ' brutos al año, el caso tipo paga en Madrid ' + eur(mad.v) + ' de IRPF. Es ' + (ORD[pos] || 'la ' + pos + '.ª más baja') + ' de las quince comunidades.';
      if (pos > 1) t += ' La más baja es ' + filas[0].n + ', con ' + eur(filas[0].v) + '.';
      t += ' La media de las otras catorce es de ' + eur(media) + ', ' + eur(Math.abs(media - mad.v)) + ' ' + (media >= mad.v ? 'más' : 'menos') + ' al año. La más alta es ' + maxF.n + ', con ' + eur(maxF.v) + ', ' + eur(maxF.v - mad.v) + ' más.';
      resumen.textContent = t;
      enNomina.textContent = 'En la nómina esa diferencia no se nota. La retención se calcula igual en las quince comunidades y con ese sueldo sería de ' + eur(ret.importe) + ' al año, el ' + pct(ret.tipo, 2) + ' del bruto. La diferencia llega con la declaración. En Madrid este caso tipo ' + fraseDeclaracion(mad.dec) + ', y en ' + maxF.n + ' ' + fraseDeclaracion(maxF.dec) + '.';
      var pv = C.irpfPaisVasco(bruto, D.irpf), difPv = pv - mad.v;
      foral.textContent = 'El País Vasco y Navarra tienen un régimen fiscal propio, el foral, y por eso no aparecen en el gráfico. Con ese mismo sueldo, el caso tipo pagaría en el País Vasco ' + eur(pv) + ' de IRPF, ' + eur(Math.abs(difPv)) + ' ' + (difPv < 0 ? 'menos' : 'más') + ' que en Madrid. Bizkaia, Gipuzkoa y Álava dan el mismo resultado.';
      pintarBarras($('.barras', fig), filas, { unidad: ' al año' });
      atajos.forEach(function (b) { b.setAttribute('aria-pressed', String(Math.abs(parseFloat(b.dataset.v) - bruto) < 1)); });
      refrescar();
    }
    var refrescar = vistaTabla(fig, function () {
      var mad = filasActuales.filter(function (f) { return f.destacada; })[0];
      return tabla(['Comunidad', 'IRPF al año', 'Frente a Madrid', 'Declaración'], filasActuales.map(function (f) {
        var d = f.v - mad.v;
        return { destacada: f.destacada, celdas: [f.n, eur(f.v), f.destacada ? '' : signo(d) + NB + '€', signo(f.dec) + NB + '€'] };
      }), 'La columna Declaración es lo que este caso tipo pagaría de más (+) o recuperaría (−) al hacer la declaración, después de las retenciones de la nómina.');
    });
    var anuncio = $('#irpf-anuncio');
    function anunciar() { anuncio.textContent = resumen.textContent; }
    rango.addEventListener('input', function () { bruto = parseFloat(rango.value); calcular(); });
    rango.addEventListener('change', anunciar);
    atajos.forEach(function (b) {
      b.addEventListener('click', function () { bruto = parseFloat(b.dataset.v); rango.value = String(Math.round(bruto / 250) * 250); calcular(); anunciar(); });
    });
    $('#irpf-enlace').addEventListener('click', function () { copiar(urlBase() + '?sueldo=' + Math.round(bruto) + '#irpf', this, 'Enlace copiado'); });
    calcular();

    // Cifras del texto que dependen del cálculo
    var mad = C.irpfComun(MIA.bruto, MADRID, D.irpf);
    $('#dif-and').textContent = fmt(C.irpfComun(MIA.bruto, C.comunidad(D.irpf, 'Andalucía'), D.irpf) - mad);
    $('#dif-cat').textContent = fmt(C.irpfComun(MIA.bruto, C.comunidad(D.irpf, 'Cataluña'), D.irpf) - mad);
  })();

  // =============================================================
  // Sueldo bruto por comunidades (UGT, 2025)
  // =============================================================
  (function () {
    var fig = $('#fig-bruto'); if (!fig) return;
    var mad = D.sueldoCcaa2025.filter(function (d) { return d[0] === 'Madrid'; })[0][1];
    var filas = D.sueldoCcaa2025.map(function (d) {
      var dif = d[1] - mad;
      return { n: d[0], v: d[1], dif: dif, destacada: d[0] === 'Madrid', extras: d[0] === 'Madrid' ? [] : [dif >= 0 ? eur(dif) + ' más al mes que en Madrid' : eur(-dif) + ' menos al mes que en Madrid'] };
    });
    pintarBarras($('.barras', fig), filas, { unidad: ' al mes' });
    vistaTabla(fig, function () {
      return tabla(['Territorio', 'Bruto al mes', 'Frente a Madrid'], filas.map(function (f) {
        return { destacada: f.destacada, celdas: [f.n, eur(f.v, 2), f.destacada ? '' : signo(f.v - mad, 2) + NB + '€'] };
      }));
    });
  })();

  // =============================================================
  // Huelga: qué supondría cada propuesta en mi nómina
  // =============================================================
  (function () {
    var fig = $('#fig-propuestas'); if (!fig) return;
    var H = D.huelga;
    cifra('huelgaBruto', fmt(Math.round(H.subidaMensual * 14 * H.docentes / 1e6)));
    var g = D.carrera.profesores;
    var escenarios = [
      ['Subidas estatales: el 0,5' + NB + '% de 2026 y el 4,5' + NB + '% de 2027', SUBIDA27],
      ['Carrera profesional, grado 1 (Consejería)', C.nomina(Object.assign({}, CFG, { otros12: g[0] / 12 }), D)],
      ['Carrera profesional, grado 6 (Consejería)', C.nomina(Object.assign({}, CFG, { otros12: g[g.length - 1] / 12 }), D)],
      ['600' + NB + '€ al mes en el complemento específico (convocantes)', C.nomina(Object.assign({}, CFG, { especifico: r2(CFG.especifico + H.subidaMensual) }), D)]
    ].map(function (e) {
      var X = e[1];
      return { n: e[0], bruto: r2(X.bruto - MIA.bruto), neto: r2(X.netoAnual - MIA.netoAnual), coste: r2(X.coste - MIA.coste) };
    });
    pintarBarras($('.barras', fig), escenarios.map(function (e) {
      return { n: e.n, v: e.neto, extras: ['Bruto: ' + eur(e.bruto) + ' más al año', 'Coste para la Administración: ' + eur(e.coste) + ' más'] };
    }), { clase: 's1', formato: function (v) { return '+' + eur(v); }, unidad: ' netos más al año' });
    var tb = $('#tabla-propuestas tbody');
    escenarios.forEach(function (e) {
      var tr = el('tr');
      tr.appendChild(el('td', null, e.n));
      tr.appendChild(el('td', 'num', '+' + eur(e.bruto)));
      tr.appendChild(el('td', 'num', '+' + eur(e.neto)));
      tr.appendChild(el('td', 'num', '+' + eur(e.coste)));
      tb.appendChild(tr);
    });
  })();

  // =============================================================
  // Simulador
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
    function cifraSim(dl, nombre, valor, principal) {
      var d = el('div', 'sim-cifra' + (principal ? ' principal' : ''));
      d.appendChild(el('dt', null, nombre)); d.appendChild(el('dd', 'num', valor));
      dl.appendChild(d);
    }
    function pintar() {
      var o = opciones(), cu = cuerpoActual();
      var nt = C.numTrienios(o.anios), ns = o.sexenios ? C.numSexenios(o.anios, D) : 0;
      aniosOut.textContent = o.anios + (o.anios === 1 ? ' año' : ' años');
      anios.setAttribute('aria-valuetext', aniosOut.textContent);
      ayuda.textContent = nt + (nt === 1 ? ' trienio' : ' trienios') + (o.sexenios ? ' y ' + ns + (ns === 1 ? ' sexenio' : ' sexenios') : '') + '.' + (o.interino && (nt || ns) ? ' El personal interino tiene que pedirlos.' : '');
      var conAlumnos = o.cargo === 'direccion' || o.cargo === 'equipo';
      alumnosCampo.hidden = !conAlumnos;
      alumnosOut.textContent = fmt(o.alumnos);
      var cfg = C.configDocente(D, o), R = C.nomina(cfg, D);
      salida.textContent = '';
      var dl = el('dl', 'sim-cifras');
      cifraSim(dl, 'Nómina de un mes normal', eur(R.mes.bruto, 2), true);
      cifraSim(dl, 'Cada paga extra', eur(R.pagaExtra, 2));
      cifraSim(dl, 'Bruto al año', eur(R.bruto, 2), true);
      if (o.interino) {
        cifraSim(dl, 'Neto al año, hecha la declaración', eur(R.netoAnual, 2), true);
        cifraSim(dl, 'Neto de un mes normal', eur(R.mes.neto, 2));
        cifraSim(dl, 'Coste para la Administración al año', eur(R.coste, 2));
      }
      salida.appendChild(dl);
      var difMes = R.mes.bruto - MES.bruto;
      var frase = Math.abs(difMes) < 0.005 ? 'Es mi caso: la misma nómina que la mía.' : 'Son ' + eur(Math.abs(difMes), 2) + ' brutos al mes ' + (difMes > 0 ? 'más' : 'menos') + ' que mi nómina de un mes normal.';
      salida.appendChild(el('p', 'nota', frase + (o.interino ? ' Retención del caso tipo: ' + pct(R.retencion.tipo, 2) + '. IRPF del año en Madrid: ' + eur(R.irpf, 2) + '.' : ' Las cotizaciones y el IRPF de un funcionario de carrera dependen de si está en Clases Pasivas y MUFACE o en el Régimen General, así que aquí solo calculo el bruto.')));
      // Desglose del mes
      var filas = [['Sueldo', cfg.sueldo], ['Trienios (' + nt + ')', r2(nt * cfg.trienio)], ['Complemento de destino', cfg.destino], ['Complemento específico', cfg.especifico], ['Sexenios (' + ns + ')', cfg.sexenios], ['Cargo', cfg.cargo], ['Tutoría', cfg.tutoria]].filter(function (f) { return f[1] > 0 || f[0] === 'Sueldo'; });
      var t = el('table'), cap = el('caption', 'vh', 'Desglose de una nómina ordinaria'); t.appendChild(cap);
      var tb = el('tbody');
      filas.forEach(function (f) { var tr = el('tr'); tr.appendChild(el('td', null, f[0])); tr.appendChild(el('td', 'num', eur(f[1], 2))); tb.appendChild(tr); });
      var tot = el('tr', 'total'); tot.appendChild(el('td', null, 'Nómina de un mes normal')); tot.appendChild(el('td', 'num', eur(R.mes.bruto, 2))); tb.appendChild(tot);
      t.appendChild(tb);
      var det = el('details', 'mas'), sum = el('summary', null, 'Ver el desglose del mes');
      det.appendChild(sum); var caja = el('div', 'tabla'); caja.appendChild(t); det.appendChild(caja);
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
      copiar(urlBase() + '?sim=' + cod + '#simulador', this, 'Enlace copiado');
    });

    // Gráfico de la carrera
    var figC = $('#fig-carrera'), contC = $('#carrera-grafico'), cuerpoGrafico = null, aniosGrafico = 0;
    var refrescarTablaC = vistaTabla(figC, function () {
      var cu = cuerpoGrafico, filas = [];
      for (var a = 0; a <= 42; a += 3) {
        var con = C.nomina(C.configDocente(D, { cuerpo: cu.id, anios: a, sexenios: true, tutoria: false, cargo: 'ninguno' }), D).fijo;
        var sin = C.nomina(C.configDocente(D, { cuerpo: cu.id, anios: a, sexenios: false, tutoria: false, cargo: 'ninguno' }), D).fijo;
        filas.push({ destacada: a === aniosGrafico, celdas: [a + ' años', eur(con, 2), eur(sin, 2)] });
      }
      return tabla(['Años de servicio', 'Con trienios y sexenios', 'Solo con trienios'], filas);
    });
    function dibujarCarrera(cu, marca) {
      cuerpoGrafico = cu; aniosGrafico = marca;
      var N = 42, series = [
        { nombre: 'Con trienios y sexenios', clase: 's1', sexenios: true },
        { nombre: 'Solo con trienios', clase: 'g1', sexenios: false }
      ];
      series.forEach(function (s) {
        s.puntos = [];
        for (var a = 0; a <= N; a++) s.puntos.push(C.nomina(C.configDocente(D, { cuerpo: cu.id, anios: a, sexenios: s.sexenios, tutoria: false, cargo: 'ninguno' }), D).fijo);
      });
      var v0 = series[0].puntos[0], vMax = series[0].puntos[N], v36 = series[0].puntos[36];
      $('#carrera-titulo').textContent = 'Cómo crece el sueldo con los años: ' + cu.nombre.toLowerCase();
      $('#carrera-sub').textContent = 'De ' + eur(v0, 2) + ' al mes sin antigüedad a ' + eur(v36, 2) + ' con 36 años de servicio, trienios y cinco sexenios: un ' + fmt((v36 / v0 - 1) * 100) + NB + '% más.';
      lineas(contC, series, N, marca);
      refrescarTablaC();
    }
    function lineas(cont, series, N, marca) {
      var NS = 'http://www.w3.org/2000/svg';
      function s(tag, at) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); return e; }
      var ancho = Math.max(300, Math.round(cont.clientWidth || 640));
      var alto = Math.round(Math.max(230, Math.min(320, ancho * 0.42)));
      var m = { t: 14, r: ancho < 480 ? 64 : 86, b: 34, l: ancho < 480 ? 58 : 64 };
      var w = ancho - m.l - m.r, h = alto - m.t - m.b;
      var maxV = Math.max.apply(null, series.map(function (x) { return Math.max.apply(null, x.puntos); }));
      var paso = 1000, yMax = Math.ceil(maxV / paso) * paso;
      function X(a) { return m.l + a / N * w; }
      function Y(v) { return m.t + h - v / yMax * h; }
      cont.textContent = '';
      var svg = s('svg', { viewBox: '0 0 ' + ancho + ' ' + alto, width: ancho, height: alto, role: 'img', 'aria-label': 'Bruto de una nómina ordinaria según los años de servicio: ' + series.map(function (x) { return x.nombre + ', de ' + eur(x.puntos[0]) + ' a ' + eur(x.puntos[N]); }).join('; ') });
      var rej = s('g', { 'class': 'rejilla' }), eje = s('g', { 'class': 'eje' });
      for (var v = 0; v <= yMax; v += paso) {
        if (v > 0) rej.appendChild(s('line', { x1: m.l, x2: m.l + w, y1: Y(v), y2: Y(v) }));
        var tt = s('text', { x: m.l - 8, y: Y(v) + 4, 'text-anchor': 'end' }); tt.textContent = fmt(v) + NB + '€'; eje.appendChild(tt);
      }
      for (var a = 0; a <= N; a += 6) {
        var tx = s('text', { x: X(a), y: m.t + h + 20, 'text-anchor': 'middle' }); tx.textContent = a + (a === 0 ? ' años' : ''); eje.appendChild(tx);
      }
      svg.appendChild(rej);
      svg.appendChild(s('line', { 'class': 'base', x1: m.l, x2: m.l + w, y1: Y(0), y2: Y(0) }));
      svg.appendChild(eje);
      series.forEach(function (x) {
        var d = 'M' + X(0) + ' ' + Y(x.puntos[0]);
        for (var i = 1; i <= N; i++) d += 'H' + X(i) + 'V' + Y(x.puntos[i]);
        svg.appendChild(s('path', { 'class': 'serie ' + x.clase, d: d }));
      });
      // Etiquetas al final, separadas si se pisan
      var finales = series.map(function (x) { return { y: Y(x.puntos[N]), v: x.puntos[N] }; });
      if (finales.length === 2 && Math.abs(finales[0].y - finales[1].y) < 15) {
        var medio = (finales[0].y + finales[1].y) / 2, arriba = finales[0].y <= finales[1].y ? 0 : 1;
        finales[arriba].y = medio - 8; finales[1 - arriba].y = medio + 8;
      }
      finales.forEach(function (f) {
        var t = s('text', { 'class': 'etiqueta', x: m.l + w + 8, y: f.y + 4 }); t.textContent = fmt(f.v) + NB + '€'; svg.appendChild(t);
      });
      // Marca en los años elegidos
      var marcas = series.map(function (x) {
        var c = s('circle', { 'class': 'punto ' + x.clase, r: 4.5, cx: X(marca), cy: Y(x.puntos[marca]) });
        svg.appendChild(c); return c;
      });
      // Cruceta
      var cruz = s('line', { 'class': 'cruz', y1: m.t, y2: m.t + h, x1: X(marca), x2: X(marca), visibility: 'hidden' });
      svg.insertBefore(cruz, svg.firstChild.nextSibling);
      var capa = s('rect', { x: m.l, y: m.t, width: w, height: h, fill: 'transparent' });
      svg.appendChild(capa);
      function mover(ev) {
        var r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) * (ancho / r.width);
        var a = Math.round(Math.min(N, Math.max(0, (px - m.l) / w * N)));
        cruz.setAttribute('x1', X(a)); cruz.setAttribute('x2', X(a)); cruz.setAttribute('visibility', 'visible');
        marcas.forEach(function (c, i) { c.setAttribute('cx', X(a)); c.setAttribute('cy', Y(series[i].puntos[a])); });
        mostrarTip(svg, a + (a === 1 ? ' año de servicio' : ' años de servicio'), series.map(function (x) { return x.nombre + ': ' + eur(x.puntos[a], 2); }), ev);
      }
      capa.addEventListener('pointermove', mover);
      capa.addEventListener('pointerdown', mover);
      capa.addEventListener('pointerleave', function () {
        cruz.setAttribute('visibility', 'hidden'); ocultarTip();
        marcas.forEach(function (c, i) { c.setAttribute('cx', X(marca)); c.setAttribute('cy', Y(series[i].puntos[marca])); });
      });
      cont.appendChild(svg);
    }
    var temporizador;
    window.addEventListener('resize', function () {
      clearTimeout(temporizador);
      temporizador = setTimeout(function () { if (cuerpoGrafico) dibujarCarrera(cuerpoGrafico, aniosGrafico); }, 150);
    });
    rellenarCargos(inicial.cargo);
    aplicar(inicial);
  })();

  // =============================================================
  // Complementos
  // =============================================================
  (function () {
    var tb = $('#tabla-cuerpos tbody');
    if (tb) D.cuerpos.forEach(function (c) {
      var tr = el('tr', c.mio ? 'destacada' : null), td = el('td', null, c.nombre);
      if (c.mio) td.appendChild(el('small', 'etq', 'el mío'));
      td.appendChild(el('small', 'det', c.detalle));
      tr.appendChild(td);
      [c.sueldo, c.destino, c.especifico, r2(c.sueldo + c.destino + c.especifico)].forEach(function (v) { tr.appendChild(el('td', 'num', eur(v, 2))); });
      tb.appendChild(tr);
    });
    var ts = $('#tabla-sexenios tbody'), ac = 0;
    if (ts) ['Primero', 'Segundo', 'Tercero', 'Cuarto', 'Quinto'].forEach(function (n, i) {
      ac = r2(ac + D.sexenios[i]);
      var tr = el('tr'); tr.appendChild(el('td', null, n)); tr.appendChild(el('td', 'num', eur(D.sexenios[i], 2))); tr.appendChild(el('td', 'num', eur(ac, 2)));
      ts.appendChild(tr);
    });
    var tc = $('#tabla-carrera tbody');
    if (tc) D.carrera.profesores.forEach(function (v, i) {
      var tr = el('tr'); tr.appendChild(el('td', null, String(i + 1)));
      [v, v / 12, D.carrera.maestros[i], D.carrera.maestros[i] / 12].forEach(function (x) { tr.appendChild(el('td', 'num', eur(x))); });
      tc.appendChild(tr);
    });

    // Cargos de un instituto según los alumnos
    var rango = $('#alumnos'), out = $('#alumnos-out'), cuerpo = $('#tabla-direccion tbody');
    if (!rango) return;
    var K = D.cargos, nota = $('#direccion-nota'), anuncio = $('#direccion-anuncio');
    var alTope = Math.ceil((K.tope - K.direccionFijo) / K.porAlumno - 1e-9);
    function cargos(n) { var dir = Math.min(r2(K.direccionFijo + K.porAlumno * n), K.tope); return { dir: dir, equipo: r2(dir * K.equipoInstituto) }; }
    function fila(nombre, v, etiqueta) {
      var tr = el('tr'), td = el('td', null, nombre);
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
    nota.textContent = 'La última columna suma el complemento al sueldo de un profesor de Secundaria sin antigüedad, ' + eur(MIA.fijo, 2) + ' al mes. La jefatura de estudios adjunta tiene un importe fijo. La orden pone un tope de ' + eur(K.tope, 2) + ' al mes a lo que se cobra por este sistema, y la dirección lo alcanza a partir de ' + fmt(alTope) + ' alumnos.';
    rango.addEventListener('input', pintar);
    rango.addEventListener('change', anunciar);
    pintar();
  })();

  // =============================================================
  // Descargas, cita y enlaces
  // =============================================================
  (function () {
    function csv(filas) {
      return '\ufeff' + filas.map(function (f) {
        return f.map(function (c) {
          var s = typeof c === 'number' ? String(c).replace('.', ',') : String(c);
          return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
        }).join(';');
      }).join('\r\n');
    }
    function descargar(nombre, contenido, tipo) {
      var blob = new Blob([contenido], { type: tipo }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = nombre;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    }
    var acciones = {
      nomina: function () {
        var f = [['concepto', 'mes normal (euros)', 'año (euros)']];
        f.push(['Sueldo', CFG.sueldo, r2(CFG.sueldo * 12 + CFG.sueldoExtra * 2)]);
        f.push(['Complemento de destino', CFG.destino, r2(CFG.destino * 14)]);
        f.push(['Complemento específico', CFG.especifico, r2(CFG.especifico * 14)]);
        f.push(['Productividad por tutoría', CFG.tutoria, MIA.tutoriaAnual]);
        f.push(['Sueldo bruto', MES.bruto, MIA.bruto]);
        D.cotizacion.trabajador.forEach(function (t, i) { f.push(['Cotización del trabajador: ' + t.nombre + ' (' + t.tipo + ' %)', MES.ssConcepto[i], MIA.trabConcepto[i]]); });
        f.push(['Retención de IRPF del caso tipo (' + MIA.retencion.tipo + ' %)', MES.irpf, MIA.retAnual]);
        f.push(['Neto de las nóminas', MES.neto, MIA.netoNominas]);
        f.push(['Devolución de la declaración (caso tipo, Madrid)', '', MIA.devolucion]);
        f.push(['Neto del año hecha la declaración', '', MIA.netoAnual]);
        D.cotizacion.empresa.forEach(function (t, i) { f.push(['Cotización de la Administración: ' + t.nombre + ' (' + t.tipo + ' %)', MES.ssAdminConcepto[i], MIA.empConcepto[i]]); });
        f.push(['Coste del puesto', MES.coste, MIA.coste]);
        descargar('nomina-docente-madrid-2026.csv', csv(f), 'text/csv;charset=utf-8');
      },
      irpf: function () {
        var mad = C.irpfComun(MIA.bruto, MADRID, D.irpf);
        var f = [['comunidad', 'IRPF del caso tipo con ' + fmt(MIA.bruto, 2) + ' euros (2026)', 'diferencia con Madrid', 'nota']];
        D.irpf.ccaa.map(function (c) { return [c.nombre, r2(C.irpfComun(MIA.bruto, c, D.irpf)), c.nota || '']; })
          .sort(function (a, b) { return a[1] - b[1]; })
          .forEach(function (x) { f.push([x[0], x[1], r2(x[1] - mad), x[2]]); });
        f.push(['País Vasco (régimen foral)', r2(C.irpfPaisVasco(MIA.bruto, D.irpf)), r2(C.irpfPaisVasco(MIA.bruto, D.irpf) - mad), 'Bizkaia; Álava y Gipuzkoa dan lo mismo']);
        descargar('irpf-por-comunidad-2026.csv', csv(f), 'text/csv;charset=utf-8');
      },
      todo: function () {
        var resumen = {
          fuente: urlBase(), licencia: 'CC BY 4.0', comprobado: D.comprobado,
          miNomina: { mesNormal: MES, anio: { bruto: MIA.bruto, cotizacionesTrabajador: MIA.ssTrab, retencion: MIA.retAnual, tipoRetencion: MIA.retencion.tipo, irpfMadrid: MIA.irpf, devolucion: MIA.devolucion, netoAnual: MIA.netoAnual, cotizacionesAdministracion: MIA.ssEmp, coste: MIA.coste } },
          datos: D
        };
        descargar('nomina-docente-madrid.json', JSON.stringify(resumen, null, 2), 'application/json');
      }
    };
    $$('[data-descarga]').forEach(function (b) { b.addEventListener('click', function () { acciones[b.dataset.descarga](); }); });
    var cita = $('#cita');
    if (cita) {
      cita.textContent = '«Mi nómina de profesor, euro a euro», de joseluis-m, ' + urlBase().replace(/index\.html$/, '') + ', con licencia CC BY 4.0. Datos comprobados el ' + D.comprobadoTexto + '.';
      $('#copiar-cita').addEventListener('click', function () { copiar(cita.textContent, this, 'Cita copiada'); });
    }
  })();

  // Al imprimir se abren las tablas plegadas
  window.addEventListener('beforeprint', function () { $$('details').forEach(function (d) { d.open = true; }); });

  // Enlace a cada sección al pasar por el título
  $$('main section[id] > h2').forEach(function (h) {
    var a = el('a', 'ancla', '#');
    a.href = '#' + h.parentNode.id; a.title = 'Enlace a esta sección'; a.tabIndex = -1;
    a.setAttribute('aria-hidden', 'true');
    h.appendChild(a);
  });

  // Índice: marca la sección que se está leyendo
  (function () {
    if (!('IntersectionObserver' in window)) return;
    var caja = $('.indice-in'), enlaces = $$('a', caja), porId = {};
    enlaces.forEach(function (a) { porId[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        var a = porId[e.target.id]; if (!a) return;
        enlaces.forEach(function (x) { x.removeAttribute('aria-current'); });
        a.setAttribute('aria-current', 'location');
        var izq = a.offsetLeft - 16, der = a.offsetLeft + a.offsetWidth + 48;
        if (izq < caja.scrollLeft) caja.scrollLeft = izq;
        else if (der > caja.scrollLeft + caja.clientWidth) caja.scrollLeft = der - caja.clientWidth;
      });
    }, { rootMargin: '-15% 0px -75% 0px' });
    $$('#inicio, main section[id]').forEach(function (s) { io.observe(s); });
  })();
})();
