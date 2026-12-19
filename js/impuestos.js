/* Impuestos y cotizaciones */
(function () {
  'use strict';
  var D = window.DATOS, C = window.Calculo, UI = window.UI;
  if (!UI) return;
  var $ = UI.$, $$ = UI.$$, el = UI.el, eur = UI.eur, pct = UI.pct, fmt = UI.fmt, NB = UI.NB;
  var MIA = UI.MIA;
  var CUNA = (MIA.coste - MIA.netoAnual) / MIA.coste * 100;

  UI.cifra('cuna100', String(Math.round(CUNA)));
  UI.cifra('tipoRet', pct(MIA.retencion.tipo, 2));
  UI.cifra('tipoRetExacto', pct(MIA.retencion.exacto, 3));
  UI.cifra('difBrutoCcaa', fmt(Math.round(UI.ccaa.difBruto)));

  // =============================================================
  // A dónde va el coste
  // =============================================================
  (function () {
    var cont = $('#reparto-barra'); if (!cont) return;
    var partes = [['A mi cuenta', MIA.netoAnual, 's1'], ['IRPF del año, caso tipo', MIA.irpf, 's2'], ['Mi cotización', MIA.ssTrab, 's3']];
    UI.apilada(cont, [
      { texto: 'Mi sueldo bruto', partes: partes },
      { texto: 'Cotización de la Administración', partes: [['Cotización de la Administración', MIA.ssEmp, 's4']] }
    ], MIA.coste, { valor: function (v) { return eur(v); }, tip: function (v) { return eur(v, 2) + ' al año'; }, deTotal: 'del coste del puesto' });
    var tb = $('#tabla-reparto tbody');
    function fila(clase, muestra, nombre, v) {
      var tr = el('tr', clase), td = el('td');
      if (muestra) td.appendChild(UI.sw(muestra));
      td.appendChild(document.createTextNode(nombre)); tr.appendChild(td);
      tr.appendChild(el('td', 'num', eur(v, 2)));
      tr.appendChild(el('td', 'num parte', v === MIA.coste ? '100' + NB + '%' : pct(v / MIA.coste * 100, 1)));
      tb.appendChild(tr);
    }
    fila(null, 's1', 'A mi cuenta', MIA.netoAnual);
    fila(null, 's2', 'IRPF del año, caso tipo', MIA.irpf);
    fila(null, 's3', 'Mi cotización a la Seguridad Social', MIA.ssTrab);
    fila('sub', null, 'Mi sueldo bruto', MIA.bruto);
    fila(null, 's4', 'Cotización de la Administración', MIA.ssEmp);
    fila('total', null, 'Lo que cuesta mi puesto', MIA.coste);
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
    var pedido = parseFloat(new URLSearchParams(location.search).get('sueldo'));
    if (pedido >= 12000 && pedido <= 200000) bruto = pedido;
    rango.value = String(Math.round(Math.min(60000, Math.max(24000, bruto)) / 250) * 250);

    function fraseDeclaracion(dec) {
      if (Math.abs(dec) < 1) return 'la declaración saldría casi a cero';
      return dec < 0 ? 'recuperaría ' + eur(-dec) : 'tendría que pagar ' + eur(dec) + ' más';
    }
    function calcular() {
      var ret = C.retencion(bruto, undefined, D.irpf);
      // Con mi sueldo, lo que retienen de verdad las catorce nóminas, cada una redondeada al céntimo
      var retenido = Math.abs(bruto - MIA.bruto) < 0.5 ? MIA.retAnual : ret.importe;
      var filas = D.irpf.ccaa.map(function (c) { return { n: c.nombre, v: C.irpfComun(bruto, c, D.irpf), destacada: c.nombre === 'Madrid', nota: c.nota }; });
      filas.sort(function (a, b) { return a.v - b.v; });
      var mad = filas.filter(function (f) { return f.destacada; })[0];
      var otras = filas.filter(function (f) { return !f.destacada; });
      var media = otras.reduce(function (a, f) { return a + f.v; }, 0) / otras.length;
      var maxF = filas[filas.length - 1], pos = filas.indexOf(mad) + 1;
      filas.forEach(function (f) {
        var d = f.v - mad.v; f.dif = d; f.dec = f.v - retenido;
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
      t += ' La media de las otras catorce es de ' + eur(media) + ', ' + eur(Math.abs(media - mad.v)) + ' ' + (media >= mad.v ? 'más' : 'menos') + ' al año.';
      resumen.textContent = t;
      enNomina.textContent = 'En la nómina esa diferencia no se nota: la retención se calcula igual en las quince comunidades, y con ese sueldo sería de ' + eur(retenido) + ' al año, el ' + pct(ret.tipo, 2) + ' del bruto. La diferencia llega con la declaración. En Madrid este caso tipo ' + fraseDeclaracion(mad.dec) + ', y en ' + maxF.n + ', la comunidad que más cobra, ' + fraseDeclaracion(maxF.dec) + '.';
      var pv = C.irpfPaisVasco(bruto, D.irpf), difPv = pv - mad.v;
      foral.textContent = 'El País Vasco y Navarra tienen un régimen fiscal propio, el foral, y no aparecen en el gráfico. Con ese mismo sueldo, en el País Vasco el caso tipo pagaría ' + eur(pv) + ' de IRPF, ' + eur(Math.abs(difPv)) + ' ' + (difPv < 0 ? 'menos' : 'más') + ' que en Madrid; Bizkaia, Gipuzkoa y Álava dan el mismo resultado.';
      UI.barras($('.barras', fig), filas, { unidad: ' al año', conDif: true });
      atajos.forEach(function (b) { b.setAttribute('aria-pressed', String(Math.abs(parseFloat(b.dataset.v) - bruto) < 1)); });
      refrescar();
    }
    var refrescar = UI.vistaTabla(fig, function () {
      var mad = filasActuales.filter(function (f) { return f.destacada; })[0];
      return UI.tabla(['Comunidad', 'IRPF al año', 'Frente a Madrid', 'Declaración'], filasActuales.map(function (f) {
        return { destacada: f.destacada, celdas: [f.n, eur(f.v), f.destacada ? '' : UI.signo(f.v - mad.v) + NB + '€', UI.signo(f.dec) + NB + '€'] };
      }), 'La columna Declaración es lo que este caso tipo pagaría de más (+) o recuperaría (−) al hacer la declaración, después de las retenciones.');
    });
    var anuncio = $('#irpf-anuncio');
    function anunciar() { anuncio.textContent = resumen.textContent; }
    rango.addEventListener('input', function () { bruto = parseFloat(rango.value); calcular(); });
    rango.addEventListener('change', anunciar);
    atajos.forEach(function (b) {
      b.addEventListener('click', function () { bruto = parseFloat(b.dataset.v); rango.value = String(Math.round(bruto / 250) * 250); calcular(); anunciar(); });
    });
    $('#irpf-enlace').addEventListener('click', function () { UI.copiar(UI.urlBase() + '?sueldo=' + Math.round(bruto) + '#irpf', this, 'Enlace copiado'); });
    calcular();
  })();

  // =============================================================
  // La cuña fiscal, al mismo nivel de sueldo
  // =============================================================
  (function () {
    var fig = $('#fig-cuna'); if (!fig) return;
    var K = D.contexto.cuna, ratio = MIA.bruto / K.salarioMedioEspana * 100;
    function interpola(serie, x) {
      for (var i = 1; i < serie.length; i++) if (x <= serie[i][0]) {
        var t = (x - serie[i - 1][0]) / (serie[i][0] - serie[i - 1][0]); return serie[i - 1][1] + t * (serie[i][1] - serie[i - 1][1]);
      }
      return serie[serie.length - 1][1];
    }
    var espanaAqui = interpola(K.espana, ratio);
    UI.cifra('cunaMia', pct(CUNA, 1));
    UI.cifra('cunaRatio', fmt(ratio - 100) + NB + '%');
    UI.cifra('cunaEspana', pct(espanaAqui, 1));
    UI.cifra('salarioMedioOcde', eur(K.salarioMedioEspana));
    var cont = $('#cuna-graf');
    function dibujar() {
      UI.lineas(cont, [
        { nombre: 'España', clase: 'tinta', puntos: K.espana, conPuntos: true },
        { nombre: 'Media de la OCDE', clase: 'g1', puntos: K.ocde, conPuntos: true }
      ], {
        xMin: 55, xMax: 175, yMin: 0, yMax: 50, yPaso: 10, xMarcas: [67, 100, 167],
        formatoX: function (x) { return x + NB + '%'; }, formatoY: function (v) { return v + NB + '%'; },
        margenDer: 96, proporcion: 0.46, altoMin: 240, altoMax: 330,
        etiquetaFinal: function (s, v) { return s.nombre === 'España' ? 'España' : 'OCDE'; },
        marcas: [{ x: ratio, y: CUNA, clase: 's1', texto: 'Mi puesto, ' + pct(CUNA, 1) }],
        sigue: [67, 100, 167],
        tip: function (x, valor) { return [x + NB + '% del salario medio', ['España: ' + pct(valor(0), 1), 'Media de la OCDE: ' + pct(valor(1), 1)]]; },
        aria: 'Cuña fiscal según el nivel de sueldo. España: ' + K.espana.map(function (p) { return pct(p[1], 1) + ' al ' + p[0] + ' %'; }).join(', ') + '. Media de la OCDE: ' + K.ocde.map(function (p) { return pct(p[1], 1) + ' al ' + p[0] + ' %'; }).join(', ') + '. Mi puesto: ' + pct(CUNA, 1) + ' con un sueldo del ' + fmt(ratio) + ' % del salario medio.'
      });
    }
    dibujar(); UI.alRedimensionar(dibujar);
    UI.vistaTabla(fig, function () {
      var filas = K.espana.map(function (p, i) { return { celdas: [p[0] + NB + '% del salario medio', pct(p[1], 1), pct(K.ocde[i][1], 1)] }; });
      filas.splice(2, 0, { destacada: true, celdas: ['Mi puesto, ' + fmt(ratio) + NB + '% del salario medio de España', pct(CUNA, 1), ''] });
      return UI.tabla(['Sueldo', 'España', 'Media de la OCDE'], filas, 'Porcentaje del coste laboral que se llevan el IRPF y las cotizaciones de los dos lados. España y la OCDE, 2025; mi puesto, 2026.');
    });
  })();
})();
