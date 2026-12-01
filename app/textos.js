// SPDX-License-Identifier: AGPL-3.0-or-later
// Cronografía · idioma de la aplicación: el que se eligió en este navegador o,
// si no, el del sistema (ADR 13). Los textos están en app/textos/<idioma>.js.

import es from './textos/es.js';
import ca from './textos/ca.js';
import gl from './textos/gl.js';
import eu from './textos/eu.js';
import en from './textos/en.js';

const TODOS = { es, ca, gl, eu, en };
export const IDIOMAS = { es: 'Castellano', ca: 'Català', gl: 'Galego', eu: 'Euskara', en: 'English' };

function elegir() {
  try {
    const guardado = localStorage.getItem('cronografia-idioma');
    if (TODOS[guardado]) return guardado;
  } catch (e) { /* sin almacenamiento */ }
  for (const l of navigator.languages || [navigator.language || 'es']) {
    const c = String(l).toLowerCase().split('-')[0];
    if (TODOS[c]) return c;
  }
  return 'es';
}

export const IDIOMA = elegir();
// Lo que aún no esté traducido sale en castellano.
export const T = Object.assign({}, es, TODOS[IDIOMA]);
export const MESES = T.meses;

export function cambiarIdioma(codigo) {
  try { localStorage.setItem('cronografia-idioma', codigo); } catch (e) { /* sin almacenamiento */ }
  location.reload();
}
