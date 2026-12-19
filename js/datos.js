/*
  Mi nómina de profesor, euro a euro: datos
  ------------------------------------------
  Todas las cantidades están en euros. Cada bloque dice de dónde sale.
  Para actualizar la página basta con cambiar este archivo. Después,
  `node herramientas/generar-graficos.mjs` comprueba las cifras clave
  y regenera los gráficos del README.

  Licencia: CC BY 4.0 (las normas citadas tienen sus propias condiciones).
*/
window.DATOS = {
  comprobado: '2026-12-19',
  comprobadoTexto: '19 de diciembre de 2026',
  nominasTexto: 'septiembre a noviembre de 2026',

  // ---------------------------------------------------------------
  // Mi nómina: Orden de 3 de febrero de 2026 (BOCM de 9 de febrero),
  // anexos I y II. Coincide con mis nóminas.
  // ---------------------------------------------------------------
  nomina: {
    sueldo: 1387.24,      // sueldo base del grupo A1, al mes
    sueldoExtra: 856.05,  // sueldo A1 en cada paga extra
    destino: 729.14,      // complemento de destino, nivel 24
    especifico: 798.41,   // componente general del complemento específico
    tutoria: 70.94,       // productividad por tutoría en Secundaria, Bachillerato y FP
    // Veces que se cobra la tutoría cada mes, de enero a diciembre:
    // doble en junio y septiembre, nada en julio y agosto
    tutoriaMeses: [1, 1, 1, 1, 1, 2, 0, 0, 2, 1, 1, 1]
  },

  // Subidas estatales: RDL 14/2025 (art. 2.1) y RDL 37/2026 (art. 1)
  subidas: {
    adicional2026: 0.5,   // si el IPC de 2026 llega al 1,5 %; se paga con atrasos en 2027
    maximo2027: 4.5,      // sobre las retribuciones a 31/12/2026, incluido el 0,5 %
    ipcNoviembre2026: 4.0 // INE, nota de 15/12/2026
  },

  // ---------------------------------------------------------------
  // Cotizaciones a la Seguridad Social de 2026: Orden PJC/297/2026.
  // Desempleo al tipo de la contratación indefinida, como se aplica
  // a los funcionarios interinos. AT y EP: tarifa de la actividad de
  // educación (0,80 % IT + 0,70 % IMS).
  // ---------------------------------------------------------------
  cotizacion: {
    baseMaxima: 5101.20,
    trabajador: [
      { nombre: 'Contingencias comunes', tipo: 4.70, texto: 'Financia las pensiones, las bajas por enfermedad común y otras prestaciones. Se calcula sobre la base de cotización, que suma al sueldo del mes la parte proporcional de las pagas extra.' },
      { nombre: 'Desempleo', tipo: 1.55, texto: 'Financia la prestación por desempleo. La pago porque soy interino: los funcionarios de carrera no cotizan por desempleo. La orden de cotización no nombra a los interinos; en la práctica se les aplica el tipo de la contratación indefinida.' },
      { nombre: 'Formación profesional', tipo: 0.10, texto: 'Financia la formación para el empleo.' },
      { nombre: 'Mecanismo de Equidad Intergeneracional', tipo: 0.15, texto: 'Alimenta el Fondo de Reserva de la Seguridad Social, la llamada hucha de las pensiones.' }
    ],
    empresa: [
      { nombre: 'Contingencias comunes', tipo: 23.60, texto: 'La parte de la Administración para pensiones y bajas. Es cinco veces la mía.' },
      { nombre: 'Desempleo', tipo: 5.50, texto: 'La parte de la Administración para la prestación por desempleo.' },
      { nombre: 'Accidentes de trabajo y enfermedades profesionales', tipo: 1.50, texto: 'Cubre los accidentes laborales y las enfermedades profesionales. Depende de la actividad: en educación es un 0,80 % por incapacidad temporal y un 0,70 % por incapacidad, muerte y supervivencia. Lo paga solo el empleador.' },
      { nombre: 'Formación profesional', tipo: 0.60, texto: 'La parte de la Administración para la formación para el empleo.' },
      { nombre: 'Mecanismo de Equidad Intergeneracional', tipo: 0.75, texto: 'La parte de la Administración para el Fondo de Reserva de la Seguridad Social.' }
    ]
  },

  // ---------------------------------------------------------------
  // IRPF de 2026. Escala estatal y autonómicas: Manual práctico de
  // Renta 2025 (AEAT), «Tributación autonómica. Medidas 2026»
  // (Ministerio de Hacienda) y leyes aprobadas en 2026.
  // Límite superior de cada tramo (null = sin límite) y tipo en %.
  // ---------------------------------------------------------------
  irpf: {
    gastos: 2000,
    cotizacionCasoTipo: 0.065,
    minimoEstatal: 5550,
    reduccion: { hasta: 14852, maxima: 7302, tramo2: 17673.52, base2: 2364.34, pendiente1: 1.75, pendiente2: 1.14, fin: 19747.5 },
    estatal: [[12450, 9.5], [20200, 12], [35200, 15], [60000, 18.5], [300000, 22.5], [null, 24.5]],
    // Algoritmo de retenciones de 2026 de la AEAT (versión de 10 de septiembre)
    retencion: {
      escala: [[12450, 19], [20200, 24], [35200, 30], [60000, 37], [300000, 45], [null, 47]],
      limiteHasta: 35200, minimoExcluido: 15876, limiteTipo: 0.43
    },
    ccaa: [
      { nombre: 'Andalucía', minimo: 5790, escala: [[13000, 9.5], [21100, 12], [35200, 15], [60000, 18.5], [null, 22.5]], nota: 'Tramita una rebaja de 0,25 puntos con efectos en 2026, aún sin aprobar.' },
      { nombre: 'Aragón', minimo: 5550, escala: [[13072.5, 9.5], [21210, 12], [36960, 15], [52500, 18.5], [60000, 20.5], [80000, 23], [90000, 24], [130000, 25], [null, 25.5]] },
      { nombre: 'Asturias', minimo: 6105, escala: [[12450, 9], [17707.2, 12], [33007.2, 14], [53407.2, 19.2], [70000, 21.5], [90000, 22.5], [175000, 25], [null, 26]] },
      { nombre: 'Illes Balears', minimo: 5550, escala: [[10000, 9], [18000, 11.25], [30000, 14.25], [48000, 17.5], [70000, 19], [90000, 21.75], [120000, 22.75], [175000, 23.75], [null, 24.75]] },
      { nombre: 'Canarias', minimo: 5606, escala: [[13748, 9], [19422, 11.5], [35924, 14], [57566, 18.5], [93268, 23.5], [123745, 25], [null, 26]], nota: 'Tramita una deflactación de la escala con efectos en 2026, aún sin aprobar.' },
      { nombre: 'Cantabria', minimo: 5550, escala: [[13000, 8.5], [21000, 11], [35200, 14.5], [60000, 18], [90000, 22.5], [null, 24.5]] },
      { nombre: 'Castilla y León', minimo: 5550, escala: [[12450, 9], [20200, 12], [35200, 14], [53407.2, 18.5], [null, 21.5]] },
      { nombre: 'Castilla-La Mancha', minimo: 5550, escala: [[12450, 9.5], [20200, 12], [35200, 15], [60000, 18.5], [null, 22.5]] },
      { nombre: 'Cataluña', minimo: 5550, escala: [[12500, 9.5], [22000, 12.5], [33000, 16], [53000, 19], [90000, 21.5], [120000, 23.5], [175000, 24.5], [null, 25.5]] },
      { nombre: 'Extremadura', minimo: 5550, escala: [[12450, 7.75], [20200, 9.75], [24200, 16], [35200, 17.5], [60000, 21], [80200, 23.5], [99200, 24], [120200, 24.5], [null, 25]], nota: 'Escala rebajada por la Ley 2/2026.' },
      { nombre: 'Galicia', minimo: 5789, escala: [[12985.35, 8.75], [21068.6, 11.4], [35200, 14.65], [60000, 18.15], [null, 22.5]], nota: 'Rebaja de 0,25 puntos aprobada por el Parlamento de Galicia el 14 de diciembre de 2026 con efectos en 2026. Pendiente de publicarse en el DOG.' },
      { nombre: 'Madrid', minimo: 5956.65, escala: [[13362.22, 8.5], [19004.63, 10.7], [35425.68, 12.8], [57320.4, 17.4], [null, 20.5]] },
      { nombre: 'Región de Murcia', minimo: 5550, escala: [[12450, 9.5], [20200, 11.2], [34000, 13.3], [60000, 17.9], [null, 22.5]] },
      { nombre: 'La Rioja', minimo: 5550, escala: [[12450, 8], [20200, 10.6], [35200, 13.6], [40000, 17.8], [50000, 18.3], [60000, 19], [120000, 24.5], [null, 27]] },
      { nombre: 'Comunitat Valenciana', minimo: 6105, escala: [[12000, 8.8], [22000, 11.7], [32000, 14.6], [42000, 17], [52000, 19.4], [62000, 21.9], [72000, 24.4], [100000, 26.1], [150000, 27.35], [200000, 28.35], [null, 29.35]], nota: 'Escala rebajada por la Ley 5/2026.' }
    ],
    // País Vasco (Bizkaia, 2026). Álava y Gipuzkoa dan el mismo resultado en el caso tipo.
    paisVasco: {
      escala: [[18080, 23], [36160, 28], [54240, 35], [77450, 40], [107260, 45], [142960, 46], [208390, 47], [null, 49]],
      bonificacion: { hasta: 14800, maxima: 8000, tramoHasta: 23000, pendiente: 0.6098, minima: 3000 },
      minoracion: 1615
    },
    // Consejo General de Economistas, «Panorama de la fiscalidad autonómica y foral 2026»
    economistas: { madrid30: 4598.02, madrid45: 8881.46, navarra30: 4582.63, navarra45: 9346.15 }
  },

  // ---------------------------------------------------------------
  // Sueldo bruto mensual de un profesor de Secundaria en cada comunidad,
  // sin pagas extra (sueldo, destino, específico, trienios y formación).
  // ---------------------------------------------------------------
  // Con 10 años de servicio, cuantías de 2026. UGT Servicios Públicos, informe
  // de mayo de 2026, según Aprendemas (19/5/2026). La cifra de Madrid coincide
  // con la que sale de la orden de nóminas: 3 trienios y 1 sexenio, 3.168,24 €.
  sueldoCcaa2026: [
    ['País Vasco', 3728], ['Illes Balears', 3502], ['Canarias', 3387], ['Castilla y León', 3385],
    ['Región de Murcia', 3385], ['Asturias', 3369], ['Cantabria', 3334], ['La Rioja', 3314],
    ['Castilla-La Mancha', 3272], ['Navarra', 3266], ['Andalucía', 3243], ['Galicia', 3211],
    ['Madrid', 3168], ['Comunitat Valenciana', 3146], ['Aragón', 3129], ['Cataluña', 3126],
    ['Extremadura', 3079], ['Ceuta y Melilla', 4144]
  ],
  aniosCcaa2026: 10,
  // Sin antigüedad, cuantías vigentes en 2025 antes de la subida del 2,5 %
  // aprobada en diciembre de 2025. UGT, «Retribuciones docentes en la
  // enseñanza pública 2025».
  sueldoCcaa2025: [
    ['Ceuta y Melilla', 3538.78], ['País Vasco', 3309.09], ['Canarias (islas no capitalinas)', 3304.67],
    ['Illes Balears (otras islas)', 2998.91], ['Illes Balears (Mallorca)', 2987.05], ['Cantabria', 2946.63],
    ['Canarias (islas capitalinas)', 2939.49], ['Castilla-La Mancha', 2906.46], ['Navarra', 2897.97],
    ['Andalucía', 2881.89], ['Región de Murcia', 2877.95], ['Galicia', 2846.22], ['La Rioja', 2839.58],
    ['Madrid', 2801.66], ['Castilla y León', 2751.31], ['Comunitat Valenciana', 2747.41],
    ['Extremadura', 2740.42], ['Cataluña', 2727.08], ['Aragón', 2703.61], ['Asturias', 2626.12]
  ],

  // ---------------------------------------------------------------
  // Mi horario del curso 2026-2027, tal como figura en Raíces.
  // Las horas salen de los tramos de 55 minutos y del recreo de 20.
  // ---------------------------------------------------------------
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

  // Clases a la semana con jornada completa (ver la sección «Mi semana»)
  lectivas: [
    { nombre: 'Privada sin concierto: referencia del convenio', valor: 27, unidad: 'h' },
    { nombre: 'Concertada: máximo del convenio', valor: 25, unidad: 'h' },
    { nombre: 'Pública de Madrid hasta 2024-2025', valor: 20, unidad: 'periodos' },
    { nombre: 'Pública de Madrid, mi horario de 2026-2027', valor: 19, unidad: 'periodos', mio: true },
    { nombre: 'Acordado para 2028-2029 (2027-2028 los tutores)', valor: 18, unidad: 'periodos' },
    { nombre: 'Lo que piden los convocantes de la huelga', valor: 17, unidad: 'periodos' }
  ],

  // ---------------------------------------------------------------
  // Retribuciones de cada cuerpo en 2026 (orden de nóminas, anexos)
  // ---------------------------------------------------------------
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
  },

  // Carrera profesional que propuso la Consejería el 25/11/2026 (sin acuerdo)
  carrera: {
    profesores: [684, 1164, 1644, 2124, 3432, 4800],
    maestros: [600, 1020, 1440, 1860, 3000, 4200]
  },

  // ---------------------------------------------------------------
  // Contexto
  // ---------------------------------------------------------------
  contexto: {
    // INE, Encuesta Anual de Estructura Salarial 2024 (28/5/2026). Ganancia media
    // anual por trabajador; incluye el tiempo parcial.
    ine2024: {
      medianaEspana: 24497.17, mediaEspana: 29540.26, mediaMadrid: 34410.01,
      educacion: 32210.11,           // sección P de actividad, pública y privada, todos los puestos
      administracion: 37517.88,      // sección O: Administración Pública y defensa; Seguridad Social obligatoria
      saludEnsenanza: 40554.53,      // ocupación B: profesionales científicos e intelectuales de la salud y la enseñanza
      otrosProfesionales: 45513.91   // ocupación C: otros técnicos y profesionales científicos e intelectuales
    },
    // Subidas estatales de 2025 y 2026 (RDL 14/2025): con ellas paso mi sueldo
    // de 2026 a euros de 2024 para compararlo con el INE
    subidasDesde2024: [2.5, 1.5],
    // OCDE, Education at a Glance 2026, tabla D3.1 (2025, USD convertidos con PPA),
    // profesorado de secundaria superior general
    ocdeSueldos: [
      { nombre: 'Al empezar', espana: 66772, ocde: 51155, ue: 50091 },
      { nombre: 'A los 15 años', espana: 77440, ocde: 68928, ue: 66962 },
      { nombre: 'Al máximo de la escala', espana: 95292, ocde: 82451, ue: 81614 }
    ],
    aniosHastaMaximo: 39, // España, según UGT a partir de Eurydice
    // OCDE, Education at a Glance 2026, tabla D4.1 (curso 2024-2025)
    ocdeHoras: [
      { nombre: 'Primaria', espana: 828, ocde: 770, ue: 694 },
      { nombre: 'Secundaria inferior', espana: 642, ocde: 710, ue: 629 },
      { nombre: 'Secundaria superior', espana: 642, ocde: 678, ue: 617 }
    ],
    // OCDE, PIAAC 2023, recogido en la nota de España de Education at a Glance 2026:
    // horas semanales que dicen trabajar los docentes a tiempo completo (primaria,
    // secundaria y FP) y otros trabajadores a tiempo completo con grado o máster
    piaac: { espanaDocentes: 38, espanaTitulados: 40.4, ocdeDocentes: 40.8, ocdeTitulados: 41.5 },
    // OCDE, Taxing Wages 2026: cuña fiscal de un soltero sin hijos en 2025, en %
    // del coste laboral, según su sueldo en % del salario medio del país
    cuna: {
      salarioMedioEspana: 32678,
      espana: [[67, 37.9], [100, 41.4], [167, 46.2]],
      ocde: [[67, 31.3], [100, 35.1], [167, 39.4]]
    },
    // Concertada de Madrid (tabla de UGT, mayo de 2026) y privada sin concierto
    // (XII Convenio, anexo III, tabla de 2026, ciclos de grado superior)
    concertada: { salario: 2190.89, autonomico: 648.00, tutoria: 70.94, horasSemana: 25, horasAnuales: 850 },
    privada: { base: 1669.47, dedicacion: 124.03, productividad: 78.40, anual: 27764.97, anualGradoMedio: 26788.01, horasSemana: 27, horasAnuales: 1089 }
  },

  // ---------------------------------------------------------------
  // Poder adquisitivo
  // ---------------------------------------------------------------
  poderAdquisitivo: {
    // STEs-i, 9/4/2025: 2010-2024, media estatal de los cuerpos A1 y A2
    stes: { desde: 2010, hasta: 2024, precios: 36.4, sueldos: 14.5, perdidaDeclarada: 21.9 },
    // Secundaria en Madrid, sueldo + destino + específico al mes, según las
    // órdenes de nóminas (recogidas por ANPE Madrid, diciembre de 2025)
    madrid: { 2015: 2250.84, 2024: 2801.66, 2026: 2914.79 },
    ipcMadrid2015a2024: '29-30' // ANPE Madrid, con datos del INE
  },

  // ---------------------------------------------------------------
  // Huelga indefinida de la enseñanza pública madrileña
  // ---------------------------------------------------------------
  huelga: {
    subidaMensual: 600,       // tabla reivindicativa: complemento específico general docente
    docentes: 68899,          // maestros y profesores de la pública en 2026-2027, Comunidad de Madrid (11/9/2026)
    costeComunidad: 665,      // millones de euros al año, según la consejera
    empleoComunidad: 13600,   // contrataciones para bajar a 17 periodos, según la consejera
    perdidaPoderAdquisitivo: 21.9, // STEs-i, 2010-2024 (resta de porcentajes)
    diferenciaPaisVasco: 507, // convocantes: Secundaria sin antigüedad, cuantías de 2025, € al mes
    diferenciaPaisVascoFP: 636,
    ratios: { fp: 15, eso: 20, bachillerato: 23 } // lo que piden los convocantes
  }
};
