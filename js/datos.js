/*
  Mi nómina de profesor, euro a euro: los datos
  Todas las cifras de la web salen de este archivo. Para actualizarla, cambia
  aquí la cantidad y su fuente; los textos y los gráficos se recalculan solos.
  Cantidades en euros. Licencia CC BY 4.0.
*/
window.DATOS = {
  revisado: '2026-12-22',
  revisadoTexto: '22 de diciembre de 2026',

  // Mi nómina de 2026: Orden de 3 de febrero de 2026 (BOCM de 9 de febrero),
  // comprobada con mis nóminas de septiembre a diciembre
  nomina: {
    sueldo: 1387.24,
    sueldoExtra: 856.05,   // el sueldo base es menor en las pagas extra
    destino: 729.14,
    especifico: 798.41,
    tutoria: 70.94,
    tutoriaMeses: [1, 1, 1, 1, 1, 2, 0, 0, 2, 1, 1, 1]   // de enero a diciembre
  },

  // Lo que he cobrado en 2026, en bruto (empecé el 1 de septiembre)
  misNominas: [
    { mes: 'Septiembre', fijo: 2914.79, tutoria: 0, extra: 0 },
    { mes: 'Octubre', fijo: 2914.79, tutoria: 0, extra: 0 },
    { mes: 'Noviembre', fijo: 2914.79, tutoria: 283.76, extra: 0 },   // con los atrasos de septiembre y octubre
    { mes: 'Diciembre', fijo: 2914.79, tutoria: 70.94, extra: 1185.29 }
  ],
  // La extra de diciembre se devenga del 1 de junio al 30 de noviembre
  extraDiciembre: { dias: 91, periodo: 183, cobrado: 1185.29 },

  // RDL 14/2025 (0,5 % adicional de 2026) y RDL 37/2026 (hasta 4,5 % en 2027)
  subidas: { adicional2026: 0.5, ano2027: 4.5 },

  // Cotizaciones de 2026: Orden PJC/297/2026. La de accidentes se redondea en
  // dos partes (incapacidad temporal, y muerte y supervivencia), como en la nómina
  cotizacion: {
    baseMaxima: 5101.20,
    trabajador: [
      { nombre: 'Pensiones y bajas', tipo: 4.70, texto: 'Las contingencias comunes: financian sobre todo las pensiones y las bajas por enfermedad.' },
      { nombre: 'Desempleo', tipo: 1.55, texto: 'Me da derecho a paro. Cotizo por esto porque soy interino; los funcionarios de carrera no lo hacen.' },
      { nombre: 'Formación profesional', tipo: 0.10, texto: 'Paga cursos para personas con empleo y en paro.' },
      { nombre: 'Hucha de las pensiones', tipo: 0.15, texto: 'El Mecanismo de Equidad Intergeneracional, que alimenta el Fondo de Reserva de la Seguridad Social.' }
    ],
    empresa: [
      { nombre: 'Pensiones y bajas', tipo: 23.60, texto: 'La parte de la Administración. Es cinco veces la mía.' },
      { nombre: 'Desempleo', tipo: 5.50, texto: 'La parte de la Administración para mi derecho a paro.' },
      { nombre: 'Accidentes de trabajo', tipo: 1.50, partes: [0.80, 0.70], texto: 'Cubre los accidentes laborales y las enfermedades profesionales. Solo lo paga el empleador.' },
      { nombre: 'Formación profesional', tipo: 0.60, texto: 'La parte de la Administración para esos cursos.' },
      { nombre: 'Hucha de las pensiones', tipo: 0.75, texto: 'La parte de la Administración para el Fondo de Reserva.' }
    ],
    // Contrato indefinido en una empresa privada, trabajo de oficina, en % del bruto
    privada: { empresa: 32.15, trabajador: 6.50 }
  },

  // IRPF de 2026: escalas y mínimos de la AEAT, el Ministerio de Hacienda y las
  // leyes autonómicas. Límite de cada tramo (null = sin límite) y tipo en %.
  irpf: {
    gastos: 2000,
    cotizacionCasoTipo: 0.065,
    minimoEstatal: 5550,
    reduccion: { hasta: 14852, maxima: 7302, tramo2: 17673.52, base2: 2364.34, pendiente1: 1.75, pendiente2: 1.14, fin: 19747.5 },
    estatal: [[12450, 9.5], [20200, 12], [35200, 15], [60000, 18.5], [300000, 22.5], [null, 24.5]],
    // Algoritmo de retenciones de la AEAT, versión de 10 de septiembre de 2026
    retencion: {
      escala: [[12450, 19], [20200, 24], [35200, 30], [60000, 37], [300000, 45], [null, 47]],
      limiteHasta: 35200, minimoExcluido: 15876, limiteTipo: 0.43
    },
    // pendiente: rebaja para 2026 aprobada por el parlamento autonómico en
    // diciembre y sin publicar aún en su boletín a 22/12/2026. La de Canarias es
    // una estimación: aplica a todos los tramos el 2,3 % que sube el primero.
    ccaa: [
      { nombre: 'Andalucía', minimo: 5790, pendiente: true, escala: [[13000, 9.25], [21100, 11.75], [35200, 14.75], [60000, 18.25], [null, 22.5]] },
      { nombre: 'Aragón', minimo: 5550, escala: [[13072.5, 9.5], [21210, 12], [36960, 15], [52500, 18.5], [60000, 20.5], [80000, 23], [90000, 24], [130000, 25], [null, 25.5]] },
      { nombre: 'Asturias', minimo: 6105, escala: [[12450, 9], [17707.2, 12], [33007.2, 14], [53407.2, 19.2], [70000, 21.5], [90000, 22.5], [175000, 25], [null, 26]] },
      { nombre: 'Illes Balears', minimo: 5550, escala: [[10000, 9], [18000, 11.25], [30000, 14.25], [48000, 17.5], [70000, 19], [90000, 21.75], [120000, 22.75], [175000, 23.75], [null, 24.75]] },
      { nombre: 'Canarias', minimo: 5606, pendiente: true, escala: [[14064, 9], [19869, 11.5], [36750, 14], [58890, 18.5], [95413, 23.5], [126591, 25], [null, 26]] },
      { nombre: 'Cantabria', minimo: 5550, escala: [[13000, 8.5], [21000, 11], [35200, 14.5], [60000, 18], [90000, 22.5], [null, 24.5]] },
      { nombre: 'Castilla y León', minimo: 5550, escala: [[12450, 9], [20200, 12], [35200, 14], [53407.2, 18.5], [null, 21.5]] },
      { nombre: 'Castilla-La Mancha', minimo: 5550, escala: [[12450, 9.5], [20200, 12], [35200, 15], [60000, 18.5], [null, 22.5]] },
      { nombre: 'Cataluña', minimo: 5550, escala: [[12500, 9.5], [22000, 12.5], [33000, 16], [53000, 19], [90000, 21.5], [120000, 23.5], [175000, 24.5], [null, 25.5]] },
      { nombre: 'Extremadura', minimo: 5550, escala: [[12450, 7.75], [20200, 9.75], [24200, 16], [35200, 17.5], [60000, 21], [80200, 23.5], [99200, 24], [120200, 24.5], [null, 25]] },
      { nombre: 'Galicia', minimo: 5789, pendiente: true, escala: [[12985.35, 8.75], [21068.6, 11.4], [35200, 14.65], [60000, 18.15], [null, 22.5]] },
      { nombre: 'Madrid', minimo: 5956.65, escala: [[13362.22, 8.5], [19004.63, 10.7], [35425.68, 12.8], [57320.4, 17.4], [null, 20.5]] },
      { nombre: 'Región de Murcia', minimo: 5550, escala: [[12450, 9.5], [20200, 11.2], [34000, 13.3], [60000, 17.9], [null, 22.5]] },
      { nombre: 'La Rioja', minimo: 5550, escala: [[12450, 8], [20200, 10.6], [35200, 13.6], [40000, 17.8], [50000, 18.3], [60000, 19], [120000, 24.5], [null, 27]] },
      { nombre: 'Comunitat Valenciana', minimo: 6105, escala: [[12000, 8.8], [22000, 11.7], [32000, 14.6], [42000, 17], [52000, 19.4], [62000, 21.9], [72000, 24.4], [100000, 26.1], [150000, 27.35], [200000, 28.35], [null, 29.35]] }
    ],
    // Bizkaia, 2026. Gipuzkoa y Álava dan el mismo resultado en este caso
    paisVasco: {
      escala: [[18080, 23], [36160, 28], [54240, 35], [77450, 40], [107260, 45], [142960, 46], [208390, 47], [null, 49]],
      bonificacion: { hasta: 14800, maxima: 8000, tramoHasta: 23000, pendiente: 0.6098, minima: 3000 },
      minoracion: 1615
    }
  },

  // Impuestos indirectos (IVA, transmisiones y especiales) en % de la renta bruta
  // de los hogares, contando las cotizaciones de la empresa. FEDEA, EEE 2026-13,
  // datos de 2023
  indirectos: { iva: 5.1, especiales: 0.8 },

  // UGT Servicios Públicos, mayo de 2026: profesor de Secundaria, bruto al mes sin
  // pagas extra, con 10 años, 15 años y al máximo
  comunidades: [
    ['Andalucía', 3243.63, 3449.92, 4123.72], ['Aragón', 3129.30, 3350.61, 4037.54],
    ['Asturias', 3369.79, 3822.29, 4469.31], ['Illes Balears', 3502.65, 3768.70, 4487.92],
    ['Canarias', 3387.99, 3635.42, 4554.71], ['Cantabria', 3334.63, 3533.62, 4194.52],
    ['Castilla-La Mancha', 3272.72, 3473.96, 4136.50], ['Castilla y León', 3385.12, 3491.90, 4134.43],
    ['Cataluña', 3126.26, 3367.58, 4153.62], ['Ceuta y Melilla', 4114.44, 4442.41, 5486.96],
    ['País Vasco', 3728.74, 3856.48, 4345.31], ['Extremadura', 3079.41, 3272.14, 3909.84],
    ['Galicia', 3211.51, 3433.51, 4189.16], ['La Rioja', 3314.39, 3514.90, 4181.52],
    ['Madrid', 3168.24, 3392.72, 4147.72], ['Región de Murcia', 3385.37, 3581.04, 4229.66],
    ['Navarra', 3266.57, 3691.27, 4355.48], ['Comunitat Valenciana', 3146.89, 3389.65, 4133.25]
  ],
  aniosComunidades: 10,

  // INE, Salario del empleo principal (EPA), año 2025 (25/11/2026): bruto al mes
  // con las pagas extra prorrateadas
  salarios2025: {
    mediana: 2092.4, media: 2497.2, madrid: 2774.9, superiores: 3107.4,
    administracion: 3288.5, profesionales: 3597.0
  },
  subidaDesde2025: 1.5,   // para pasar mi sueldo a las cuantías de 2025

  // INE, Encuesta Trimestral de Coste Laboral: coste por trabajador y mes, del
  // cuarto trimestre de 2025 al tercero de 2026
  costeLaboral: {
    media: [3382.67, 3278.01, 3388.15, 3219.28],
    educacion: [3347.52, 3130.99, 3416.01, 3342.99],
    administracion: [4255.76, 3763.22, 4330.05, 3728.74],
    profesionales: [4357.91, 4223.96, 4095.13, 4131.24]
  },

  // OCDE, Education at a Glance 2026, tablas D3.1 (dólares PPA, 2025) y D4.1
  ocdeSueldos: [
    { nombre: 'Al empezar', espana: 66772, ocde: 51155, ue: 50091 },
    { nombre: 'A los 15 años', espana: 77440, ocde: 68928, ue: 66962 },
    { nombre: 'Al máximo', espana: 95292, ocde: 82451, ue: 81614 }
  ],
  aniosHastaMaximo: 39,   // España, según UGT con datos de la OCDE
  ocdeHoras: [
    { nombre: 'Primaria', espana: 828, ocde: 770, ue: 694 },
    { nombre: 'ESO', espana: 642, ocde: 710, ue: 629 },
    { nombre: 'Bachillerato', espana: 642, ocde: 678, ue: 617 }
  ],
  // OCDE, encuesta PIAAC 2023: horas semanales que declaran, a tiempo completo
  piaac: { docentes: 38, titulados: 40.4 },
  // OCDE, Taxing Wages 2026: cuña fiscal de 2025, soltero sin hijos, según el
  // sueldo en % del salario medio del país
  cuna: {
    salarioMedioEspana: 32678,
    espana: [[67, 37.9], [100, 41.4], [167, 46.2]],
    ocde: [[67, 31.3], [100, 35.1], [167, 39.4]]
  },

  // Bruto fijo al mes sin antigüedad, 2026. Concertada: UGT Madrid, mayo de 2026.
  // Privada sin concierto: XII Convenio, ciclos de grado superior
  redes: {
    concertada: { mes: 2838.89, clases: 25 },
    privada: { mes: 1793.50, clases: 27 }
  },
  lectivas: { privada: 27, concertada: 25, antes: 20, mias: 19, acordadas: 18, huelga: 17 },

  // Mi mismo puesto en otros años, bruto al mes (sueldo, destino y específico), y
  // el IPC de cada momento (INE, base 2021). 2010: CCOO Madrid y Ley 4/2010
  poder: {
    ipcHoy: 124.313,   // noviembre de 2026: 119,532 de noviembre de 2025 más el 4,0 %
    hitos: [
      { nombre: 'Mayo de 2010', nota: 'antes del recorte', mes: 2363.18, ipc: 87.756 },
      { nombre: 'Junio de 2010', nota: 'tras el recorte', mes: 2250.84, ipc: 87.913 },
      { nombre: 'Diciembre de 2015', mes: 2250.84, ipc: 93.663 },
      { nombre: 'Diciembre de 2024', mes: 2801.66, ipc: 116.534 }
    ],
    // Año completo con las cuantías de mayo de 2010: doce meses y dos extras con el
    // sueldo base entero y el 90 % del específico
    anual2010: 32966.86
  },

  // Huelga indefinida de la enseñanza pública madrileña (desde el 14/10/2026)
  huelga: {
    subida: 600,
    docentes: 68899,            // Comunidad de Madrid, 11/9/2026
    costeConsejeria: 655,       // millones al año, la consejera, 17/12/2026
    costeCarrera: 60,           // millones al año desde 2028, según la consejera
    contratosConsejeria: 13600,
    presupuesto2027: 7740.3     // Educación, millones
  },
  // Carrera profesional propuesta el 25/11/2026: euros al año por grado, 12 pagas
  carrera: {
    profesores: [684, 1164, 1644, 2124, 3432, 4800],
    maestros: [600, 1020, 1440, 1860, 3000, 4200]
  },

  // Mi horario del curso 2026-2027
  horario: {
    curso: '2026-2027',
    dias: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'],
    tramos: [
      { inicio: '14:15', fin: '15:10' }, { inicio: '15:10', fin: '16:05' },
      { inicio: '16:05', fin: '17:00' }, { inicio: '17:00', fin: '17:55' },
      { inicio: '17:55', fin: '18:15', recreo: true }, { inicio: '18:15', fin: '19:10' },
      { inicio: '19:10', fin: '20:05' }, { inicio: '20:05', fin: '21:00' }
    ],
    actividades: {
      par: { tipo: 'clase', corto: 'PAR', grupo: '1.º ASIR', nombre: 'Planificación y Administración de Redes' },
      ser: { tipo: 'clase', corto: 'SER', grupo: '2.º SMR', nombre: 'Servicios en Red' },
      sri: { tipo: 'clase', corto: 'SRI', grupo: '2.º ASIR', nombre: 'Servicios de Red e Internet' },
      dasp: { tipo: 'clase', corto: 'DASP', grupo: '2.º SMR', nombre: 'Digitalización Aplicada a los Sectores Productivos' },
      guardia: { tipo: 'complementaria', corto: 'Guardia', nombre: 'Guardia, para cubrir a compañeros que faltan' },
      tutAlumnos: { tipo: 'complementaria', corto: 'Tutoría', nombre: 'Tutoría: atención individual al alumnado' },
      tutFamilias: { tipo: 'complementaria', corto: 'Tutoría', nombre: 'Tutoría: atención a las familias' },
      tutReunion: { tipo: 'complementaria', corto: 'Tutoría', nombre: 'Tutoría: reunión de tutores' },
      practicas: { tipo: 'complementaria', corto: 'Prácticas', nombre: 'Preparación de prácticas de laboratorio y talleres' },
      departamento: { tipo: 'complementaria', corto: 'Depto.', nombre: 'Reunión de departamento' },
      intermodular: { tipo: 'complementaria', corto: 'Proyecto', nombre: 'Seguimiento del proyecto intermodular' },
      centro: { tipo: 'complementaria', corto: 'Centro', nombre: 'Otras tareas que encargue el equipo directivo' }
    },
    // Un valor por tramo, de 14:15 a 21:00. R = recreo; null = no estoy en el centro
    semana: [
      [null, 'par', 'par', 'intermodular', 'R', 'centro', 'ser', 'ser'],
      [null, 'practicas', 'practicas', 'guardia', 'R', 'guardia', 'par', 'par'],
      ['tutAlumnos', 'ser', 'ser', 'tutFamilias', 'R', 'sri', 'sri', 'sri'],
      ['departamento', 'ser', 'ser', 'ser', 'R', 'guardia', 'par', 'par'],
      [null, null, null, 'tutReunion', 'R', 'dasp', 'sri', 'sri']
    ],
    alumnos: { '1.º ASIR': 29, '2.º SMR': 17, '2.º ASIR': 19 }
  },

  // Cuerpos docentes, sexenios y cargos en 2026: anexos de la orden de nóminas
  cuerpos: [
    { id: 'maestros', nombre: 'Maestros', detalle: 'A2, nivel 21', grupo: 'A2', sueldo: 1199.52, sueldoExtra: 874.83, destino: 592.11, especifico: 781.84, trienio: 43.54, trienioExtra: 31.74, tutoria: 44.15, tipoCentro: 'colegio' },
    { id: 'ptfp', nombre: 'Profesores técnicos y especialistas de FP', detalle: 'A2, nivel 24, también maestros de taller', grupo: 'A2', sueldo: 1199.52, sueldoExtra: 874.83, destino: 729.14, especifico: 798.41, trienio: 43.54, trienioExtra: 31.74, tutoria: 70.94, tipoCentro: 'instituto' },
    { id: 'secundaria', nombre: 'Profesores de Secundaria', detalle: 'A1, nivel 24, también régimen especial', grupo: 'A1', sueldo: 1387.24, sueldoExtra: 856.05, destino: 729.14, especifico: 798.41, trienio: 53.39, trienioExtra: 32.96, tutoria: 70.94, tipoCentro: 'instituto', mio: true },
    { id: 'catedraticos', nombre: 'Catedráticos', detalle: 'A1, nivel 26', grupo: 'A1', sueldo: 1387.24, sueldoExtra: 856.05, destino: 873.38, especifico: 858.87, trienio: 53.39, trienioExtra: 32.96, tutoria: 70.94, tipoCentro: 'instituto' },
    { id: 'inspeccion', nombre: 'Inspección educativa', detalle: 'A1, nivel 26', grupo: 'A1', sueldo: 1387.24, sueldoExtra: 856.05, destino: 873.38, especifico: 892.77, trienio: 53.39, trienioExtra: 32.96, tutoria: 0, tipoCentro: 'inspeccion' }
  ],
  sexenios: [93.28, 117.70, 156.82, 214.64, 63.20],
  cargos: {
    direccionFijo: 653.57, porAlumno: 0.63, tope: 1923.22,
    equipoInstituto: 0.60, equipoColegio: 0.54,
    adjunta: 385.49,
    departamento: [['de 1 o 2 miembros', 80.30], ['de 3 a 6 miembros', 100.09], ['de 7 a 10 miembros', 143.86], ['de más de 10 miembros', 187.65]],
    inspector: 1238.73, inspectorJefeDistrito: 1511.39
  }
};
