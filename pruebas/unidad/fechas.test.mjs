// SPDX-License-Identifier: AGPL-3.0-or-later
// Fechas del visor (ADR 3): lectura, textos y escala.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const contexto = { window: {}, document: {} };
vm.runInNewContext(readFileSync(new URL('../../visor/visor.js', import.meta.url), 'utf8'), contexto);
const I = contexto.window.Cronografia._interno;
const T = I.textosPara('es');

test('lee años, meses, días y antes de Cristo', () => {
  assert.equal(I.textoFecha(I.leerFecha('1859-11-24'), T), '24 de noviembre de 1859');
  assert.equal(I.textoFecha(I.leerFecha('-350'), T), '350 a. C.');
  assert.equal(I.leerFecha('-1').astro, 0, 'el 1 a. C. es el año astronómico 0');
  assert.match(I.textoFecha(I.leerFecha('-65000000'), T), /hace 65 millones de años/);
  assert.equal(I.leerFecha('1859-13'), null);
  assert.equal(I.leerFecha('1859-02-30'), null);
});

test('lee horas con su huso y las coloca en UTC', () => {
  const a = I.leerFecha('2004-03-11T07:37+01:00');
  const b = I.leerFecha('2004-03-11T06:37Z');
  assert.equal(I.textoFecha(a, T), '11 de marzo de 2004, 7:37 (UTC+1)');
  assert.ok(Math.abs(a.inicio - b.inicio) < 1e-9, 'el mismo instante');
  assert.equal(I.leerFecha('1969-07-20T25:00Z'), null);
});

test('las marcas de la escala antes de Cristo caen en cifras redondas', () => {
  const t0 = I.leerFecha('-1000').inicio, t1 = I.leerFecha('500').inicio;
  const textos = I.marcasEscala(t0, t1, (t1 - t0) / 1200, T, 0).map((m) => m.texto);
  const ac = textos.filter((x) => / a\. C\.$/.test(x));
  assert.ok(ac.length >= 3, textos.join(' '));
  assert.ok(ac.every((x) => parseInt(x, 10) % 100 === 0), 'cifras redondas: ' + textos.join(' '));
});

test('la escala baja hasta los minutos en el huso del eje', () => {
  const t0 = I.leerFecha('1969-07-20T20:00Z').inicio, t1 = I.leerFecha('1969-07-20T21:00Z').inicio;
  // (los arreglos vienen de otro contexto de vm: se comparan como texto)
  assert.equal(I.marcasEscala(t0, t1, (t1 - t0) / 900, T, 0).map((m) => m.texto).slice(0, 3).join(' '), '20:00 20:10 20:20');
  assert.equal(I.marcasEscala(t0, t1, (t1 - t0) / 900, T, 60)[0].texto, '21:00');
});

test('el ejemplo se lee entero', () => {
  const ctx = { window: {} };
  vm.runInNewContext(readFileSync(new URL('../../ejemplos/ideas-evolutivas/datos.js', import.meta.url), 'utf8'), ctx);
  const m = I.preparar(ctx.window.CRONOGRAFIA);
  assert.equal(m.hechos.length, ctx.window.CRONOGRAFIA.hechos.length, 'ningún hecho con fecha ilegible');
  assert.equal(m.carriles.length, 3);
  assert.equal(m.eras.length, 4);
});

test('todas las páginas llevan icono para la pestaña, también la de los paquetes', () => {
  for (const p of ['index.html', 'ver/index.html', ...['', 'ca/', 'gl/', 'eu/', 'en/'].flatMap((l) => ['ayuda/' + l + 'index.html', 'ia/' + l + 'index.html'])]) {
    const html = readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
    const m = /<link rel="icon" href="([^"]+)"/.exec(html);
    assert.ok(m, p);
    readFileSync(new URL(m[1], new URL('../../' + p, import.meta.url)));
  }
  assert.match(I.rellenarPlantilla({ titulo: 'x' }), /<link rel="icon" type="image\/svg\+xml" href="data:image\/svg\+xml,/);
});
