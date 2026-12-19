/*
  Mi nómina de profesor, euro a euro: cálculos
  ---------------------------------------------
  Funciona en el navegador (window.Calculo) y en Node (require).
  No toca la página: recibe datos y devuelve números.
*/
(function (raiz, fabrica) {
  var api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.Calculo = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Redondeo al céntimo
  function r2(x) { return Math.round(x * 100) / 100; }
  function suma(lista) { return lista.reduce(function (a, b) { return a + b; }, 0); }

  // Cuota de una escala progresiva: [[límite del tramo, tipo %], ...]; null = sin límite
  function cuota(base, escala) {
    if (base <= 0) return 0;
    var c = 0, prev = 0;
    for (var i = 0; i < escala.length; i++) {
      var lim = escala[i][0] === null ? Infinity : escala[i][0], tipo = escala[i][1];
      if (base <= lim) return c + (base - prev) * tipo / 100;
      c += (lim - prev) * tipo / 100; prev = lim;
    }
    return c;
  }

  // Cotización redondeada al céntimo, con aritmética de céntimos enteros
  function cotiza(base, pct) {
    return Math.round(Math.round(base * 100) * Math.round(pct * 100) / 10000) / 100;
  }

  // Reducción por obtención de rendimientos del trabajo (art. 20 LIRPF)
  function reduccionTrabajo(rnt, R) {
    if (rnt <= R.hasta) return R.maxima;
    if (rnt <= R.tramo2) return R.maxima - R.pendiente1 * (rnt - R.hasta);
    if (rnt < R.fin) return R.base2 - R.pendiente2 * (rnt - R.tramo2);
    return 0;
  }

  // IRPF anual del caso tipo (soltero, sin hijos, menor de 65 años, sin deducciones)
  // en una comunidad de régimen común. Por defecto resta un 6,5 % de cotizaciones,
  // como el informe del Consejo General de Economistas.
  function irpfComun(bruto, ccaa, I, cotizaciones) {
    var cot = cotizaciones === undefined ? bruto * I.cotizacionCasoTipo : cotizaciones;
    var rnt = bruto - cot;
    var base = Math.max(0, rnt - I.gastos - reduccionTrabajo(rnt, I.reduccion));
    var estatal = Math.max(0, cuota(base, I.estatal) - cuota(I.minimoEstatal, I.estatal));
    var autonomica = Math.max(0, cuota(base, ccaa.escala) - cuota(ccaa.minimo, ccaa.escala));
    return estatal + autonomica;
  }

  // IRPF del caso tipo en el País Vasco: bonificación del trabajo y minoración de cuota
  function irpfPaisVasco(bruto, I) {
    var PV = I.paisVasco, B = PV.bonificacion;
    var dif = bruto * (1 - I.cotizacionCasoTipo);
    var bonif = dif <= B.hasta ? B.maxima : (dif <= B.tramoHasta ? B.maxima - B.pendiente * (dif - B.hasta) : B.minima);
    return Math.max(0, cuota(Math.max(0, dif - bonif), PV.escala) - PV.minoracion);
  }

  // Tipo de retención del caso tipo, según el algoritmo de la AEAT para 2026.
  // El tipo se trunca en el segundo decimal (función TRUNCAR del algoritmo).
  function retencion(bruto, cotizaciones, I) {
    var R = I.retencion;
    var cot = cotizaciones === undefined ? bruto * I.cotizacionCasoTipo : cotizaciones;
    var rnt = bruto - cot;
    var base = Math.max(0, rnt - I.gastos - reduccionTrabajo(rnt, I.reduccion));
    var c = Math.max(0, cuota(base, R.escala) - cuota(I.minimoEstatal, R.escala));
    if (bruto <= R.limiteHasta) c = Math.min(c, Math.max(0, (bruto - R.minimoExcluido) * R.limiteTipo));
    var exacto = bruto > 0 ? c / bruto * 100 : 0;
    var tipo = Math.floor(exacto * 100 + 1e-7) / 100;
    return { tipo: tipo, exacto: exacto, importe: r2(bruto * tipo / 100) };
  }

  function comunidad(I, nombre) {
    for (var i = 0; i < I.ccaa.length; i++) if (I.ccaa[i].nombre === nombre) return I.ccaa[i];
    return null;
  }

  /*
    Nómina de un año completo. c = {
      sueldo, sueldoExtra, destino, especifico,
      trienios (número), trienio, trienioExtra,
      sexenios (importe mensual acumulado), cargo (importe mensual),
      otros12 (importe mensual que se cobra en doce pagas y no entra en las extra),
      tutoria (módulo mensual), tutoriaMeses (12 valores)
    }
    Las pagas de junio y diciembre suman el sueldo y los trienios de paga extra,
    el complemento de destino y una mensualidad del complemento específico con
    sus componentes de formación (sexenios) y de cargo.
    Las cotizaciones son las de un interino del Régimen General.
  */
  function nomina(c, D) {
    var tri = c.trienios || 0;
    var compEspecifico = c.especifico + (c.sexenios || 0) + (c.cargo || 0);
    var fijo = r2(c.sueldo + tri * (c.trienio || 0) + c.destino + compEspecifico + (c.otros12 || 0));
    var pagaExtra = r2(c.sueldoExtra + tri * (c.trienioExtra || 0) + c.destino + compEspecifico);
    var prorrata = r2(pagaExtra * 2 / 12);
    var tut = c.tutoria || 0;
    var veces = c.tutoriaMeses || [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    var cot = D.cotizacion;

    var meses = veces.map(function (v) {
      var ordinaria = r2(fijo + v * tut);
      var base = Math.min(r2(ordinaria + prorrata), cot.baseMaxima);
      return {
        veces: v, ordinaria: ordinaria, base: base,
        trabajador: cot.trabajador.map(function (t) { return cotiza(base, t.tipo); }),
        empresa: cot.empresa.map(function (t) { return cotiza(base, t.tipo); })
      };
    });

    var bruto = r2(suma(meses.map(function (m) { return m.ordinaria; })) + 2 * pagaExtra);
    var trabConcepto = cot.trabajador.map(function (t, i) { return r2(suma(meses.map(function (m) { return m.trabajador[i]; }))); });
    var empConcepto = cot.empresa.map(function (t, i) { return r2(suma(meses.map(function (m) { return m.empresa[i]; }))); });
    var ssTrab = r2(suma(trabConcepto)), ssEmp = r2(suma(empConcepto));

    var ret = retencion(bruto, ssTrab, D.irpf);
    var retMeses = meses.map(function (m) { return r2(m.ordinaria * ret.tipo / 100); });
    var retExtra = r2(pagaExtra * ret.tipo / 100);
    var retAnual = r2(suma(retMeses) + 2 * retExtra);

    // Para el IRPF se restan las cotizaciones como un 6,5 % del bruto, con el tope de la base máxima
    var cotIrpf = Math.min(bruto, cot.baseMaxima * 12) * D.irpf.cotizacionCasoTipo;
    var irpf = r2(irpfComun(bruto, comunidad(D.irpf, 'Madrid'), D.irpf, cotIrpf));
    var netoNominas = r2(bruto - ssTrab - retAnual);
    var devolucion = r2(retAnual - irpf);

    // Un mes normal: el primero con la tutoría una vez
    var iNormal = veces.indexOf(1); if (iNormal < 0) iNormal = 0;
    var mn = meses[iNormal];
    var ssTrabMes = r2(suma(mn.trabajador)), ssEmpMes = r2(suma(mn.empresa));

    return {
      fijo: fijo, pagaExtra: pagaExtra, prorrata: prorrata, meses: meses,
      tutoriaAnual: r2(suma(veces) * tut),
      bruto: bruto, trabConcepto: trabConcepto, empConcepto: empConcepto,
      ssTrab: ssTrab, ssEmp: ssEmp,
      retencion: ret, retMeses: retMeses, retExtra: retExtra, retAnual: retAnual,
      irpf: irpf, netoNominas: netoNominas, devolucion: devolucion,
      netoAnual: r2(netoNominas + devolucion), netoExtra: r2(pagaExtra - retExtra),
      coste: r2(bruto + ssEmp),
      mes: {
        bruto: mn.ordinaria, base: mn.base, ss: ssTrabMes, ssConcepto: mn.trabajador,
        irpf: retMeses[iNormal], neto: r2(mn.ordinaria - ssTrabMes - retMeses[iNormal]),
        ssAdmin: ssEmpMes, ssAdminConcepto: mn.empresa, coste: r2(mn.ordinaria + ssEmpMes)
      }
    };
  }

  // Mi caso: profesor de Secundaria interino, tutor, sin trienios, sexenios ni cargo
  function configMia(D) {
    var n = D.nomina;
    return {
      sueldo: n.sueldo, sueldoExtra: n.sueldoExtra, destino: n.destino, especifico: n.especifico,
      trienios: 0, trienio: 0, trienioExtra: 0, sexenios: 0, cargo: 0, otros12: 0,
      tutoria: n.tutoria, tutoriaMeses: n.tutoriaMeses
    };
  }

  // Aplica una subida porcentual a todas las cuantías, redondeando cada una al céntimo
  function subir(c, pct) {
    var f = 1 + pct / 100, s = {};
    Object.keys(c).forEach(function (k) { s[k] = c[k]; });
    ['sueldo', 'sueldoExtra', 'destino', 'especifico', 'trienio', 'trienioExtra', 'sexenios', 'cargo', 'tutoria'].forEach(function (k) {
      if (typeof s[k] === 'number') s[k] = r2(s[k] * f);
    });
    return s;
  }

  function cuerpo(D, id) {
    for (var i = 0; i < D.cuerpos.length; i++) if (D.cuerpos[i].id === id) return D.cuerpos[i];
    return D.cuerpos[0];
  }
  function numTrienios(anios) { return Math.floor(anios / 3); }
  function numSexenios(anios, D) { return Math.min(D.sexenios.length, Math.floor(anios / 6)); }
  function importeSexenios(n, D) { return r2(suma(D.sexenios.slice(0, n))); }

  // Componente de cargo al mes
  function importeCargo(D, cu, cargo, alumnos) {
    var K = D.cargos;
    var dir = Math.min(r2(K.direccionFijo + K.porAlumno * (alumnos || 0)), K.tope);
    if (cargo === 'direccion') return dir;
    if (cargo === 'equipo') return r2(dir * (cu.tipoCentro === 'colegio' ? K.equipoColegio : K.equipoInstituto));
    if (cargo === 'adjunta') return K.adjunta;
    if (/^dep[0-3]$/.test(cargo)) return K.departamento[+cargo.charAt(3)][1];
    if (cargo === 'inspector') return K.inspector;
    if (cargo === 'inspectorJefe') return K.inspectorJefeDistrito;
    return 0;
  }

  // Configuración de cualquier docente: o = { cuerpo, anios, sexenios, tutoria, cargo, alumnos }
  function configDocente(D, o) {
    var cu = cuerpo(D, o.cuerpo);
    var nsex = o.sexenios ? numSexenios(o.anios, D) : 0;
    return {
      sueldo: cu.sueldo, sueldoExtra: cu.sueldoExtra, destino: cu.destino, especifico: cu.especifico,
      trienios: numTrienios(o.anios), trienio: cu.trienio, trienioExtra: cu.trienioExtra,
      sexenios: importeSexenios(nsex, D), cargo: importeCargo(D, cu, o.cargo, o.alumnos), otros12: 0,
      tutoria: o.tutoria ? cu.tutoria : 0, tutoriaMeses: D.nomina.tutoriaMeses
    };
  }

  /*
    Sueldo neto estimado de un profesor de Secundaria en cada comunidad, con los
    años de servicio de D.aniosCcaa2026. Parte del sueldo mensual sin pagas extra
    (D.sueldoCcaa2026) y supone pagas extra como las de Madrid: catorce veces el
    sueldo del mes menos la rebaja del sueldo y los trienios de paga extra, que
    son estatales e iguales en toda España. Resta las cotizaciones de un interino
    del Régimen General y el IRPF del caso tipo de cada comunidad. Deja fuera
    Navarra, cuyo IRPF foral no calculo, y Ceuta y Melilla, con una deducción
    del 60 % y complementos de residencia.
  */
  function comparativaCcaa(D) {
    var cu = cuerpo(D, 'secundaria'), nt = numTrienios(D.aniosCcaa2026);
    var rebaja = r2(2 * (cu.sueldo - cu.sueldoExtra) + 2 * nt * (cu.trienio - cu.trienioExtra));
    var tipoSS = suma(D.cotizacion.trabajador.map(function (t) { return t.tipo; })) / 100;
    return D.sueldoCcaa2026.filter(function (f) { return f[0] !== 'Navarra' && f[0] !== 'Ceuta y Melilla'; }).map(function (f) {
      var bruto = r2(14 * f[1] - rebaja), ss = r2(bruto * tipoSS);
      var irpf = r2(f[0] === 'País Vasco' ? irpfPaisVasco(bruto, D.irpf) : irpfComun(bruto, comunidad(D.irpf, f[0]), D.irpf));
      return { nombre: f[0], mes: f[1], bruto: bruto, ss: ss, irpf: irpf, neto: r2(bruto - ss - irpf) };
    });
  }

  // Reparto de 100 casillas proporcional a unos valores (método del mayor resto)
  function reparto100(valores) {
    var total = suma(valores);
    var exactos = valores.map(function (v) { return v / total * 100; });
    var base = exactos.map(Math.floor);
    var resto = 100 - suma(base);
    var orden = exactos.map(function (e, i) { return [e - Math.floor(e), i]; }).sort(function (a, b) { return b[0] - a[0]; });
    for (var k = 0; k < resto; k++) base[orden[k][1]]++;
    return base;
  }

  return {
    r2: r2, suma: suma, cuota: cuota, cotiza: cotiza, irpfComun: irpfComun, irpfPaisVasco: irpfPaisVasco,
    retencion: retencion, comunidad: comunidad, nomina: nomina, configMia: configMia, subir: subir,
    cuerpo: cuerpo, numTrienios: numTrienios, numSexenios: numSexenios, importeSexenios: importeSexenios,
    importeCargo: importeCargo, configDocente: configDocente, reparto100: reparto100, comparativaCcaa: comparativaCcaa
  };
}));
