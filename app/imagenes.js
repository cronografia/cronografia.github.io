// SPDX-License-Identifier: AGPL-3.0-or-later
// Cronografía · reduce las imágenes al importarlas, para que el paquete pese poco.

const LADO_MAXIMO = 1600;
const CALIDAD = 0.82;

/* Devuelve { blob, ancho, alto, extension }. WebP si el navegador sabe hacerlo; si no, JPEG. */
export async function reducirImagen(archivo) {
  const mapa = await createImageBitmap(archivo);
  const escala = Math.min(1, LADO_MAXIMO / Math.max(mapa.width, mapa.height));
  const ancho = Math.round(mapa.width * escala);
  const alto = Math.round(mapa.height * escala);
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;
  const ctx = lienzo.getContext('2d');
  ctx.fillStyle = '#ffffff'; // las transparencias, sobre blanco (JPEG no las admite)
  ctx.fillRect(0, 0, ancho, alto);
  ctx.drawImage(mapa, 0, 0, ancho, alto);
  mapa.close && mapa.close();
  let blob = await new Promise((r) => lienzo.toBlob(r, 'image/webp', CALIDAD));
  let extension = 'webp';
  if (!blob || blob.type !== 'image/webp') {
    blob = await new Promise((r) => lienzo.toBlob(r, 'image/jpeg', CALIDAD));
    extension = 'jpg';
  }
  // Si el original ya era más ligero y no hacía falta reducirlo, se queda el original.
  if (escala === 1 && archivo.size < blob.size && /^image\/(jpeg|webp|png)$/.test(archivo.type)) {
    return { blob: archivo, ancho, alto, extension: archivo.type.split('/')[1].replace('jpeg', 'jpg') };
  }
  return { blob, ancho, alto, extension };
}

export function tamanoLegible(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB';
  return (bytes / 1024 / 1024).toLocaleString(document.documentElement.lang || 'es', { maximumFractionDigits: 1 }) + ' MB';
}
