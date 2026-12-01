// SPDX-License-Identifier: AGPL-3.0-or-later
// Comprueba la sintaxis de todos los archivos JavaScript del proyecto.
import { readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const fallos = [];
let n = 0;
function recorrer(d) {
  for (const x of readdirSync(join(raiz, d))) {
    const r = join(d, x);
    if (x === 'node_modules' || x.startsWith('.')) continue;
    if (statSync(join(raiz, r)).isDirectory()) recorrer(r);
    else if (/\.(m?js)$/.test(x) && !r.startsWith('ejemplos') && !r.includes('sw-plantilla')) {
      n++;
      try { execFileSync(process.execPath, ['--check', join(raiz, r)], { stdio: 'pipe' }); } catch (e) { fallos.push(r + ': ' + e.stderr); }
    }
  }
}
recorrer('.');
if (fallos.length) { console.error(fallos.join('\n')); process.exit(1); }
console.log(`Sintaxis correcta en ${n} archivos.`);
