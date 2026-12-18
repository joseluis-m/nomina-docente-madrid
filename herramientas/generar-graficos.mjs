// Mi nómina de profesor, euro a euro: gráficos del README
// --------------------------------------------------------
// Calcula las cifras con los mismos datos y el mismo motor que la web
// (js/datos.js y js/calculo.js) y escribe los cuatro SVG que enseña el README:
//
//   assets/reparto-claro.svg   assets/reparto-oscuro.svg
//   assets/irpf-claro.svg      assets/irpf-oscuro.svg
//
// Uso, desde la raíz del repositorio y sin instalar nada:
//
//   node herramientas/generar-graficos.mjs
//
// Antes de escribir, imprime las cifras principales para que se puedan
// comparar con las de la web y el README.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

// Los datos están escritos para el navegador (window.DATOS)
const contexto = { window: {} };
vm.createContext(contexto);
vm.runInContext(readFileSync(join(raiz, 'js/datos.js'), 'utf8'), contexto);
const D = contexto.window.DATOS;
const C = require(join(raiz, 'js/calculo.js'));

const M = C.nomina(C.configMia(D), D);

// Formato español: punto de miles, coma decimal, espacio fino antes de €
const NB = '\u00a0';
function fmt(x, dec = 0) {
  const s = Math.abs(x).toFixed(dec).split('.');
  s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (x < 0 ? '−' : '') + s.join(',');
}
const eur = (x, dec = 0) => fmt(x, dec) + NB + '€';
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Paletas validadas: las mismas que la web (css/estilos.css)
const TEMAS = {
  claro: { tinta: '#172230', tinta2: '#475263', tinta3: '#5f6b7a', gris: '#c6ced8', s: ['#257de0', '#f47230', '#00b894', '#f2a600'] },
  oscuro: { tinta: '#e8edf3', tinta2: '#b3bdca', tinta3: '#98a3b2', gris: '#465264', s: ['#338ced', '#e76624', '#00a888', '#d28e05'] }
};
const FUENTE = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";

// ---------------------------------------------------------------- cifras
const partes = [
  { nombre: 'Sueldo neto', valor: M.netoAnual },
  { nombre: 'IRPF del caso tipo', valor: M.irpf },
  { nombre: 'Seguridad Social, mi parte', valor: M.ssTrab },
  { nombre: 'Seguridad Social, parte de la Administración', valor: M.ssEmp }
];
const cien = C.reparto100(partes.map((p) => p.valor));
const irpf = D.irpf.ccaa
  .map((c) => ({ nombre: c.nombre, valor: C.irpfComun(M.bruto, c, D.irpf) }))
  .sort((a, b) => a.valor - b.valor);
const madrid = irpf.find((x) => x.nombre === 'Madrid').valor;
const otras = irpf.filter((x) => x.nombre !== 'Madrid');
const mediaOtras = otras.reduce((a, x) => a + x.valor, 0) / otras.length;

console.log('Cifras de ' + D.comprobadoTexto);
console.log('  Bruto de un mes normal      ' + eur(M.mes.bruto, 2));
console.log('  Neto de un mes normal       ' + eur(M.mes.neto, 2));
console.log('  Bruto al año                ' + eur(M.bruto, 2));
console.log('  Neto al año                 ' + eur(M.netoAnual, 2));
console.log('  IRPF del caso tipo, Madrid  ' + eur(M.irpf, 2));
console.log('  Cotización del trabajador   ' + eur(M.ssTrab, 2));
console.log('  Cotización de la Admón.     ' + eur(M.ssEmp, 2));
console.log('  Coste del puesto al año     ' + eur(M.coste, 2));
console.log('  Tipo de retención           ' + fmt(M.retencion.tipo, 2) + NB + '%');
console.log('  De cada 100 €               ' + cien.join(' / '));
console.log('  IRPF medio en las otras 14  ' + eur(mediaOtras, 2) + ' (' + eur(mediaOtras - madrid, 0) + ' más que en Madrid)');
irpf.forEach((x) => console.log('    ' + x.nombre.padEnd(22) + eur(x.valor, 2).padStart(12)));

