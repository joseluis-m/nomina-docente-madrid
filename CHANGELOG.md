# Registro de cambios

Corrijo la página cuando encuentro un error o cambia la normativa. Aquí queda cada revisión, de la más reciente a la más antigua.

## 19 de diciembre de 2026

La web se divide en ocho páginas, con un resumen visual en la portada, y se revisan todas las comparaciones para que cada una compare lo mismo con lo mismo: el mismo año, las mismas unidades y el mismo nivel de sueldo a los dos lados.

### Corregido

- **Comparación con los salarios del INE.** Comparaba mi sueldo de 2026 con salarios de 2024, lo que lo hacía parecer un 4 % más alto. Ahora uso mis cuantías de 2024, 39.021 € al año: un 32 % más que el salario medio de España y un 13 % más que el de Madrid, no un 37 % y un 18 %. Añado los profesionales de la salud y la enseñanza (40.555 €, un 4 % más que mi sueldo), los otros profesionales científicos e intelectuales (45.514 €), el sector de la educación y la Administración pública.
- **Comparación entre comunidades.** Poner «428 € menos de IRPF al año» frente a «507 € menos de sueldo al mes» mezclaba unidades y periodos. Ahora el sueldo y el IRPF se comparan a la vez, en euros al año, con 10 años de servicio y los sueldos de UGT de 2026: Madrid cobra 1.951 € brutos menos que la media de otras quince comunidades y, después de cotizaciones e IRPF, 761 € netos menos. Es la 14.ª de 18 en bruto y la 12.ª de 16 en neto. Un gráfico desglosa de dónde sale la diferencia.
- **Cuña fiscal.** Comparaba mi 43,0 % con el 41,4 % del salario medio de España. Como la cuña sube con el sueldo, ahora se compara al mismo nivel: en España, con un sueldo un 24 % mayor que el medio, ronda el 43,1 %.
- **Horas de clase frente a la OCDE.** Quito la comparación de mis horas anuales con la media de la OCDE, porque los días lectivos se cuentan de forma distinta en cada fuente. Ahora se comparan las horas de España con la OCDE y con la UE: en secundaria, menos que la OCDE y más que la UE; en primaria, más que las dos.
- **Coste de la subida de 600 €.** Se comparaba el bruto con los 665 millones de la Consejería, que incluyen cotizaciones. Con cotizaciones y 68.899 docentes salen 655 millones en 12 pagas y 764 en 14.
- **Poder adquisitivo.** El 21,9 % es la resta de dos subidas (precios +36,4 %, sueldos +14,5 %, según STEs-i). Calculado como cociente, el sueldo compra un 16,1 % menos que en 2010. En Madrid, desde 2015, la pérdida ronda el 4 %, según los sueldos de las órdenes de nóminas y los precios que cita ANPE Madrid.
- **Frases de cada parte en la huelga.** Iban entre comillas aunque eran resúmenes. Ahora van sin comillas, con una nota que lo aclara.
- **Declaración en Cataluña.** Con mi sueldo, la página usa ahora lo retenido de verdad en las catorce nóminas: el caso tipo tendría que pagar 196 € más, no 197 €.

### Quitado

- Una valoración personal sobre los periodos complementarios. La sustituye una descripción de cómo cambia su carga de una semana a otra. Mi opinión queda solo en «Por qué publico esto».

### Añadido

- **Ocho páginas:** Resumen, Nómina, Impuestos, Jornada, Comparaciones, Huelga, Simulador y Fuentes, con pestañas, índice de cada página y enlaces a la anterior y la siguiente.
- **Notas «Para comparar bien»** junto a cada comparación, con lo que puede llevar a error.
- **Horas declaradas** por los docentes en la encuesta PIAAC de la OCDE: 38 a la semana en España, frente a 40,4 de otros trabajadores con grado o máster.
- **La huelga en las mismas unidades:** euros al mes y al año, y número de pagas, para cada propuesta; detalles de la carrera profesional (nada con menos de seis años de servicio, 12 pagas) y cronología hasta el 19 de diciembre.
- **Gráficos nuevos:** del coste al neto en cascada, los catorce cobros del año en columnas, la OCDE en puntos y la cuña fiscal y la carrera en líneas.
- **Descarga** del sueldo neto estimado por comunidad en CSV.

### Cambiado

- Los enlaces antiguos (`?sueldo=`, `?sim=` y anclas como `#huelga` o `#irpf`) llevan a la página nueva.
- `js/app.js` se sustituye por `js/comun.js` y un archivo por página.
- La página de error enlaza a las ocho páginas.
- Accesibilidad: cada elemento de los gráficos se describe a los lectores de pantalla, las tablas tienen cabeceras de fila y los ejes y las tablas se adaptan al móvil. La revisión automática con axe-core no encuentra incidencias en ninguna página, en modo claro ni oscuro.
- Fecha de comprobación: 19 de diciembre de 2026.

