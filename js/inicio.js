/* Portada: el resumen */
(function () {
  'use strict';
  var D = window.DATOS, C = window.Calculo, UI = window.UI;
  if (!UI) return;
  var $ = UI.$, $$ = UI.$$, el = UI.el, eur = UI.eur, pct = UI.pct, fmt = UI.fmt, NB = UI.NB;
  var M = UI.MIA;

  // Los enlaces de la versión de una sola página llevan a la página nueva
  (function () {
    var q = new URLSearchParams(location.search), h = location.hash.slice(1);
    if (q.get('sueldo')) { location.replace('impuestos.html?sueldo=' + encodeURIComponent(q.get('sueldo')) + '#irpf'); return; }
    if (q.get('sim')) { location.replace('simulador.html?sim=' + encodeURIComponent(q.get('sim')) + '#calculadora'); return; }
    var mapa = {
      nomina: 'nomina.html', semana: 'jornada.html', contexto: 'comparaciones.html', irpf: 'impuestos.html#irpf',
      sueldos: 'comparaciones.html#comunidades', huelga: 'huelga.html', simulador: 'simulador.html',
      complementos: 'simulador.html#complementos', limites: 'fuentes.html#limites', fuentes: 'fuentes.html#fuentes-lista',
      cambios: 'fuentes.html#cambios', porque: 'fuentes.html#porque'
    };
    if (mapa[h]) location.replace(mapa[h]);
  })();

  // =============================================================
  // 100 euros
  // =============================================================
  (function () {
    var rejilla = $('#cien-rejilla'), leyenda = $('#cien-leyenda'), nota = $('#cien-nota');
    if (!rejilla) return;
    var CLASES = ['s1', 's2', 's3', 's4'];
    var celdas = $$('.euro', rejilla);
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
        clave.appendChild(UI.sw(muestra));
        clave.appendChild(document.createTextNode(nombre));
        td.appendChild(clave);
        tr.addEventListener('pointerenter', function () { resaltar(k); });
        tr.addEventListener('pointerleave', function () { resaltar(null); });
      } else td.textContent = nombre;
      if (k === 1) td.appendChild(el('small', 'etq', 'caso tipo'));
      tr.appendChild(td);
      tr.appendChild(el('td', 'num', eur(v, 2)));
      tr.appendChild(el('td', 'num parte', v === total ? '100' + NB + '%' : pct(v / total * 100, 1)));
      return tr;
    }
    function pintar(p) {
      actual = p;
      var d = UI.reparto(p);
      valores = [d.neto, d.irpf, d.ss, d.ssAdmin];
      var n = C.reparto100(valores), idx = 0;
      n.forEach(function (cuantos, k) {
        for (var j = 0; j < cuantos; j++) { var c = celdas[idx++]; c.className = 'euro ' + CLASES[k]; c.dataset.k = k; }
      });
      UI.cifra('cien', String(n[0]));
      leyenda.textContent = '';
      leyenda.appendChild(el('caption', 'vh', 'A dónde va el coste de mi puesto, ' + (p === 'anio' ? 'en un año' : 'en un mes normal')));
      var tb = el('tbody');
      tb.appendChild(fila(null, 's1', NOMBRES[0], d.neto, d.coste, 0));
      tb.appendChild(fila(null, 's2', p === 'anio' ? 'IRPF del año' : 'IRPF, retención de la nómina', d.irpf, d.coste, 1));
      tb.appendChild(fila(null, 's3', NOMBRES[2], d.ss, d.coste, 2));
      tb.appendChild(fila('sub', null, 'Sueldo bruto', d.bruto, d.coste));
      tb.appendChild(fila(null, 's4', NOMBRES[3], d.ssAdmin, d.coste, 3));
      tb.appendChild(fila('total', null, 'Lo que paga la Comunidad de Madrid', d.coste, d.coste));
      leyenda.appendChild(tb);
      nota.textContent = p === 'anio'
        ? 'Un año completo como tutor, con las dos pagas extra y hecha la declaración de la renta. El IRPF es el de un caso tipo: una persona soltera, sin hijos y menor de 65 años.'
        : 'Un mes normal del curso, con la tutoría y sin paga extra. El IRPF es la retención que tendría un caso tipo: una persona soltera, sin hijos y menor de 65 años.';
      $('#cien-frase').setAttribute('aria-label', 'De cada 100 euros que cuesta mi puesto, ' + n[0] + ' llegan a mi cuenta' + (p === 'anio' ? ' en un año.' : ' en un mes normal.'));
    }
    rejilla.addEventListener('pointermove', function (ev) {
      var c = ev.target.closest('.euro'); if (!c) return;
      var k = +c.dataset.k; resaltar(k);
      var d = UI.reparto(actual);
      UI.mostrarTip(c, eur(valores[k], 2) + (actual === 'anio' ? ' al año' : ' al mes'), [NOMBRES[k], pct(valores[k] / d.coste * 100, 1) + ' del coste del puesto'], ev);
    });
    rejilla.addEventListener('pointerleave', function () { resaltar(null); UI.ocultarTip(); });
    UI.selector('portada', 'anio', pintar);

    // Las casillas se colorean una vez al cargar, como un cuaderno que se rellena
    var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!quieto) {
      celdas.forEach(function (c, i) { c.style.transitionDelay = (i * 9) + 'ms'; });
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          rejilla.classList.remove('llenando');
          setTimeout(function () { celdas.forEach(function (c) { c.style.transitionDelay = ''; }); }, 1300);
        });
      });
    } else rejilla.classList.remove('llenando');
  })();

  // Compartir
  (function () {
    var b = $('#compartir'); if (!b) return;
    b.addEventListener('click', function () {
      var d = UI.reparto('anio');
      var datos = { title: document.title, text: 'De cada 100 € que cuesta el puesto de un profesor de FP interino en Madrid, ' + C.reparto100([d.neto, d.irpf, d.ss, d.ssAdmin])[0] + ' llegan a su cuenta.', url: UI.urlBase() };
      if (navigator.share) navigator.share(datos).catch(function () {});
      else UI.copiar(datos.url, b, 'Enlace copiado');
    });
  })();

  // =============================================================
  // Del coste a mi cuenta
  // =============================================================
  UI.cifra('costeRedondo', eur(M.coste));
  UI.cifra('netoRedondo', eur(M.netoAnual));
  (function () {
    var fig = $('#fig-cascada'); if (!fig) return;
    var pasos = [
      { n: 'Lo que paga la Comunidad por mi puesto', v: M.coste, tipo: 'total', clase: 'tinta' },
      { n: 'Cotización de la Administración', v: M.ssEmp, tipo: 'resta', clase: 's4', nota: 'Pensiones, desempleo, bajas y formación' },
      { n: 'Mi sueldo bruto', tipo: 'subtotal', clase: 'g1' },
      { n: 'Mi cotización a la Seguridad Social', v: M.ssTrab, tipo: 'resta', clase: 's3' },
      { n: 'IRPF del año', etiqueta: 'caso tipo', v: M.irpf, tipo: 'resta', clase: 's2', nota: 'Retenido en las nóminas y ajustado en la declaración' },
      { n: 'A mi cuenta', tipo: 'subtotal', clase: 's1' }
    ];
    UI.cascada($('.cascada', fig), pasos, { unidad: ' al año' });
    UI.vistaTabla(fig, function () {
      return UI.tabla(['Paso', 'Euros al año', 'Del coste'], pasos.map(function (p) {
        return { total: p.tipo !== 'resta', celdas: [p.n, (p.tipo === 'resta' ? '−' : '') + eur(p.v, 2), pct(p.v / M.coste * 100, 1)] };
      }));
    });
  })();

  // La semana
  UI.barraSemana($('#semana-barra'));

  // =============================================================
  // Tres comparaciones
  // =============================================================
  (function () {
    var cont = $('#mini-ine .barras'); if (!cont) return;
    var I = D.contexto.ine2024, f = 1 / D.contexto.subidasDesde2024.reduce(function (a, s) { return a * (1 + s / 100); }, 1);
    var bruto24 = C.nomina(C.subir(UI.CFG, (f - 1) * 100), D).bruto;
    var filas = [
      { n: 'Salario mediano de España', v: I.medianaEspana },
      { n: 'Salario medio de España', v: I.mediaEspana },
      { n: 'Salario medio en Madrid', v: I.mediaMadrid },
      { n: 'Mi sueldo, cuantías de 2024', v: bruto24, destacada: true },
      { n: 'Profesionales de la salud y la enseñanza', v: I.saludEnsenanza }
    ];
    UI.barras(cont, filas, { unidad: ' al año, 2024' });
    $('#mini-ine-dicho').textContent = 'Con las cuantías de 2024, mi sueldo sería de ' + eur(bruto24) + ' al año: un ' + fmt((bruto24 / I.mediaEspana - 1) * 100) + NB + '% más que el salario medio de España y un ' + fmt((1 - bruto24 / I.saludEnsenanza) * 100) + NB + '% menos que la media de los profesionales de la salud y la enseñanza.';
  })();
  (function () {
    var cont = $('#mini-ccaa .barras'); if (!cont) return;
    var X = UI.ccaa;
    UI.barras(cont, [
      { n: X.max.nombre + ', la que más', v: X.max.neto },
      { n: 'Media de las otras comunidades', v: X.mediaNeto, clase: 'g1' },
      { n: 'Madrid', v: X.mad.neto, destacada: true },
      { n: X.min.nombre + ', la que menos', v: X.min.neto }
    ], { unidad: ' netos al año' });
    $('#mini-ccaa-dicho').textContent = 'Con ' + D.aniosCcaa2026 + ' años de servicio, un profesor de Secundaria cobra en Madrid unos ' + eur(X.difNeto) + ' netos al año menos que la media de las otras comunidades, aunque su IRPF sea el más bajo. Es la ' + X.rankNeto + '.ª de ' + X.totalNeto + '.';
  })();
  (function () {
    var cont = $('#mini-ocde .puntos'); if (!cont) return;
    var S = D.contexto.ocdeSueldos;
    function usd(v) { return fmt(v) + NB + '$'; }
    UI.puntos(cont, S.map(function (g) {
      return { n: g.nombre, puntos: [{ v: g.ue, clase: 'g2', nombre: 'Media de la UE' }, { v: g.ocde, clase: 'g1', nombre: 'Media de la OCDE' }, { v: g.espana, clase: 's1', nombre: 'España' }], valor: usd(g.espana) };
    }), { min: 40000, max: 100000, formato: usd });
    $('#mini-ocde-dicho').textContent = 'En dólares de igual poder de compra, el sueldo reglamentario de secundaria en España supera la media de la OCDE y la de la UE al empezar, a los 15 años y al máximo, aunque se tardan ' + D.contexto.aniosHastaMaximo + ' años en llegar a él.';
  })();

  // La huelga en mi nómina
  (function () {
    var cont = $('#mini-propuestas .barras'); if (cont) UI.pintarEscenarios(cont);
  })();

  // La carrera, en pequeño
  (function () {
    var cont = $('#mini-carrera-graf'); if (!cont) return;
    function dibujar() {
      var puntos = [];
      for (var a = 0; a <= 42; a++) puntos.push([a, C.nomina(C.configDocente(D, { cuerpo: 'secundaria', anios: a, sexenios: true, tutoria: false, cargo: 'ninguno' }), D).fijo]);
      var xs = []; for (var i = 0; i <= 42; i++) xs.push(i);
      UI.lineas(cont, [{ nombre: 'Profesor de Secundaria', clase: 's1', puntos: puntos, escalon: true }], {
        xMin: 0, xMax: 42, yMin: 0, yMax: 5000, yPaso: 1000, xMarcas: [0, 6, 12, 18, 24, 30, 36, 42],
        formatoX: function (x) { return String(x); }, formatoY: function (v) { return fmt(v) + NB + '€'; },
        proporcion: 0.38, altoMin: 190, altoMax: 260,
        etiquetaFinal: function (s, v) { return eur(v); }, sigue: xs,
        tip: function (x, valor) { return [x + (x === 1 ? ' año de servicio' : ' años de servicio'), ['Nómina ordinaria: ' + eur(valor(0), 2)]]; },
        aria: 'Nómina ordinaria de un profesor de Secundaria según los años de servicio, de ' + eur(puntos[0][1]) + ' sin antigüedad a ' + eur(puntos[42][1]) + ' con 42 años'
      });
    }
    dibujar(); UI.alRedimensionar(dibujar);
  })();
})();