// ---------------------------------------------------------------- reparto
function reparto(t) {
  const W = 760, alto = 30, yBarra = 22, hueco = 2;
  const total = partes.reduce((a, p) => a + p.valor, 0);
  const util = W - hueco * (partes.length - 1);
  let x = 0, out = [];
  const segmentos = partes.map((p, i) => {
    const w = (p.valor / total) * util;
    const s = { x, w, color: t.s[i], p, pct: (p.valor / total) * 100, cien: cien[i] };
    x += w + hueco;
    return s;
  });
  // Porcentajes encima de cada tramo, en tinta, alineados al inicio del tramo
  segmentos.forEach((s) => {
    out.push(`<text x="${(s.x + 1).toFixed(1)}" y="14" font-size="13" font-weight="700" fill="${t.tinta}">${s.cien}${NB}%</text>`);
    out.push(`<rect x="${s.x.toFixed(1)}" y="${yBarra}" width="${s.w.toFixed(1)}" height="${alto}" rx="4" fill="${s.color}"><title>${esc(s.p.nombre + ': ' + eur(s.p.valor) + ' (' + fmt(s.pct, 1) + NB + '%)')}</title></rect>`);
  });
  // Leyenda en dos columnas
  segmentos.forEach((s, i) => {
    const cx = i % 2 ? 380 : 0, cy = 78 + Math.floor(i / 2) * 26;
    out.push(`<rect x="${cx}" y="${cy - 10}" width="11" height="11" rx="2" fill="${s.color}"/>`);
    out.push(`<text x="${cx + 18}" y="${cy}" font-size="13.5" fill="${t.tinta2}">${esc(s.p.nombre)} <tspan fill="${t.tinta}" font-weight="700">${eur(s.p.valor)}</tspan></text>`);
  });
  const etiqueta = 'Reparto del coste anual de mi puesto, ' + eur(M.coste) + ': ' +
    segmentos.map((s) => s.cien + ' % ' + s.p.nombre.toLowerCase() + ' (' + eur(s.p.valor) + ')').join(', ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 112" width="${W}" role="img" aria-label="${esc(etiqueta)}" font-family="${esc(FUENTE)}" style="font-variant-numeric: tabular-nums">\n${out.join('\n')}\n</svg>\n`;
}

// ---------------------------------------------------------------- IRPF
function graficoIrpf(t) {
  const W = 760, fila = 26, x0 = 172, xValor = 672, maxW = 410;
  const max = Math.max(...irpf.map((x) => x.valor));
  const out = [];
  irpf.forEach((x, i) => {
    const y = i * fila, esMadrid = x.nombre === 'Madrid';
    const w = (x.valor / max) * maxW - 4;
    const color = esMadrid ? t.s[0] : t.gris;
    const peso = esMadrid ? ' font-weight="700"' : '';
    const tinta = esMadrid ? t.tinta : t.tinta2;
    out.push(`<text x="0" y="${y + 18}" font-size="13.5" fill="${tinta}"${peso}>${esc(x.nombre)}</text>`);
    // Barra con el extremo de los datos redondeado y la base recta
    out.push(`<path d="M${x0} ${y + 6} h${w.toFixed(1)} a4 4 0 0 1 4 4 v6 a4 4 0 0 1 -4 4 h-${w.toFixed(1)} z" fill="${color}"><title>${esc(x.nombre + ': ' + eur(x.valor, 2))}</title></path>`);
    out.push(`<text x="${xValor}" y="${y + 18}" text-anchor="end" font-size="13.5" fill="${tinta}"${peso}>${eur(x.valor)}</text>`);
    if (!esMadrid) out.push(`<text x="${W}" y="${y + 18}" text-anchor="end" font-size="12.5" fill="${t.tinta3}">+${fmt(x.valor - madrid)}</text>`);
  });
  const alto = irpf.length * fila;
  const ultima = irpf[irpf.length - 1];
  const etiqueta = 'IRPF anual de una persona soltera y sin hijos con ' + eur(M.bruto) + ' brutos, por comunidades de régimen común. ' +
    irpf[0].nombre + ' es la más baja, con ' + eur(irpf[0].valor) + ', y ' + ultima.nombre + ' la más alta, con ' + eur(ultima.valor);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${alto}" width="${W}" role="img" aria-label="${esc(etiqueta)}" font-family="${esc(FUENTE)}" style="font-variant-numeric: tabular-nums">\n${out.join('\n')}\n</svg>\n`;
}

mkdirSync(join(raiz, 'assets'), { recursive: true });
for (const [nombre, t] of Object.entries(TEMAS)) {
  writeFileSync(join(raiz, 'assets', `reparto-${nombre}.svg`), reparto(t));
  writeFileSync(join(raiz, 'assets', `irpf-${nombre}.svg`), graficoIrpf(t));
}
console.log('\nEscritos assets/reparto-claro.svg, reparto-oscuro.svg, irpf-claro.svg e irpf-oscuro.svg');