## 18 de diciembre de 2026

Revisión completa de las cifras contra las fuentes originales y nueva versión de la página.

### Corregido

- **Periodos lectivos de los tutores.** Decía que este curso tienen 19 periodos lectivos todos los docentes, sean tutores o no. Según las instrucciones de inicio del curso 2026-2027 (apartado 6.1.3.1), los tutores de ESO y Bachillerato tienen además una hora de convivencia; en FP son 19, como en mi horario. También precisa que en 2025-2026 bajaron a 19 solo para quien no era tutor, porque los tutores mantuvieron su horario lectivo ese curso, según la nota aclaratoria de 2025.
- **Declaración en Cataluña, en el README.** El caso tipo tendría que pagar 196 € más al hacer la declaración, no 197 €. La página ya lo calculaba bien.
- **Fuente del Estatuto Básico del Empleado Público.** Ahora enlaza al texto consolidado del BOE.

### Actualizado

- **IRPF de Galicia.** El Parlamento aprobó el 14 de diciembre de 2026 una rebaja de 0,25 puntos en los cuatro primeros tramos con efectos en 2026, pendiente de publicarse en el DOG. El caso tipo pasa de 7.810 € a 7.734 €, y la media de las otras catorce comunidades, de 7.837 € a 7.831 €, 428 € más que en Madrid. Madrid sigue siendo la comunidad de régimen común con menos IRPF.
- **Andalucía y Canarias.** Sus rebajas siguen en tramitación y no se incluyen.
- **Carrera profesional.** Detalles de la propuesta de la Consejería: seis grados de seis años, evaluación de 150 puntos para subir, la mitad en 2027 y el importe completo desde 2028 en doce mensualidades, compatible con los sexenios y también para el personal interino. A 18 de diciembre no hay acuerdo.
- **Fecha de comprobación.** Del 28 de noviembre al 18 de diciembre de 2026.

### Añadido

- **Lo que viene.** El 0,5 % pendiente de 2026, que depende del IPC, y la subida de hasta el 4,5 % de 2027 del Real Decreto-ley 37/2026, con su efecto estimado en mi nómina.
- **En contexto.** Comparaciones con el salario medio del INE, con los sueldos y las horas lectivas de la OCDE, con la cuña fiscal de *Taxing Wages* y con la concertada y la privada, cada una con su fuente y sus límites.
- **La huelga.** Lo que plantea cada parte, con las cifras con las que lo defiende, el efecto de cada propuesta en mi nómina y una cronología.
- **Mi semana.** El horario de lunes a viernes, los alumnos de cada grupo y qué pasa con las horas de segundo cuando el alumnado se va a la formación en empresa.
- **Simulador.** La nómina de cualquier docente de la pública madrileña según su cuerpo, años de servicio, sexenios, tutoría y cargo, con el gráfico de la carrera.
- **Datos abiertos.** Descarga de las cifras en CSV y JSON, enlaces directos a un sueldo o a un cálculo del simulador, y una forma de citar la página.
- **Diseño nuevo.** Cuadrícula de 100 € en la portada, nómina desplegable línea a línea, tabla de datos junto a cada gráfico, modo oscuro, versión para imprimir, tipografía Atkinson Hyperlegible Next e imagen para compartir en redes.
- **Generador de los gráficos del README** (`herramientas/generar-graficos.mjs`), que los calcula con los mismos datos y el mismo motor que la página.

### Comprobado

- Las cuantías de los anexos I y II de la Orden de 3 de febrero de 2026, una a una.
- Que el algoritmo de la Agencia Tributaria trunca el tipo de retención a dos decimales: sale un 19,586 % y se aplica un 19,58 %.
- La rebaja de la retención en La Palma desde el 10 de septiembre de 2026, que no afecta a Madrid.
- Que el cálculo del IRPF coincide al céntimo con el *Panorama de la fiscalidad autonómica y foral 2026* del Consejo General de Economistas en todas las comunidades que no han cambiado sus escalas después de publicarse, y en los tres territorios del País Vasco.

## 28 de noviembre de 2026

Versión anterior a esta revisión, con las cifras contrastadas a esa fecha: la nómina de un mes y de un año, el reparto de cada euro, las horas de trabajo, el IRPF por comunidades, la comparación de sueldos de UGT y todos los complementos que puede cobrar un docente en Madrid.
