/* ¿Mucho o poco? Las comparaciones */
(function () {
  'use strict';
  var D = window.DATOS, C = window.Calculo, UI = window.UI;
  if (!UI) return;
  var $ = UI.$, el = UI.el, eur = UI.eur, pct = UI.pct, fmt = UI.fmt, NB = UI.NB, r2 = UI.r2;
  var X = D.contexto;

  // =============================================================
  // Con los demás asalariados, en euros de 2024
  // =============================================================
  (function () {
    var fig = $('#fig-ine'); if (!fig) return;
    var I = X.ine2024;
    var f = 1 / X.subidasDesde2024.reduce(function (a, s) { return a * (1 + s / 100); }, 1);
    var bruto24 = C.nomina(C.subir(UI.CFG, (f - 1) * 100), D).bruto;
    UI.cifra('bruto2024', eur(bruto24));
    var filas = [
      { n: 'Salario mediano de España', v: I.medianaEspana },
      { n: 'Salario medio de España', v: I.mediaEspana },
      { n: 'Sector de la educación, público y privado', v: I.educacion },
      { n: 'Salario medio en la Comunidad de Madrid', v: I.mediaMadrid },
      { n: 'Administración pública', v: I.administracion },
      { n: 'Mi sueldo, cuantías de 2024', v: bruto24, destacada: true },
      { n: 'Profesionales de la salud y la enseñanza', v: I.saludEnsenanza },
      { n: 'Otros profesionales científicos e intelectuales', v: I.otrosProfesionales }
    ];
    filas.forEach(function (x) {
      if (x.destacada) return;
      var d = (bruto24 / x.v - 1) * 100;
      x.extras = ['Mi sueldo es un ' + fmt(Math.abs(d)) + NB + '% ' + (d >= 0 ? 'mayor' : 'menor')];
    });
    UI.barras($('.barras', fig), filas, { unidad: ' al año', referencia: { v: bruto24 } });
    function cmp(v) { var d = (bruto24 / v - 1) * 100; return 'un ' + fmt(Math.abs(d)) + NB + '% ' + (d >= 0 ? 'mayor' : 'menor'); }
    $('#ine-dicho').textContent = 'Mi sueldo es ' + cmp(I.medianaEspana) + ' que el salario mediano de España y ' + cmp(I.mediaEspana) + ' que el medio, ' + cmp(I.mediaMadrid) + ' que el medio de la Comunidad de Madrid y ' + cmp(I.saludEnsenanza) + ' que la media de los profesionales de la salud y la enseñanza.';
    UI.vistaTabla(fig, function () {
      return UI.tabla(['Salario', 'Bruto al año, 2024', 'Mi sueldo, en comparación'], filas.map(function (x) {
        return { destacada: x.destacada, celdas: [x.n, eur(x.v, 2), x.destacada ? '' : UI.signo((bruto24 / x.v - 1) * 100) + NB + '%'] };
      }), 'Mi sueldo con las cuantías de 2024: el de 2026 sin las subidas estatales del 2,5 % de 2025 y del 1,5 % de 2026.');
    });
  })();

  // =============================================================
  // Con otras comunidades
  // =============================================================
  (function () {
    var fig = $('#fig-ccaa'); if (!fig) return;
    var K = UI.ccaa, filasActuales = [], vista = 'neto';
    var TEXTOS = {
      neto: ['Sueldo neto estimado al año, con ' + D.aniosCcaa2026 + ' años de servicio', 'Profesor de Secundaria en 2026, después de cotizaciones e IRPF del caso tipo de cada comunidad', 'En azul, Madrid; a la derecha, la diferencia con Madrid en euros al año. Estimación propia con los sueldos que publica UGT. Sin Navarra ni Ceuta y Melilla.'],
      bruto: ['Sueldo bruto al mes, con ' + D.aniosCcaa2026 + ' años de servicio', 'Profesor de Secundaria en 2026, sin pagas extra', 'En azul, Madrid; a la derecha, la diferencia con Madrid en euros al mes. Fuente: UGT Servicios Públicos, mayo de 2026, según Aprendemas.'],
      entrada: ['Sueldo bruto al mes, sin antigüedad', 'Profesor de Secundaria con las cuantías de 2025, antes de la subida del 2,5 %, sin pagas extra', 'En azul, Madrid; a la derecha, la diferencia con Madrid en euros al mes. Fuente: UGT, Retribuciones docentes en la enseñanza pública 2025.']
    };
    function pintar(v) {
      vista = v;
      var filas;
      if (v === 'neto') {
        filas = K.filas.slice().sort(function (a, b) { return b.neto - a.neto; }).map(function (f) {
          return { n: f.nombre, v: f.neto, destacada: f.nombre === 'Madrid', dif: f.neto - K.mad.neto, extras: ['Bruto estimado: ' + eur(f.bruto) + ' al año', 'IRPF del caso tipo: ' + eur(f.irpf), 'Cotizaciones: ' + eur(f.ss)] };
        });
      } else {
        var lista = v === 'bruto' ? D.sueldoCcaa2026 : D.sueldoCcaa2025;
        var mad = lista.filter(function (d) { return d[0] === 'Madrid'; })[0][1];
        filas = lista.slice().sort(function (a, b) { return b[1] - a[1]; }).map(function (d) {
          return { n: d[0], v: d[1], destacada: d[0] === 'Madrid', dif: d[1] - mad, extras: d[0] === 'Madrid' ? [] : [eur(Math.abs(d[1] - mad)) + (d[1] >= mad ? ' más' : ' menos') + ' al mes que en Madrid'] };
        });
      }
      filasActuales = filas;
      $('.barras', fig).textContent = '';
      UI.barras($('.barras', fig), filas, { unidad: v === 'neto' ? ' netos al año' : ' brutos al mes', conDif: true });
      $('#ccaa-titulo').textContent = TEXTOS[v][0];
      $('#ccaa-sub').textContent = TEXTOS[v][1];
      $('#ccaa-nota').textContent = TEXTOS[v][2];
      refrescar();
    }
    var refrescar = UI.vistaTabla(fig, function () {
      if (vista === 'neto') {
        return UI.tabla(['Comunidad', 'Bruto al mes', 'Bruto al año', 'Cotizaciones', 'IRPF', 'Neto al año'], K.filas.slice().sort(function (a, b) { return b.neto - a.neto; }).map(function (f) {
          return { destacada: f.nombre === 'Madrid', celdas: [f.nombre, eur(f.mes), eur(f.bruto), eur(f.ss), eur(f.irpf), eur(f.neto)] };
        }), 'Bruto al año = 14 veces el sueldo del mes menos ' + eur(14 * K.mad.mes - K.mad.bruto, 2) + ' por el sueldo y los trienios más bajos de las pagas extra. Cotizaciones del 6,5 %, IRPF del caso tipo.');
      }
      return UI.tabla(['Territorio', 'Bruto al mes', 'Frente a Madrid'], filasActuales.map(function (f) {
        return { destacada: f.destacada, celdas: [f.n, eur(f.v, 2), f.destacada ? '' : UI.signo(f.dif, 2) + NB + '€'] };
      }));
    });
    UI.selector('ccaa', 'neto', pintar);

    // De dónde sale la diferencia con la media
    var casc = $('#fig-descomp .cascada');
    if (casc) {
      UI.cascada(casc, [
        { n: 'Sueldo bruto que cobra de menos en Madrid', v: K.difBruto, tipo: 'total', clase: 'g1' },
        { n: 'Cotizaciones que no paga por esa diferencia', v: K.difSS, tipo: 'resta', clase: 's3' },
        { n: 'IRPF que no paga por esa diferencia', v: K.irpfPorSueldo, tipo: 'resta', clase: 's2' },
        { n: 'IRPF más bajo de Madrid con el mismo sueldo', v: K.ventajaEscala, tipo: 'resta', clase: 's1' },
        { n: 'Neto que cobra de menos en Madrid', tipo: 'subtotal', clase: 'tinta' }
      ], { unidad: ' al año', textoParte: 'de la diferencia de sueldo bruto' });
      $('#descomp-texto').textContent = 'Con ' + D.aniosCcaa2026 + ' años de servicio, un profesor de Secundaria cobra en Madrid unos ' + eur(K.difBruto) + ' brutos al año menos que la media de las otras comunidades del gráfico, ' + eur(K.mediaMes - K.mad.mes) + ' en cada uno de los 14 pagos. Parte de esa diferencia se la llevarían las cotizaciones y el IRPF, y además el IRPF de Madrid es más bajo: con el mismo sueldo, ' + eur(K.ventajaEscala) + ' menos al año que la media. Al final, el neto queda ' + eur(K.difNeto) + ' al año por debajo.';
    }
  })();

  // =============================================================
  // Con otros países
  // =============================================================
  (function () {
    var fig = $('#fig-ocde'); if (!fig) return;
    var S = X.ocdeSueldos;
    function usd(v) { return fmt(v) + NB + '$'; }
    UI.cifra('aniosMaximo', String(X.aniosHastaMaximo));
    UI.puntos($('.puntos', fig), S.map(function (g) {
      return { n: g.nombre, puntos: [{ v: g.ue, clase: 'g2', nombre: 'Media de la UE' }, { v: g.ocde, clase: 'g1', nombre: 'Media de la OCDE' }, { v: g.espana, clase: 's1', nombre: 'España' }], valor: usd(g.espana),
        extras: ['España frente a la OCDE: ' + UI.signo((g.espana / g.ocde - 1) * 100) + NB + '%', 'España frente a la UE: ' + UI.signo((g.espana / g.ue - 1) * 100) + NB + '%'] };
    }), { min: 40000, max: 100000, marcas: [40000, 60000, 80000, 100000], marcasEstrecho: [40000, 70000, 100000], formato: usd });
    $('#ocde-texto').textContent = 'En dólares de igual poder de compra, el sueldo reglamentario del profesorado de secundaria en España es un ' + fmt((S[0].espana / S[0].ocde - 1) * 100) + NB + '% mayor que la media de la OCDE al empezar, un ' + fmt((S[1].espana / S[1].ocde - 1) * 100) + NB + '% mayor a los 15 años y un ' + fmt((S[2].espana / S[2].ocde - 1) * 100) + NB + '% mayor al máximo de la escala. Frente a la media de la UE, la ventaja es algo mayor.';
    UI.vistaTabla(fig, function () {
      return UI.tabla(['Momento de la carrera', 'España', 'Media OCDE', 'Media UE'], S.map(function (g) { return { celdas: [g.nombre, usd(g.espana), usd(g.ocde), usd(g.ue)] }; }), 'Dólares estadounidenses convertidos con paridades de poder adquisitivo, 2025.');
    });
  })();

  // =============================================================
  // Concertada y privada
  // =============================================================
  (function () {
    var CFG = UI.CFG, MIA = UI.MIA;
    UI.cifra('redesPublicaMes', eur(CFG.sueldo + CFG.destino + CFG.especifico));
    UI.cifra('redesConcertadaMes', eur(X.concertada.salario + X.concertada.autonomico));
    UI.cifra('redesPrivadaMes', eur(X.privada.base + X.privada.dedicacion));
    UI.cifra('redesPublicaAnio', eur(r2(MIA.fijo * 12 + MIA.pagaExtra * 2)));
    UI.cifra('redesPrivadaAnio', eur(X.privada.anual));
    UI.cifra('redesPrivadaGM', eur(X.privada.anualGradoMedio));
  })();

  // =============================================================
  // Poder adquisitivo
  // =============================================================
  (function () {
    var fig = $('#fig-poder'); if (!fig) return;
    var P = D.poderAdquisitivo, S = P.stes;
    var perdida = (1 - (1 + S.sueldos / 100) / (1 + S.precios / 100)) * 100;
    var recuperar = ((1 + S.precios / 100) / (1 + S.sueldos / 100) - 1) * 100;
    UI.barras($('.barras', fig), [
      { n: 'Precios', v: S.precios, clase: 'g1' },
      { n: 'Sueldos docentes', v: S.sueldos, clase: 's1' }
    ], { formato: function (v) { return '+' + pct(v, 1); }, unidad: ' entre ' + S.desde + ' y ' + S.hasta, maximo: 40 });
    $('#poder-dicho').textContent = 'Con esas cifras, el sueldo compra hoy un ' + pct(perdida, 1) + ' menos que en ' + S.desde + ', y recuperar lo perdido exigiría subirlo un ' + pct(recuperar, 1) + '.';
    UI.cifra('madrid2015', eur(P.madrid[2015], 2));
    UI.cifra('madrid2024', eur(P.madrid[2024], 2));
    UI.cifra('madridSubida', pct((P.madrid[2024] / P.madrid[2015] - 1) * 100, 1));
  })();
})();
