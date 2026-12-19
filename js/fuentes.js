/* Fuentes y método: descargas y cita */
(function () {
  'use strict';
  var D = window.DATOS, C = window.Calculo, UI = window.UI;
  if (!UI) return;
  var $ = UI.$, $$ = UI.$$, r2 = UI.r2, fmt = UI.fmt, pct = UI.pct;
  var CFG = UI.CFG, MIA = UI.MIA, MES = MIA.mes;

  UI.cifra('tipoRet', pct(MIA.retencion.tipo, 2));
  UI.cifra('tipoRetExacto', pct(MIA.retencion.exacto, 3));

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
      var mad = C.irpfComun(MIA.bruto, C.comunidad(D.irpf, 'Madrid'), D.irpf);
      var f = [['comunidad', 'IRPF del caso tipo con ' + fmt(MIA.bruto, 2) + ' euros (2026)', 'diferencia con Madrid', 'nota']];
      D.irpf.ccaa.map(function (c) { return [c.nombre, r2(C.irpfComun(MIA.bruto, c, D.irpf)), c.nota || '']; })
        .sort(function (a, b) { return a[1] - b[1]; })
        .forEach(function (x) { f.push([x[0], x[1], r2(x[1] - mad), x[2]]); });
      var pv = r2(C.irpfPaisVasco(MIA.bruto, D.irpf));
      f.push(['País Vasco (régimen foral)', pv, r2(pv - mad), 'Bizkaia; Álava y Gipuzkoa dan lo mismo']);
      descargar('irpf-por-comunidad-2026.csv', csv(f), 'text/csv;charset=utf-8');
    },
    ccaa: function () {
      var f = [['comunidad', 'bruto al mes con ' + D.aniosCcaa2026 + ' años (UGT 2026)', 'bruto al año (estimación)', 'cotizaciones', 'IRPF del caso tipo', 'neto al año (estimación)']];
      UI.ccaa.filas.slice().sort(function (a, b) { return b.neto - a.neto; }).forEach(function (x) { f.push([x.nombre, x.mes, x.bruto, x.ss, x.irpf, x.neto]); });
      descargar('sueldo-neto-por-comunidad-2026.csv', csv(f), 'text/csv;charset=utf-8');
    },
    todo: function () {
      var resumen = {
        fuente: 'https://joseluis-m.github.io/nomina-docente-madrid/', licencia: 'CC BY 4.0', comprobado: D.comprobado,
        miNomina: { mesNormal: MES, anio: { bruto: MIA.bruto, cotizacionesTrabajador: MIA.ssTrab, retencion: MIA.retAnual, tipoRetencion: MIA.retencion.tipo, irpfMadrid: MIA.irpf, devolucion: MIA.devolucion, netoAnual: MIA.netoAnual, cotizacionesAdministracion: MIA.ssEmp, coste: MIA.coste } },
        comunidades: UI.ccaa.filas,
        datos: D
      };
      descargar('nomina-docente-madrid.json', JSON.stringify(resumen, null, 2), 'application/json');
    }
  };
  $$('[data-descarga]').forEach(function (b) { b.addEventListener('click', function () { acciones[b.dataset.descarga](); }); });

  var cita = $('#cita');
  if (cita) {
    cita.textContent = '«Mi nómina de profesor, euro a euro», de joseluis-m, https://joseluis-m.github.io/nomina-docente-madrid/, con licencia CC BY 4.0. Datos comprobados el ' + D.comprobadoTexto + '.';
    $('#copiar-cita').addEventListener('click', function () { UI.copiar(cita.textContent, this, 'Cita copiada'); });
  }
})();
