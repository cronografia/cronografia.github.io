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

/* Crear el enlace lo hace el visor (visor.js), que también lo usa en sus páginas (ADR 11). */
export function datosParaEnlace(datos) {
  return window.Cronografia._interno.datosParaEnlace(datos, null);
}

export async function crearEnlace(datos) {
  return window.Cronografia._interno.crearEnlace(datos, new URL('ver/', RAIZ).href, null);
}

export function codigoIncrustar(enlace, titulo) {
  return window.Cronografia._interno.codigoIncrustar(enlace, titulo || T.lineaSinTitulo);
}
