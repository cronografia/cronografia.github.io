// SPDX-License-Identifier: AGPL-3.0-or-later
// Cronografía · busca imágenes libres en Wikimedia Commons.
// Lo pide el navegador de quien edita, solo cuando busca una imagen o importa
// lo que le ha dado una IA; no se manda nada más que el término de búsqueda
// (ADR 10).

const API = 'https://commons.wikimedia.org/w/api.php';

function limpiarHtml(h) {
  const d = document.createElement('div');
  d.innerHTML = String(h || '');
  return d.textContent.replace(/\s+/g, ' ').trim();
}

const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(parametros, intentos = 4) {
  const url = API + '?' + new URLSearchParams(Object.assign({ format: 'json', formatversion: '2', origin: '*' }, parametros));
  for (let i = 0; i < intentos; i++) {
    const r = await fetch(url);
    if (r.status === 429 || r.status >= 500) { await espera(1500 * (i + 1)); continue; }
    if (!r.ok) throw new Error('Wikimedia Commons: ' + r.status);
    return r.json();
  }
  throw new Error('Wikimedia Commons no responde ahora; prueba dentro de un rato.');
}

/* Solo licencias que permiten reutilizar: dominio público, CC0, CC BY y CC BY-SA. */
function licenciaLibre(l) {
  if (!l) return false;
  if (/\bNC\b|\bND\b|fair use|non-free/i.test(l)) return false;
  return /public domain|dominio p|^PD|CC0|CC BY|CC-BY|Attribution|GFDL|no restrictions/i.test(l);
}

/*
 * Busca imágenes. Devuelve hasta «cuantas» resultados:
 * { titulo, miniatura (330 px), imagen (1280 px), pagina, autor, licencia }.
 * Si el término es el nombre exacto de un archivo («File:…» o «…jpg»), lo usa.
 */
const VACIAS = new Set(('de la el los las del y e en a al con por para un una unos unas su sus se que o ' +
  'the of and in on a an to for with by from at its el les els i amb per dels o da do das dos na no ' +
  'publica presenta llega primer primera nuevo nueva').split(' '));

export async function buscarImagenes(termino, cuantas = 8) {
  const encontradas = await buscarUnaVez(termino, cuantas);
  if (encontradas.length) return encontradas;
  // Sin resultados: otra vez solo con las palabras con contenido (como mucho, cuatro).
  const palabras = String(termino || '').split(/[\s,.;:«»"()]+/).filter((w) => w && !VACIAS.has(w.toLowerCase()));
  if (palabras.length < 2 || palabras.join(' ') === String(termino).trim()) return encontradas;
  return buscarUnaVez(palabras.slice(0, 4).join(' '), cuantas);
}

async function buscarUnaVez(termino, cuantas) {
  const t = String(termino || '').trim();
  if (!t) return [];
  const exacto = /\.(jpe?g|png|webp|gif|tiff?)$/i.test(t);
  const parametros = exacto
    ? { action: 'query', titles: 'File:' + t.replace(/^(file|archivo):/i, ''), prop: 'imageinfo' }
    : { action: 'query', generator: 'search', gsrsearch: 'filetype:bitmap ' + t, gsrnamespace: '6', gsrlimit: String(cuantas + 4), prop: 'imageinfo' };
  Object.assign(parametros, { iiprop: 'url|extmetadata|size|mime', iiurlwidth: '1280' }); // Wikimedia solo sirve anchos estándar (250, 330, 500, 960, 1280…)
  const datos = await api(parametros);
  const paginas = ((datos.query && datos.query.pages) || []).filter((p) => p.imageinfo);
  paginas.sort((a, b) => (a.index || 0) - (b.index || 0));
  const resultado = [];
  for (const p of paginas) {
    const ii = p.imageinfo[0];
    const m = ii.extmetadata || {};
    const licencia = limpiarHtml((m.LicenseShortName || {}).value);
    if (!licenciaLibre(licencia) || !/^image\/(jpeg|png|webp|gif|tiff)/.test(ii.mime || '')) continue;
    let autor = limpiarHtml((m.Artist || {}).value) || limpiarHtml((m.Credit || {}).value);
    if (/^unknown author/i.test(autor)) autor = 'Autor desconocido';
    resultado.push({
      titulo: p.title.replace(/^File:/, ''),
      miniatura: (ii.thumburl || ii.url).replace(/\/\d+px-/, '/330px-'),
      imagen: ii.thumburl || ii.url,
      pagina: ii.descriptionurl,
      autor: autor.slice(0, 140),
      licencia: /public domain|dominio p|^PD/i.test(licencia) ? 'Dominio público' : licencia
    });
    if (resultado.length >= cuantas) break;
  }
  return resultado;
}

/* Descarga la imagen elegida para guardarla dentro de la línea de tiempo. */
export async function descargar(direccion) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(direccion);
    if (r.status === 429 || r.status >= 500) { await espera(1500 * (i + 1)); continue; }
    if (!r.ok) throw new Error('No se ha podido descargar la imagen (' + r.status + ').');
    return r.blob();
  }
  throw new Error('Wikimedia Commons no responde ahora; prueba dentro de un rato.');
}
