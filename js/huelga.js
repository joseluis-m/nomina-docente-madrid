/* La huelga, con las cifras de cada parte */
(function () {
  'use strict';
  var D = window.DATOS, UI = window.UI;
  if (!UI) return;
  var $ = UI.$, el = UI.el, eur = UI.eur, pct = UI.pct, fmt = UI.fmt, NB = UI.NB;
  var H = D.huelga, K = UI.ccaa;

  // Las cuentas de cada cifra
  (function () {
    var S = D.poderAdquisitivo.stes;
    UI.cifra('perdidaReal', pct((1 - (1 + S.sueldos / 100) / (1 + S.precios / 100)) * 100, 1));
    UI.cifra('subidaNecesaria', pct(((1 + S.precios / 100) / (1 + S.sueldos / 100) - 1) * 100, 1));
    var pv = K.filas.filter(function (f) { return f.nombre === 'País Vasco'; })[0];
    var pvMes = D.sueldoCcaa2026.filter(function (f) { return f[0] === 'País Vasco'; })[0][1];
    UI.cifra('pvMes', eur(pvMes - K.mad.mes));
    UI.cifra('pvNeto', eur(pv.neto - K.mad.neto));
    UI.cifra('pvNetoMes', eur((pv.neto - K.mad.neto) / 12));
    UI.cifra('mediaNeto', eur(K.difNeto));
    UI.cifra('rankBruto', K.rankMes + '.ª de ' + K.totalMes);
    UI.cifra('rankNeto', K.rankNeto + '.ª de ' + K.totalNeto);
    UI.cifra('mediaMes', eur(K.mediaMes - K.mad.mes));
    var tipoEmpresa = D.cotizacion.empresa.reduce(function (a, t) { return a + t.tipo; }, 0);
    UI.cifra('tipoEmpresa', pct(tipoEmpresa, 2));
    UI.cifra('docentes', fmt(H.docentes));
    function millones(pagas, conCot) { return H.subidaMensual * pagas * H.docentes * (conCot ? 1 + tipoEmpresa / 100 : 1) / 1e6; }
    UI.cifra('coste12', fmt(millones(12, true)));
    UI.cifra('coste14', fmt(millones(14, true)));
    UI.cifra('bruto12', fmt(millones(12, false)));
    UI.cifra('bruto14', fmt(millones(14, false)));
    UI.cifra('menosClases', pct(2 / 19 * 100, 1));
    UI.cifra('masProfes', pct((19 / 17 - 1) * 100, 1));
    UI.cifra('masProfes18', pct((18 / 17 - 1) * 100, 1));
  })();

  // Qué supondría cada propuesta en mi nómina
  (function () {
    var fig = $('#fig-propuestas'); if (!fig) return;
    var esc = UI.pintarEscenarios($('.barras', fig));
    var tb = $('#tabla-propuestas tbody');
    esc.forEach(function (e) {
      var tr = el('tr');
      tr.appendChild(UI.cabFila(e.n));
      tr.appendChild(el('td', 'num', '+' + eur(e.bruto)));
      tr.appendChild(el('td', 'num', '+' + eur(e.neto)));
      tr.appendChild(el('td', 'num', '+' + eur(e.coste)));
      tb.appendChild(tr);
    });
  })();
})();
