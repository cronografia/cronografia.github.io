// SPDX-License-Identifier: AGPL-3.0-or-later
// Copia el visor actual a cada carpeta de ejemplos/ y rehace su index.html,
// para que cada ejemplo sea un paquete completo que se abre con doble clic.
import { readFileSync, writeFileSync, readdirSync, copyFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const visor = join(raiz, 'visor');
const plantilla = readFileSync(join(visor, 'plantilla.html'), 'utf8');
const version = /var VERSION = '([^']+)'/.exec(readFileSync(join(visor, 'visor.js'), 'utf8'))[1];
const escapar = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

for (const nombre of readdirSync(join(raiz, 'ejemplos'))) {
  const carpeta = join(raiz, 'ejemplos', nombre);
  const archivoDatos = join(carpeta, 'datos.js');
  if (!existsSync(archivoDatos)) continue;
  const contexto = { window: {} };
  vm.runInNewContext(readFileSync(archivoDatos, 'utf8'), contexto);
  const datos = contexto.window.CRONOGRAFIA;
  copyFileSync(join(visor, 'visor.js'), join(carpeta, 'visor.js'));
  copyFileSync(join(visor, 'visor.css'), join(carpeta, 'visor.css'));
  if (!existsSync(join(carpeta, 'estilo.css'))) copyFileSync(join(visor, 'estilo.css'), join(carpeta, 'estilo.css'));
  // Los ejemplos están dentro de la aplicación: el visor ofrece «Editar una copia».
  const html = plantilla
    .replace('<link rel="stylesheet" href="visor.css">', '<meta name="cronografia-app" content="../../">\n<link rel="stylesheet" href="visor.css">')
    .replaceAll('{{IDIOMA}}', escapar(datos.idioma || 'es'))
    .replaceAll('{{VERSION}}', version)
    .replaceAll('{{TITULO}}', escapar(datos.titulo || 'Cronografía'));
  writeFileSync(join(carpeta, 'index.html'), html);
  console.log(`ejemplos/${nombre}: ${datos.hechos.length} hechos, visor ${version}`);
}
