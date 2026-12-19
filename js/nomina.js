/* La nómina, línea a línea */
(function () {
  'use strict';
  var D = window.DATOS, C = window.Calculo, UI = window.UI;
  if (!UI) return;
  var $ = UI.$, $$ = UI.$$, el = UI.el, eur = UI.eur, pct = UI.pct, fmt = UI.fmt, r2 = UI.r2, NB = UI.NB;
  var CFG = UI.CFG, MIA = UI.MIA, MES = MIA.mes;
  var TIPO_RET = pct(MIA.retencion.tipo, 2);

  UI.cifra('devolucion', eur(MIA.devolucion));
  UI.cifra('ipcNov', pct(D.subidas.ipcNoviembre2026, 1));

  // =============================================================
  // La nómina
  // =============================================================
  var COBRO = [
    ['Sueldo', CFG.sueldo, 'La parte básica. Depende del grupo de clasificación, y el profesorado de Secundaria está en el A1, el más alto de la función pública. La fija el Estado cada año y es la misma para cualquier funcionario A1 de España. La de 2026 incluye las subidas del 2,5' + NB + '% y del 1,5' + NB + '% aprobadas en diciembre de 2025.'],
    ['Complemento de destino', CFG.destino, 'Depende del nivel del puesto, que en Secundaria es el 24. Su cuantía la publica cada año la Comunidad de Madrid en su orden de nóminas.'],
    ['Complemento específico general docente', CFG.especifico, 'Paga las características propias del puesto docente. Lo fija cada comunidad autónoma, y por eso es la parte que más cambia de una región a otra.'],
    ['Productividad por tutoría', CFG.tutoria, 'La cobro por ser tutor de 1.º de ASIR. Solo se cobra mientras se ejerce la tutoría: de septiembre a junio, doble en septiembre y en junio, y nada en julio y agosto. Este curso empezó a llegar en noviembre, con los atrasos de septiembre y octubre.']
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
      if (muestra) t.appendChild(UI.sw(muestra));
      t.appendChild(document.createTextNode(texto));
      r.appendChild(t); r.appendChild(el('span', 'num', eur(v, 2)));
      return r;
    }
    function cotizaciones(lista, importes) {
      return lista.map(function (t, i) { return { n: t.nombre, pct: fmt(t.tipo, 2) + NB + '%', v: importes[i], txt: t.texto }; });
    }
    function pintar(p) {
      var anio = p === 'anio', d = UI.reparto(anio ? 'anio' : 'mes'), k = 'n' + p + '-';
      doc.textContent = '';
      var cab = el('div', 'nomina-cab');
      var s1 = el('span'); s1.appendChild(el('strong', null, 'Profesores de Enseñanza Secundaria')); cab.appendChild(s1);
      ['Grupo A1, nivel 24', 'Funcionario interino', 'Tutor de 1.º de ASIR', anio ? 'Año 2026 completo' : 'Un mes normal de 2026'].forEach(function (t) { cab.appendChild(el('span', null, t)); });
      doc.appendChild(cab);

      var cobro = anio ? [
        { n: 'Doce mensualidades', v: r2(MIA.fijo * 12), txt: 'Las doce nóminas del año sin la tutoría, de ' + eur(MIA.fijo, 2) + ' cada una: ' + eur(CFG.sueldo * 12, 2) + ' de sueldo, ' + eur(CFG.destino * 12, 2) + ' de complemento de destino y ' + eur(CFG.especifico * 12, 2) + ' de complemento específico.' },
        { n: 'Productividad por tutoría', v: MIA.tutoriaAnual, txt: 'Un año entero como tutor: de septiembre a junio, con septiembre y junio dobles, son doce veces ' + eur(CFG.tutoria, 2) + '. No entra en las pagas extra.' },
        { n: 'Paga extra de junio', v: MIA.pagaExtra, txt: 'Suma el sueldo que la norma fija para las pagas extra, más bajo que el mensual (' + eur(CFG.sueldoExtra, 2) + '), el complemento de destino (' + eur(CFG.destino, 2) + ') y una mensualidad del complemento específico (' + eur(CFG.especifico, 2) + '). No lleva cotizaciones aparte: se pagan repartidas entre las doce mensualidades.' },
        { n: 'Paga extra de diciembre', v: MIA.pagaExtra, txt: 'Igual que la de junio.' }
      ] : COBRO.map(function (l) { return { n: l[0], v: l[1], txt: l[2] }; });

      var desc = cotizaciones(D.cotizacion.trabajador, anio ? MIA.trabConcepto : MES.ssConcepto);
      desc.push(anio
        ? { n: 'IRPF', pct: TIPO_RET, etq: 'caso tipo', v: MIA.retAnual, txt: 'La misma retención del ' + TIPO_RET + ' en los catorce pagos del año: ' + eur(MES.irpf, 2) + ' en un mes normal, algo más en septiembre y junio por la tutoría doble, algo menos en julio y agosto, y ' + eur(MIA.retExtra, 2) + ' en cada paga extra.' }
        : { n: 'IRPF', pct: TIPO_RET, etq: 'caso tipo', v: MES.irpf, txt: 'No publico mi retención, que depende de mi situación personal. Esta es la de un caso tipo, una persona soltera, sin hijos y menor de 65 años que cobrara este sueldo todo el año, según el algoritmo de la Agencia Tributaria para 2026. Es la misma en las quince comunidades de régimen común; la escala de cada comunidad se nota después, en la declaración.' });

      var cols = el('div', 'cols');
      cols.appendChild(bloque('col', 'Lo que cobro', cobro, 'Sueldo bruto', d.bruto, k + 'cobro'));
      cols.appendChild(bloque('col', 'Lo que me descuentan', desc, 'Descuentos', r2(d.ss + (anio ? MIA.retAnual : MES.irpf)), k + 'desc'));
      doc.appendChild(cols);

      if (anio) {
        doc.appendChild(resultado('paso-n', null, 'Neto cobrado en los catorce pagos', MIA.netoNominas));
        doc.appendChild(bloque('bloque', 'La declaración de la renta del caso tipo', [
          { n: 'Ya retenido en las nóminas', v: MIA.retAnual, txt: 'Lo que se fue adelantando en los catorce pagos del año.' },
          { n: 'IRPF del año en Madrid', etq: 'caso tipo', v: MIA.irpf, txt: 'Lo que le corresponde pagar al caso tipo por el año completo. Aquí sí cuenta la escala de cada comunidad, y la de Madrid es más baja que la que se usa para calcular las retenciones.' }
        ], MIA.devolucion >= 0 ? 'Sale a devolver' : 'Sale a pagar', Math.abs(MIA.devolucion), k + 'decl'));
        doc.appendChild(resultado('neto', 's1', 'Neto del año, hecha la declaración', MIA.netoAnual));
      } else {
        doc.appendChild(resultado('neto', 's1', 'Neto que llegaría a mi cuenta', MES.neto));
      }
      doc.appendChild(bloque('bloque', 'Lo que paga además la Administración', cotizaciones(D.cotizacion.empresa, anio ? MIA.empConcepto : MES.ssAdminConcepto), 'Cotizaciones de la Administración', d.ssAdmin, k + 'admin'));
      doc.appendChild(resultado(null, null, anio ? 'Lo que cuesta mi puesto al año' : 'Lo que cuesta mi puesto al mes', d.coste));

      nota.textContent = anio
        ? 'La declaración se presenta al año siguiente, así que la devolución llega más tarde que las nóminas. Repartido entre doce meses, el neto del año equivale a ' + eur(MIA.netoAnual / 12, 2) + ' al mes.'
        : 'En junio y diciembre llega además una paga extra de ' + eur(MIA.pagaExtra, 2) + ' brutos, ' + eur(MIA.netoExtra, 2) + ' netos. La base de cotización del mes es de ' + eur(MES.base, 2) + ', porque suma la parte proporcional de las pagas extra.';
      sincronizar();
    }
    abrirTodo.addEventListener('click', function () {
      var si = $$('.linea[aria-expanded="false"]', doc).length > 0;
      $$('.linea', doc).forEach(function (b) { abrir(b, si); });
      sincronizar();
    });
    UI.selector('nomina', 'mes', pintar);
  })();

  // =============================================================
  // Los catorce cobros
  // =============================================================
  (function () {
    var fig = $('#fig-cobros'); if (!fig) return;
    var MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    var cols = [];
    MIA.meses.forEach(function (m, i) {
      var ss = r2(m.trabajador.reduce(function (a, b) { return a + b; }, 0)), irpf = MIA.retMeses[i];
      cols.push({ n: MESES[i].slice(0, 3), corto: MESES[i].charAt(0), largo: 'Nómina de ' + MESES[i].toLowerCase(), bruto: m.ordinaria, partes: [['A mi cuenta', r2(m.ordinaria - ss - irpf), 's1'], ['Retención de IRPF', irpf, 's2'], ['Mi cotización', ss, 's3']] });
      if (i === 5 || i === 11) {
        cols.push({ n: 'Extra', corto: 'Ex.', largo: 'Paga extra de ' + MESES[i].toLowerCase(), destacada: true, bruto: MIA.pagaExtra, partes: [['A mi cuenta', MIA.netoExtra, 's1'], ['Retención de IRPF', MIA.retExtra, 's2'], ['Mi cotización', 0, 's3']] });
      }
    });
    UI.columnas($('#cobros-graf'), cols);
    UI.vistaTabla(fig, function () {
      var filas = cols.map(function (c) {
        return { celdas: [c.largo, eur(c.bruto, 2), eur(c.partes[2][1], 2), eur(c.partes[1][1], 2), eur(c.partes[0][1], 2)] };
      });
      filas.push({ total: true, celdas: ['Total del año', eur(MIA.bruto, 2), eur(MIA.ssTrab, 2), eur(MIA.retAnual, 2), eur(MIA.netoNominas, 2)] });
      return UI.tabla(['Pago', 'Bruto', 'Mi cotización', 'Retención de IRPF', 'A mi cuenta'], filas, 'Además, la declaración de la renta del caso tipo devolvería ' + eur(MIA.devolucion, 2) + '.');
    });
  })();

  // =============================================================
  // Lo que viene
  // =============================================================
  (function () {
    var tb = $('#tabla-subidas tbody'); if (!tb) return;
    var S05 = C.nomina(C.subir(CFG, D.subidas.adicional2026), D);
    var S27 = C.nomina(C.subir(C.subir(CFG, D.subidas.adicional2026), D.subidas.maximo2027), D);
    [
      ['2026, lo que cobro hoy', MIA, false],
      ['2026 con el 0,5' + NB + '% pendiente', S05, true],
      ['2027 con la subida del 4,5' + NB + '%', S27, true]
    ].forEach(function (f) {
      var tr = el('tr'), td = UI.cabFila(f[0]);
      if (f[2]) td.appendChild(el('small', 'etq', 'estimación'));
      tr.appendChild(td);
      tr.appendChild(el('td', 'num', eur(f[1].mes.bruto, 2)));
      tr.appendChild(el('td', 'num', eur(f[1].bruto, 2)));
      tr.appendChild(el('td', 'num', eur(f[1].netoAnual, 2)));
      tb.appendChild(tr);
    });
  })();
})();
