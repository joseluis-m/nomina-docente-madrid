/*
  Mi nómina de profesor, euro a euro: los cálculos
  Recibe los datos y devuelve números y textos; no toca la página.
  Funciona en el navegador (window.Calculo) y en Node (require).
*/
(function (raiz, fabrica) {
  var api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.Calculo = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // ---------- Formato ----------
  var NB = '\u00a0';
  function fmt(n, dec) {
    var d = dec || 0, s = Math.abs(n).toFixed(d).split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (n < 0 && Math.abs(n) >= 0.5 * Math.pow(10, -d) ? '−' : '') + s.join(',');
  }
  function eur(n, dec) { return fmt(n, dec) + NB + '€'; }
  function pct(n, dec) { return fmt(n, dec) + NB + '%'; }
  function signo(n, dec) { return (n < 0 ? '−' : '+') + fmt(Math.abs(n), dec); }

  // ---------- Nómina, cotizaciones e IRPF ----------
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

  // Cuota de un concepto. La de accidentes se redondea en dos partes, como en la nómina
  function cuotaDe(base, t) {
    return t.partes ? r2(suma(t.partes.map(function (p) { return cotiza(base, p); }))) : cotiza(base, t.tipo);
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
        trabajador: cot.trabajador.map(function (t) { return cuotaDe(base, t); }),
        empresa: cot.empresa.map(function (t) { return cuotaDe(base, t); })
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

  // ---------- Comparaciones ----------
  /*
    Sueldo neto estimado de un profesor de Secundaria en cada comunidad, con los
    años de servicio de D.aniosComunidades. Supone pagas extra como las de Madrid:
    catorce veces el sueldo del mes menos la rebaja estatal del sueldo base y los
    trienios en las extras. Resta las cotizaciones y el IRPF de una persona soltera
    y sin hijos en cada comunidad. Faltan Navarra (IRPF foral propio) y Ceuta y
    Melilla (deducción del 60 % y complementos de residencia).
  */
  function netoComunidades(D) {
    var cu = cuerpo(D, 'secundaria'), nt = numTrienios(D.aniosComunidades);
    var rebaja = r2(2 * (cu.sueldo - cu.sueldoExtra) + 2 * nt * (cu.trienio - cu.trienioExtra));
    return D.comunidades.filter(function (f) { return f[0] !== 'Navarra' && f[0] !== 'Ceuta y Melilla'; }).map(function (f) {
      var bruto = r2(14 * f[1] - rebaja), ss = r2(bruto * D.irpf.cotizacionCasoTipo);
      return { nombre: f[0], mes: f[1], bruto: bruto, ss: ss, irpf: irpfDe(bruto, f[0], D), neto: r2(bruto - ss - irpfDe(bruto, f[0], D)) };
    });
  }
  function irpfDe(bruto, nombre, D) {
    return r2(nombre === 'País Vasco' ? irpfPaisVasco(bruto, D.irpf) : irpfComun(bruto, comunidad(D.irpf, nombre), D.irpf));
  }

  // El recibo de cualquier sueldo: contrato indefinido en una empresa, persona
  // soltera y sin hijos. Válido por debajo de la base máxima de cotización
  function reciboDe(bruto, nombre, D) {
    var P = D.cotizacion.privada, ssEmp = r2(bruto * P.empresa / 100), ss = r2(bruto * P.trabajador / 100), irpf = irpfDe(bruto, nombre, D);
    return { bruto: bruto, ssEmp: ssEmp, ss: ss, irpf: irpf, neto: r2(bruto - ss - irpf), coste: r2(bruto + ssEmp) };
  }

  // Lo que supondría cada propuesta en mi nómina, en euros más al año
  function escenarios(D) {
    var base = configMia(D), hoy = nomina(base, D);
    function con(n, quien, cambio) {
      var c = {}; Object.keys(base).forEach(function (k) { c[k] = base[k]; });
      var N = nomina(cambio(c), D);
      return { n: n, quien: quien, bruto: r2(N.bruto - hoy.bruto), neto: r2(N.netoAnual - hoy.netoAnual), coste: r2(N.coste - hoy.coste) };
    }
    function carrera(i) { return function (c) { c.otros12 = D.carrera.profesores[i] / 12; return c; }; }
    return [
      con('Subidas estatales ya aprobadas', 'Para todos, haya o no acuerdo', function (c) { return subir(subir(c, D.subidas.adicional2026), D.subidas.ano2027); }),
      con('Carrera profesional, primer grado', 'Consejería, con 6 años de servicio', carrera(0)),
      con('Carrera profesional, último grado', 'Consejería, con 36 años de servicio', carrera(5)),
      con('600' + NB + '€ más al mes', 'Convocantes, para todos', function (c) { c.especifico = r2(c.especifico + D.huelga.subida); return c; })
    ];
  }

  function media(l) { return suma(l) / l.length; }

  // Reparto de 100 barras proporcional a unos valores (método del mayor resto)
  function reparto100(valores) {
    var total = suma(valores);
    var exactos = valores.map(function (v) { return v / total * 100; });
    var base = exactos.map(Math.floor);
    var resto = 100 - suma(base);
    var orden = exactos.map(function (e, i) { return [e - Math.floor(e), i]; }).sort(function (a, b) { return b[0] - a[0]; });
    for (var k = 0; k < resto; k++) base[orden[k][1]]++;
    return base;
  }

  /*
    Todas las cifras que aparecen en los textos. En el HTML van marcadas con
    data-c="nombre"; la página las sustituye por las de aquí al cargar.
  */
  function cifras(D) {
    var N = nomina(configMia(D), D), M = N.mes, x = {};
    var parte = function (v) { return v / N.coste * 100; };
    var indirectos = D.indirectos.iva + D.indirectos.especiales, impIva = r2(N.coste * indirectos / 100);
    x.revisado = D.revisadoTexto;
    // Año y mes
    [['a', N.netoAnual, N.irpf, N.ssTrab, N.ssEmp, N.coste, N.bruto], ['m', M.neto, M.irpf, M.ss, M.ssAdmin, M.coste, M.bruto]].forEach(function (f) {
      ['Neto', 'Irpf', 'Ss', 'SsAdm', 'Coste', 'Bruto'].forEach(function (n, i) { x[f[0] + n] = eur(f[i + 1]); x[f[0] + n + '2'] = eur(f[i + 1], 2); x[f[0] + n + 'S'] = fmt(f[i + 1], 2); });
    });
    var R = reparto100([N.netoAnual, N.irpf, N.ssTrab, N.ssEmp]);
    x.pNeto = fmt(R[0]); x.pIrpf = fmt(R[1]); x.pSs = fmt(R[2]); x.pSsAdm = fmt(R[3]); x.pImp = fmt(100 - R[0]);
    x.pIva = fmt(indirectos); x.iva = eur(Math.round(impIva / 10) * 10); x.pImpIva = fmt(100 - parte(N.netoAnual) + indirectos); x.pQueda = fmt(parte(N.netoAnual) - indirectos);
    x.pCuna = pct(100 - parte(N.netoAnual), 1);
    x.vecesSs = fmt(N.ssEmp / N.ssTrab);
    x.retencion = pct(N.retencion.tipo, 2); x.devolucion = eur(N.devolucion);
    // Paga extra de diciembre y 2027
    x.extra = eur(N.pagaExtra, 2); x.extraDic = eur(D.extraDiciembre.cobrado, 2); x.extraDic0 = eur(D.extraDiciembre.cobrado);
    x.extraDias = fmt(D.extraDiciembre.dias); x.extraPeriodo = fmt(D.extraDiciembre.periodo);
    var c05 = nomina(subir(configMia(D), D.subidas.adicional2026), D), c27 = nomina(subir(subir(configMia(D), D.subidas.adicional2026), D.subidas.ano2027), D);
    x.mes05 = eur(c05.mes.bruto); x.mes27 = eur(c27.mes.bruto); x.mesSube = eur(c27.mes.bruto - M.bruto);
    // Otros trabajadores
    var mio25 = nomina(subir(configMia(D), (1 / (1 + D.subidaDesde2025 / 100) - 1) * 100), D).bruto / 12, S = D.salarios2025;
    x.mio2025 = eur(mio25);
    Object.keys(S).forEach(function (k) { x['v_' + k] = pct(Math.abs((mio25 / S[k] - 1) * 100)); });
    Object.keys(D.costeLaboral).forEach(function (k) { x['k_' + k] = pct(Math.abs((N.coste / 12 / media(D.costeLaboral[k]) - 1) * 100)); });
    // Comunidades
    var cc = netoComunidades(D), mad = cc.filter(function (f) { return f.nombre === 'Madrid'; })[0], otras = cc.filter(function (f) { return f !== mad; }), pv = cc.filter(function (f) { return f.nombre === 'País Vasco'; })[0];
    var med = function (k) { return media(otras.map(function (f) { return f[k]; })); };
    var puesto = function (lista, v) { return lista.filter(function (y) { return y > v; }).length + 1; };
    x.ccBruto = eur(med('bruto') - mad.bruto); x.ccNeto = eur(med('neto') - mad.neto); x.ccMes = eur(med('mes') - mad.mes);
    x.ccNetoPct = pct((1 - mad.neto / med('neto')) * 100);
    x.ccPuestoNeto = puesto(cc.map(function (f) { return f.neto; }), mad.neto) + '.ª'; x.ccDeNeto = fmt(cc.length);
    x.ccPuestoBruto = puesto(D.comunidades.map(function (f) { return f[1]; }), mad.mes) + '.ª'; x.ccDeBruto = fmt(D.comunidades.length);
    x.pvMes = eur(pv.mes - mad.mes); x.pvNeto = eur(pv.neto - mad.neto);
    // IRPF por comunidad con mi sueldo
    var lista = D.irpf.ccaa.map(function (f) { return { n: f.nombre, v: irpfDe(N.bruto, f.nombre, D) }; }).sort(function (a, b) { return a.v - b.v; });
    var resto = lista.filter(function (f) { return f.n !== 'Madrid'; }), mediaResto = media(resto.map(function (f) { return f.v; }));
    x.irMadrid = eur(irpfDe(N.bruto, 'Madrid', D)); x.irMedia = eur(mediaResto); x.irDif = eur(mediaResto - irpfDe(N.bruto, 'Madrid', D));
    x.irMax = eur(lista[lista.length - 1].v); x.irMaxNombre = lista[lista.length - 1].n;
    // OCDE
    D.ocdeSueldos.forEach(function (f, i) { x['oc' + i] = pct((f.espana / f.ocde - 1) * 100); });
    x.cunaEsp = fmt(D.cuna.espana[1][1]); x.cunaOcde = fmt(D.cuna.ocde[1][1]); x.cunaNivel = pct((N.bruto / D.cuna.salarioMedioEspana - 1) * 100);
    // Poder de compra
    var P = D.poder, hoy = N.fijo, precios10 = P.ipcHoy / P.hitos[0].ipc;
    P.hitos.forEach(function (h, i) { x['po' + i] = eur(h.mes * P.ipcHoy / h.ipc); });
    x.poHoy = eur(hoy); x.poPrecios = pct((precios10 - 1) * 100); x.poSueldo = pct((hoy / P.hitos[0].mes - 1) * 100);
    x.poMes = pct((1 - hoy / P.hitos[0].mes / precios10) * 100);
    x.poAnio = pct((1 - (12 * hoy + 2 * N.pagaExtra) / P.anual2010 / precios10) * 100);
    x.po2015 = pct((1 - hoy / P.hitos[2].mes / (P.ipcHoy / P.hitos[2].ipc)) * 100);
    // Huelga
    var H = D.huelga, tipoEmp = N.ssEmp / N.bruto;
    x.hu12 = fmt(H.subida * 12 * H.docentes * (1 + tipoEmp) / 1e6); x.hu14 = fmt(H.subida * 14 * H.docentes * (1 + tipoEmp) / 1e6);
    x.huDocentes = fmt(H.docentes); x.huPresupuesto = pct(H.costeConsejeria / H.presupuesto2027 * 100, 1);
    x.huMenosClases = pct((1 - 17 / 19) * 100, 1); x.huMasProfes = pct((19 / 17 - 1) * 100, 1);
    var E = escenarios(D); E.forEach(function (e, i) { x['es' + i] = eur(e.neto); });
    return x;
  }

  return {
    NB: NB, fmt: fmt, eur: eur, pct: pct, signo: signo, r2: r2, suma: suma, media: media,
    nomina: nomina, configMia: configMia, subir: subir, irpfDe: irpfDe, reciboDe: reciboDe,
    netoComunidades: netoComunidades, escenarios: escenarios, reparto100: reparto100, cifras: cifras,
    cuerpo: cuerpo, numTrienios: numTrienios, numSexenios: numSexenios, configDocente: configDocente
  };
}));
