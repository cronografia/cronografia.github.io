// SPDX-License-Identifier: AGPL-3.0-or-later
// Cronografía · la línea de tiempo dentro de un enlace (ADR 11).
// El contenido va comprimido (deflate sin cabeceras) y en base64 de URL detrás
// de «#d=», así que nunca llega a ningún servidor: lo lee el navegador.

import { T } from './textos.js';

const RAIZ = new URL('../', import.meta.url);

function aBase64Url(bytes) {
  let binario = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binario += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(binario).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function deBase64Url(texto) {
  const b = texto.replace(/-/g, '+').replace(/_/g, '/');
  const binario = atob(b + '==='.slice((b.length + 3) % 4));
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
  return bytes;
}

async function pasarPor(stream, bytes) {
  const r = new Response(new Blob([bytes]).stream().pipeThrough(stream));
  return new Uint8Array(await r.arrayBuffer());
}

export async function comprimir(texto) {
  return aBase64Url(await pasarPor(new CompressionStream('deflate-raw'), new TextEncoder().encode(texto)));
}

export async function descomprimir(codigo) {
  return new TextDecoder().decode(await pasarPor(new DecompressionStream('deflate-raw'), deBase64Url(codigo)));
}

/*
 * Lo que viaja en el enlace: los datos sin las imágenes guardadas en el
 * navegador. Las que vienen de Wikimedia Commons se cambian por su dirección
 * pública (Special:FilePath); las subidas por la persona no pueden ir.
 * Devuelve { datos, sinImagen: número de imágenes que se quedan fuera }.
 */
export function datosParaEnlace(datos) {
  const copia = JSON.parse(JSON.stringify(datos));
  delete copia.estiloCss;
  let sinImagen = 0;
  for (const h of copia.hechos || []) {
    const img = h.imagen;
    if (!img || !img.src || /^https?:/i.test(img.src)) continue;
    const m = /^https:\/\/commons\.wikimedia\.org\/wiki\/(?:File|Archivo):(.+)$/i.exec(img.fuente || '');
    if (m) img.src = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + m[1] + '?width=1280';
    else { delete h.imagen; sinImagen++; }
  }
  return { datos: copia, sinImagen };
}

export async function crearEnlace(datos) {
  const { datos: limpio, sinImagen } = datosParaEnlace(datos);
  const codigo = await comprimir(JSON.stringify(limpio));
  return { enlace: new URL('ver/', RAIZ).href + '#d=' + codigo, sinImagen, largo: codigo.length };
}

export function codigoIncrustar(enlace, titulo) {
  const t = String(titulo || T.lineaSinTitulo).replace(/"/g, '&quot;');
  return `<iframe src="${enlace}" title="${t}" width="100%" height="620" style="border:0;border-radius:12px" allow="fullscreen" allowfullscreen loading="lazy"></iframe>`;
}
