// SPDX-License-Identifier: AGPL-3.0-or-later
// Cronografía · comprueba los vídeos que pone una IA (ADR 16).
// Las IA inventan direcciones de vídeos. Al importar lo que han dado, se pregunta
// a la web de origen si el vídeo existe y cómo se titula; los que no existen se
// quitan y se avisa. Solo lo hace la aplicación, al importar: la página de un
// enlace no consulta nada hasta que alguien pulsa el vídeo.

import { T } from './textos.js';

/* De qué web es un vídeo y su identificador, o null si no es de ninguna conocida. */
export function webDelVideo(url) {
  const u = String(url || '');
  let m;
  if ((m = /^https?:\/\/(?:www\.|m\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/i.exec(u))) return { web: 'youtube', id: m[1] };
  if ((m = /^https?:\/\/(?:www\.|player\.)?vimeo\.com\/(?:video\/)?(\d+)/i.exec(u))) return { web: 'vimeo', id: m[1] };
  if ((m = /^https?:\/\/(?:www\.)?archive\.org\/(?:details|embed)\/([^/?#]+)/i.exec(u))) return { web: 'archive', id: m[1] };
  if ((m = /^https?:\/\/commons\.(?:m\.)?wikimedia\.org\/wiki\/(?:File|Archivo|Fitxer|Ficheiro|Fitxategi):([^?#]+\.(?:webm|ogv|ogg|mpe?g|mp4))(?:[?#]|$)/i.exec(u))) return { web: 'commons', id: decodeURIComponent(m[1]) };
  if ((m = /^https?:\/\/(?:www\.)?rtve\.es\/(?:(?:play|alacarta)\/videos\/(?:[^?#]*\/)?(\d{5,})\/?(?:[?#]|$)|v\/(\d{5,}))/i.exec(u))) return { web: 'rtve', id: m[1] || m[2] };
  return null;
}

async function pedir(url) {
  const r = await fetch(url);
  return { estado: r.status, datos: r.ok ? await r.json().catch(() => null) : null };
}

/*
 * { existe: true | false | null, titulo }. null: no se ha podido saber (sin
 * conexión, una web desconocida); entonces el vídeo se deja.
 */
export async function comprobarVideo(url) {
  const w = webDelVideo(url);
  if (!w) return { existe: null, titulo: '' };
  try {
    if (w.web === 'youtube') {
      const r = await pedir('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + w.id));
      if (r.estado === 404 || r.estado === 400) return { existe: false, titulo: '' };
      return { existe: r.estado === 200 || r.estado === 401 || r.estado === 403 ? true : null, titulo: (r.datos && r.datos.title) || '' };
    }
    if (w.web === 'vimeo') {
      const r = await pedir('https://vimeo.com/api/oembed.json?url=' + encodeURIComponent('https://vimeo.com/' + w.id));
      if (r.estado === 404) return { existe: false, titulo: '' };
      return { existe: r.estado === 200 ? true : null, titulo: (r.datos && r.datos.title) || '' };
    }
    if (w.web === 'archive') {
      const r = await pedir('https://archive.org/metadata/' + encodeURIComponent(w.id));
      if (r.estado !== 200 || !r.datos) return { existe: null, titulo: '' };
      if (!r.datos.metadata) return { existe: false, titulo: '' };
      const t = r.datos.metadata.title;
      return { existe: true, titulo: String(Array.isArray(t) ? t[0] : t || '') };
    }
    if (w.web === 'commons') {
      const r = await pedir('https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&titles=' + encodeURIComponent('File:' + w.id));
      const p = r.datos && r.datos.query && r.datos.query.pages && r.datos.query.pages[0];
      if (!p) return { existe: null, titulo: '' };
      if (p.missing || p.invalid) return { existe: false, titulo: '' };
      return { existe: true, titulo: p.title.replace(/^[^:]+:/, '').replace(/\.[a-z0-9]+$/i, '').replace(/_/g, ' ') };
    }
    if (w.web === 'rtve') {
      const r = await pedir('https://www.rtve.es/api/videos/' + w.id + '.json');
      if (r.estado === 404) return { existe: false, titulo: '' };
      const it = r.datos && r.datos.page && r.datos.page.items && r.datos.page.items[0];
      return { existe: r.estado === 200 ? true : null, titulo: (it && (it.longTitle || it.title)) || '' };
    }
  } catch (e) { /* sin conexión o la web no responde */ }
  return { existe: null, titulo: '' };
}

/* Comprueba los vídeos de unos hechos: pone su título y quita los que no existen. Devuelve los avisos. */
export async function comprobarVideos(hechos) {
  const conVideo = (hechos || []).filter((h) => h.video);
  const avisos = [];
  await Promise.all(conVideo.map(async (h) => {
    const r = await comprobarVideo(h.video);
    if (r.existe === false) {
      avisos.push(T.videoQuitado(h.titulo, h.video));
      delete h.video;
      delete h.videoTitulo;
    } else if (r.titulo && !h.videoTitulo) h.videoTitulo = r.titulo;
  }));
  return avisos;
}
