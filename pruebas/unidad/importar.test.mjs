// SPDX-License-Identifier: AGPL-3.0-or-later
// Lo que devuelve una IA (ADR 5): fechas escritas de muchas formas y respuestas con adornos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizarFecha, leerRespuestaIA } from '../../app/importar.js';

test('entiende fechas escritas de otras formas', () => {
  const casos = {
    '350 a. C.': '-350', '200 BC': '-200', 'hacia 1500': '1500', '24/11/1859': '1859-11-24',
    'hace 65 millones de años': '-65000000', 'hace 3,2 millones de años': '-3200000',
    'siglo XIX': '1850', '1969-07-20 20:17:40 UTC': '1969-07-20T20:17:40Z',
    '2004-03-11 07:37 (UTC+1)': '2004-03-11T07:37+01:00'
  };
  for (const [entrada, salida] of Object.entries(casos)) assert.equal(normalizarFecha(entrada).valor, salida, entrada);
  assert.equal(normalizarFecha('hacia 1500').aprox, true);
  assert.equal(normalizarFecha('cuando sea'), null);
});

test('lee una respuesta con bloque de código, negritas y viñetas', () => {
  const r = leerRespuestaIA('Aquí tienes:\n```\n**TÍTULO:** Prueba\nTEMA: Uno\nTEMA: Dos\n\n- **HECHO:** A\n- FECHA: 350 a. C.\n- TEMA: Dos\n- TEXTO: Primera línea.\nsigue el párrafo.\n- IMAGEN: Aristotle bust\n- FUENTE: Algo | https://es.wikipedia.org/wiki/Algo\n\nHECHO: B\nFECHA: cuando sea\n```\nCopia el bloque.');
  assert.equal(r.datos.titulo, 'Prueba');
  assert.equal(r.datos.hechos.length, 2);
  assert.equal(r.datos.hechos[0].inicio, '-350');
  assert.equal(r.datos.hechos[0].texto, 'Primera línea. sigue el párrafo.');
  assert.equal(r.datos.hechos[0].carril, r.datos.carriles[1].id);
  assert.notEqual(r.datos.carriles[0].color, r.datos.carriles[1].color, 'colores distintos');
  assert.equal(Object.values(r.buscar)[0], 'Aristotle bust');
  assert.ok(r.avisos.some((a) => /cuando sea/.test(a)));
});

test('acepta el JSON del formato, aunque traiga comas de más', () => {
  const r = leerRespuestaIA('{"titulo":"X","hechos":[{"titulo":"A","inicio":"350 a. C.",},],}');
  assert.equal(r.datos.hechos[0].inicio, '-350');
});

test('rechaza lo que no es una línea de tiempo con un mensaje claro', () => {
  assert.throws(() => leerRespuestaIA('hola, no sé'), /HECHO/);
});
