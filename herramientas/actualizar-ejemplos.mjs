// SPDX-License-Identifier: AGPL-3.0-or-later
// Copia el visor actual a cada carpeta de ejemplos/ y rehace su index.html,
// para que cada ejemplo sea un paquete completo que se abre con doble clic.
import { readFileSync, writeFileSync, readdirSync, copyFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const visor = join(raiz, 'visor');
const contextoVisor = { window: {}, document: {} };
vm.runInNewContext(readFileSync(join(visor, 'visor.js'), 'utf8'), contextoVisor);
const { rellenarPlantilla } = contextoVisor.window.Cronografia._interno;
const version = /var VERSION = '([^']+)'/.exec(readFileSync(join(visor, 'visor.js'), 'utf8'))[1];

function escapar(t) {
  return String(t || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function paraRedes(datos, nombre) {
  const d = escapar(datos.descripcion);
  return `<meta name="description" content="${d}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Cronografía">
<meta property="og:title" content="${escapar(datos.titulo)} · Cronografía">
<meta property="og:description" content="${d}">
<meta property="og:url" content="https://cronografia.github.io/ejemplos/${nombre}/">
<meta property="og:image" content="https://cronografia.github.io/iconos/vista-previa.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Cronografía: una línea de tiempo con eje, eras, temas e imágenes">
<meta name="twitter:card" content="summary_large_image">
`;
}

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
  // Y, como se comparten, llevan su descripción y la imagen para redes sociales
  // (solo los ejemplos: un paquete de otra persona no lleva la imagen de Cronografía).
  const html = rellenarPlantilla(datos)
    .replace('<link rel="stylesheet" href="visor.css">', '<meta name="cronografia-app" content="../../">\n' + paraRedes(datos, nombre) + '<link rel="stylesheet" href="visor.css">');
  writeFileSync(join(carpeta, 'index.html'), html);
  console.log(`ejemplos/${nombre}: ${datos.hechos.length} hechos, visor ${version}`);
}
