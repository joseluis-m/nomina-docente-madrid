/* Mi jornada */
(function () {
  'use strict';
  var D = window.DATOS, UI = window.UI;
  if (!UI) return;
  var $ = UI.$, $$ = UI.$$, el = UI.el, fmt = UI.fmt, NB = UI.NB;

  // La semana
  UI.barraSemana($('#semana-barra'));

  // =============================================================
  // El horario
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
          (function (a, d, celda) {
            UI.conTip(celda, function () { return [a.tipo === 'clase' ? 'Clase de ' + a.corto : a.corto, [a.nombre + (a.grupo ? ', ' + a.grupo + ' (' + D.horario.alumnos[a.grupo] + ' alumnos)' : ''), d + ', de ' + tramo.inicio + ' a ' + tramo.fin]]; });
          })(a, H.dias[j], td);
        }
        fila.appendChild(td);
      });
      tb.appendChild(fila);
    });
    t.appendChild(tb);
  })();

  // =============================================================
  // Clases a la semana
  // =============================================================
  (function () {
    var fig = $('#fig-lectivas'); if (!fig) return;
    var mio = D.lectivas.filter(function (f) { return f.mio; })[0].valor;
    function unidad(f) { return f.valor + NB + (f.unidad === 'h' ? 'horas' : 'periodos'); }
    var filas = D.lectivas.map(function (f) {
      var dif = f.valor - mio;
      return { n: f.nombre, v: f.valor, destacada: !!f.mio, clase: f.mio ? 's1' : (f.unidad === 'h' ? 'g1' : 'g2'), _f: f,
        extras: f.mio ? ['Periodos de 55 minutos: ' + UI.hm(f.valor * 55) + ' de clase'] : [(dif > 0 ? dif + ' más' : dif < 0 ? -dif + ' menos' : 'Igual') + ' que mi horario actual', f.unidad === 'h' ? 'Horas lectivas según el convenio' : 'Periodos de al menos 55 minutos'] };
    });
    UI.barras($('.barras', fig), filas, { formato: function (v) { return String(v); }, leer: function (v) { return v + ' a la semana'; }, maximo: 27 });
    $$('.fila', fig).forEach(function (n) {
      var f = filas.filter(function (x) { return x.n === n.dataset.k; })[0];
      n.querySelector('.valor').textContent = unidad(f._f);
      n._tip = [unidad(f._f) + ' a la semana', [f.n].concat(f.extras)];
      n.setAttribute('aria-label', [f.n, unidad(f._f) + ' a la semana'].concat(f.extras).join(', '));
    });
    UI.vistaTabla(fig, function () {
      return UI.tabla(['Horario', 'Clases a la semana', 'Frente al mío'], D.lectivas.map(function (f) {
        return { destacada: f.mio, celdas: [f.nombre, unidad(f), f.mio ? '' : UI.signo(f.valor - mio)] };
      }));
    });
  })();

  // =============================================================
  // Horas de clase al año: España, OCDE y UE
  // =============================================================
  (function () {
    var fig = $('#fig-ocde-horas'); if (!fig) return;
    var X = D.contexto.ocdeHoras;
    function h(v) { return fmt(v) + NB + 'h'; }
    UI.puntos($('.puntos', fig), X.map(function (g) {
      return { n: g.nombre, puntos: [{ v: g.ue, clase: 'g2', nombre: 'Media de la UE' }, { v: g.ocde, clase: 'g1', nombre: 'Media de la OCDE' }, { v: g.espana, clase: 's1', nombre: 'España' }], valor: h(g.espana) };
    }), { min: 550, max: 900, marcas: [600, 700, 800, 900], formato: h });
    UI.vistaTabla(fig, function () {
      return UI.tabla(['Etapa', 'España', 'Media OCDE', 'Media UE'], X.map(function (g) { return { celdas: [g.nombre, h(g.espana), h(g.ocde), h(g.ue)] }; }), 'Horas lectivas netas reglamentarias al año, curso 2024-2025.');
    });
  })();

  // =============================================================
  // Horas que dicen trabajar
  // =============================================================
  (function () {
    var fig = $('#fig-piaac'); if (!fig) return;
    var P = D.contexto.piaac;
    function h(v) { return fmt(v, v % 1 ? 1 : 0) + NB + 'h'; }
    UI.cifra('piaacDocentes', fmt(P.espanaDocentes, P.espanaDocentes % 1 ? 1 : 0));
    UI.cifra('piaacTitulados', fmt(P.espanaTitulados, 1));
    var filas = [
      { n: 'Docentes en España', v: P.espanaDocentes, destacada: true },
      { n: 'Otros titulados en España', v: P.espanaTitulados, clase: 'g2' },
      { n: 'Docentes, media de la OCDE', v: P.ocdeDocentes, clase: 'g1' },
      { n: 'Otros titulados, media de la OCDE', v: P.ocdeTitulados, clase: 'g2' }
    ];
    UI.barras($('.barras', fig), filas, { formato: h, unidad: ' a la semana', maximo: 45 });
    UI.vistaTabla(fig, function () {
      return UI.tabla(['Grupo', 'Horas a la semana'], filas.map(function (f) { return { destacada: f.destacada, celdas: [f.n, h(f.v)] }; }), 'Trabajadores a tiempo completo; otros titulados son los que tienen grado o máster. Encuesta PIAAC de 2023.');
    });
  })();
})();
