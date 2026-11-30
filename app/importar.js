// SPDX-License-Identifier: AGPL-3.0-or-later
// Cronografía · convierte lo que devuelve una IA en una línea de tiempo.
// Acepta el formato de texto de /ia (TÍTULO:, HECHO:, FECHA:…) y el JSON del
// formato (con o sin «window.CRONOGRAFIA =»). Es tolerante: quita los adornos
// de Markdown, entiende fechas escritas de otras formas y avisa de lo que no
// ha podido leer en vez de rechazarlo todo (ADR 5).

const COLORES_TEMA = ['#3b82f6', '#e4572e', '#17a398', '#9b5de5', '#e09f1f', '#d81159', '#5c946e', '#8d6a9f'];
const COLORES_ERA = ['#c2a36b', '#a08cc0', '#9aa36b', '#c48a8a', '#8a9bb0', '#a8917e'];

// Claves admitidas (sin tildes ni mayúsculas) → nombre interno.
const CLAVES = {
  titulo: 'titulo', title: 'titulo', 'titol': 'titulo',
  descripcion: 'descripcion', description: 'descripcion', 'descripcio': 'descripcion',
  idioma: 'idioma', language: 'idioma', lengua: 'idioma',
  autoria: 'autoria', autor: 'autoria', author: 'autoria',
  licencia: 'licencia', license: 'licencia',
  tema: 'tema', topic: 'tema', carril: 'tema', theme: 'tema',
  era: 'era', periodo: 'era', period: 'era',
  hecho: 'hecho', event: 'hecho', fet: 'hecho', feito: 'hecho', evento: 'hecho',
  fecha: 'fecha', date: 'fecha', inicio: 'fecha', start: 'fecha', data: 'fecha',
  fin: 'fin', end: 'fin', hasta: 'fin', final: 'fin',
  aproximada: 'aprox', approximate: 'aprox', aprox: 'aprox',
  importancia: 'importancia', importance: 'importancia',
  texto: 'texto', text: 'texto', descripcionhecho: 'texto',
  imagen: 'imagen', image: 'imagen', imatge: 'imagen', imaxe: 'imagen',
  fuente: 'fuente', source: 'fuente', font: 'fuente', fonte: 'fuente', fuentes: 'fuente',
  video: 'video'
};

function normalizar(t) {
  return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

function slug(t) {
  return normalizar(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'hecho';
}

const ROMANOS = { i: 1, v: 5, x: 10, l: 50, c: 100, d: 500, m: 1000 };

/*
 * Pasa una fecha escrita de cualquier forma razonable al formato de los datos.
 * Devuelve { valor, aprox } o null.
 */
export function normalizarFecha(texto) {
  let t = String(texto || '').trim().replace(/\*+/g, '').replace(/\.$/, '');
  if (!t) return null;
  let aprox = false;
  const conAprox = /^(c\.|ca\.|circa|hacia|aprox\.?|aproximadamente|cap a|cara a|~|≈|c\s)\s*/i;
  if (conAprox.test(t)) { aprox = true; t = t.replace(conAprox, '').trim(); }
  if (/\s+(inguru|aprox\.?)$/i.test(t)) { aprox = true; t = t.replace(/\s+(inguru|aprox\.?)$/i, '').trim(); }

  // Con hora: 1969-07-20T20:17:40Z, 1969-07-20 20:17:40 UTC, 2004-03-11 07:37 +01:00, 20/07/1969 20:17
  let h = /^(-?\d+)-(\d{1,2})-(\d{1,2})[T ,]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(.*)$/i.exec(t);
  if (!h) {
    const e = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{3,4})[ ,]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(.*)$/i.exec(t);
    if (e) h = [e[0], e[3], e[2], e[1], e[4], e[5], e[6], e[7]];
  }
  if (h) {
    const zona = String(h[7] || '').trim().replace(/^\((.*)\)$/, '$1');
    let sufijo = '';
    if (/^(z|utc|gmt)$/i.test(zona)) sufijo = 'Z';
    else {
      const z = /^(?:utc|gmt)?\s*([+-−])(\d{1,2})(?::?(\d{2}))?$/i.exec(zona);
      if (z) sufijo = (z[1] === '+' ? '+' : '-') + z[2].padStart(2, '0') + ':' + (z[3] || '00');
      else if (zona) return null;
    }
    if (+h[4] > 23 || +h[5] > 59 || (h[6] && +h[6] > 59)) return null;
    return {
      valor: h[1] + '-' + h[2].padStart(2, '0') + '-' + h[3].padStart(2, '0') + 'T' + h[4].padStart(2, '0') + ':' + h[5] + (h[6] ? ':' + h[6] : '') + sufijo,
      aprox
    };
  }

  // Formato propio: 1859, 1859-11, 1859-11-24, -350, -65000000
  let m = /^(-?\d+)(?:-(\d{1,2})(?:-(\d{1,2}))?)?$/.exec(t.replace(/[\s.](?=\d{3}\b)/g, ''));
  if (m) {
    let v = String(parseInt(m[1], 10));
    if (m[2]) v += '-' + m[2].padStart(2, '0') + (m[3] ? '-' + m[3].padStart(2, '0') : '');
    return { valor: v, aprox };
  }
  // 24/11/1859 o 24-11-1859
  m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{3,4})$/.exec(t);
  if (m) return { valor: m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0'), aprox };
  // 11/1859
  m = /^(\d{1,2})[/.-](\d{3,4})$/.exec(t);
  if (m) return { valor: m[2] + '-' + m[1].padStart(2, '0'), aprox };

  const n = normalizar(t);
  const numero = (s) => parseFloat(String(s).replace(/\s/g, '').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.'));
  // Hace X mil millones / millones / miles de años
  m = /^(?:hace|fa|hai|duela)?\s*([\d.,\s]+)\s*(mil millones|miles de millones|billion|ga|milers de milions)/.exec(n);
  if (m) return { valor: String(-Math.round(numero(m[1]) * 1e9)), aprox: true };
  m = /^(?:hace|fa|hai|duela)?\s*([\d.,\s]+)\s*(millones|milions|millons|million|ma\b|m\.?a\.?\b|milioi)/.exec(n);
  if (m) return { valor: String(-Math.round(numero(m[1]) * 1e6)), aprox: true };
  m = /^(?:hace|fa|hai|duela)?\s*([\d.,\s]+)\s*(mil|miles|milers|thousand|ka\b)\s*(anos|anys|years|urte)?/.exec(n);
  if (m && /^(hace|fa|hai|duela)|ka\b/.test(n)) return { valor: String(-Math.round(numero(m[1]) * 1e3)), aprox: true };
  m = /^(?:hace|fa|hai|duela)\s+([\d.,\s]+)\s*(anos|anys|years|urte)/.exec(n);
  if (m) return { valor: String(new Date().getFullYear() - Math.round(numero(m[1]))), aprox: true };
  // 350 a. C. / 350 aC / 350 BC / 350 BCE / K.a. 350
  m = /^(\d[\d.\s]*)\s*(a\.?\s*(de\s*)?c\.?|a\.?\s*n\.?\s*e\.?|bce?|b\.c\.?)$/.exec(n) || /^k\.?\s*a\.?\s*(\d[\d.\s]*)$/.exec(n);
  if (m) return { valor: String(-Math.round(numero(m[1]))), aprox };
  // 1859 d. C. / AD 1859
  m = /^(\d+)\s*(d\.?\s*(de\s*)?c\.?|ad|ce)$/.exec(n) || /^ad\s*(\d+)$/.exec(n);
  if (m) return { valor: String(parseInt(m[1], 10)), aprox };
  // Siglo XIX → mitad del siglo, aproximada
  m = /^(?:siglo|segle|seculo|century)\s+([ivxlcdm]+)\s*(a\.?\s*c\.?)?/.exec(n);
  if (m) {
    let s = 0, prev = 0;
    for (const ch of m[1].split('').reverse()) { const v = ROMANOS[ch]; s += v < prev ? -v : v; prev = Math.max(prev, v); }
    const medio = (s - 1) * 100 + 50;
    return { valor: String(m[2] ? -medio : medio), aprox: true };
  }
  return null;
}

function esSi(t) { return /^(s[ií]|yes|true|bai|1|x)$/i.test(String(t).trim()); }

function partirFuente(t) {
  const s = String(t).trim();
  const url = (s.match(/https?:\/\/[^\s|)>\]]+/) || [])[0];
  if (!url) return null;
  let titulo = s.replace(url, '').replace(/[|—–\-:()<>[\]]+\s*$/g, '').replace(/^\s*[|—–\-:]+/, '').trim();
  titulo = titulo.replace(/\s*[|—–]\s*$/, '').trim();
  return { titulo: titulo || url, url: url.replace(/[.,;]+$/, '') };
}

/* Quita los adornos que suelen poner los chats: bloque de código, negritas, viñetas. */
function limpiarTexto(texto) {
  let t = String(texto || '').replace(/\r\n?/g, '\n');
  const bloque = /```[a-zA-Z]*\n([\s\S]*?)```/.exec(t);
  if (bloque) t = bloque[1];
  return t.replace(/[“”]/g, '"').replace(/ /g, ' ');
}

/*
 * Lee la respuesta. Devuelve { datos, avisos: [texto…], buscar: { idHecho: término } }.
 * Lanza un error con un mensaje claro si no reconoce nada.
 */
export function leerRespuestaIA(texto) {
  const limpio = limpiarTexto(texto).trim();
  if (!limpio) throw new Error('No hay nada que leer.');
  if (limpio.startsWith('{') || /window\.CRONOGRAFIA\s*=/.test(limpio)) return leerJson(limpio);
  return leerTexto(limpio);
}

function leerJson(t) {
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  let cuerpo = t.slice(a, b + 1);
  let datos;
  try {
    datos = JSON.parse(cuerpo);
  } catch (e) {
    // Comas sobrantes antes de } o ], el fallo más común.
    cuerpo = cuerpo.replace(/,\s*([}\]])/g, '$1');
    datos = JSON.parse(cuerpo);
  }
  if (!Array.isArray(datos.hechos)) throw new Error('El JSON no tiene la lista «hechos».');
  datos.formato = 'cronografia';
  datos.version = datos.version || 1;
  const avisos = [], buscar = {};
  datos.hechos.forEach((h, i) => {
    if (!h.id) h.id = slug(h.titulo) + '-' + (i + 1);
    const f = normalizarFecha(h.inicio);
    if (f) { h.inicio = f.valor; if (f.aprox) h.aprox = true; } else h.inicio = '';
    if (h.fin) { const ff = normalizarFecha(h.fin); h.fin = ff ? ff.valor : undefined; }
    if (h.imagen && h.imagen.buscar) buscar[h.id] = h.imagen.buscar;
  });
  completar(datos, avisos);
  return { datos, avisos, buscar };
}

function leerTexto(t) {
  const datos = {
    formato: 'cronografia', version: 1, idioma: 'es', titulo: '', descripcion: '', autoria: '',
    licencia: 'CC BY-SA 4.0', carriles: [], eras: [], hechos: []
  };
  const avisos = [], buscar = {};
  const temas = new Map(); // nombre normalizado → carril
  const usados = new Set();
  let hecho = null, ultimaClave = null;
  let reconocidas = 0;

  const tema = (nombre, color) => {
    const k = normalizar(nombre);
    if (!k) return null;
    if (!temas.has(k)) {
      // El primer color de la paleta que no use ya otro tema.
      const libre = COLORES_TEMA.find((x) => !datos.carriles.some((y) => y.color.toLowerCase() === x)) || COLORES_TEMA[temas.size % COLORES_TEMA.length];
      const c = { id: slug(nombre), nombre: nombre.trim(), color: color || libre };
      while (datos.carriles.some((x) => x.id === c.id)) c.id += '-2';
      temas.set(k, c);
      datos.carriles.push(c);
    } else if (color) temas.get(k).color = color;
    return temas.get(k);
  };

  for (const lineaOriginal of t.split('\n')) {
    // «**FECHA:** 1859», «- FECHA: 1859», «## HECHO: …»
    const linea = lineaOriginal.replace(/^\s*(?:[-*>#]+\s*)?/, '');
    const m = /^\**([A-Za-zÁÉÍÓÚÜÑÀÈÒÇáéíóúüñàèòç ]{2,22}?)\**\s*:\s*\**\s*(.*)$/.exec(linea);
    const clave = m ? CLAVES[normalizar(m[1]).replace(/\s+/g, '')] : null;
    if (!clave) {
      // Continuación del texto (o línea suelta que se ignora).
      // Una línea en blanco separa párrafos; si no, la línea sigue el mismo párrafo.
      if (hecho && ultimaClave === 'texto') {
        const l = lineaOriginal.trim();
        if (!l) hecho.texto += '\n\n';
        else hecho.texto += (/\n\n$/.test(hecho.texto) || !hecho.texto ? '' : ' ') + l;
      }
      else if (!hecho && ultimaClave === 'descripcion' && lineaOriginal.trim()) datos.descripcion += ' ' + lineaOriginal.trim();
      continue;
    }
    reconocidas++;
    const valor = m[2].replace(/\**\s*$/, '').trim();
    ultimaClave = clave;
    if (clave === 'hecho') {
      hecho = { titulo: valor, inicio: '', texto: '', fuentes: [], importancia: 2 };
      let id = slug(valor);
      while (usados.has(id)) id += '-2';
      usados.add(id);
      hecho.id = id;
      datos.hechos.push(hecho);
      continue;
    }
    if (!hecho) {
      if (clave === 'titulo') datos.titulo = valor;
      else if (clave === 'descripcion') datos.descripcion = valor;
      else if (clave === 'idioma') { const c = normalizar(valor).slice(0, 2); if (['es', 'ca', 'gl', 'eu', 'en'].includes(c)) datos.idioma = c; }
      else if (clave === 'autoria') datos.autoria = valor;
      else if (clave === 'licencia') datos.licencia = valor;
      else if (clave === 'tema') {
        const [nombre, color] = valor.split('|').map((s) => s.trim());
        tema(nombre, /^#[0-9a-f]{6}$/i.test(color || '') ? color : null);
      } else if (clave === 'era') {
        const [nombre, ini, fin] = valor.split('|').map((s) => s.trim());
        const fi = normalizarFecha(ini), ff = normalizarFecha(fin);
        if (nombre && fi) {
          const era = { id: 'era-' + slug(nombre), nombre, inicio: fi.valor, color: COLORES_ERA[datos.eras.length % COLORES_ERA.length] };
          if (ff) era.fin = ff.valor;
          datos.eras.push(era);
        } else if (nombre) avisos.push(`La era «${nombre}» no tiene una fecha de inicio que se pueda leer; no se ha añadido.`);
      }
      continue;
    }
    if (clave === 'titulo') hecho.titulo = valor;
    else if (clave === 'fecha') {
      const f = normalizarFecha(valor);
      if (f) { hecho.inicio = f.valor; if (f.aprox) hecho.aprox = true; } else hecho.fechaIlegible = valor;
    } else if (clave === 'fin') {
      const f = normalizarFecha(valor);
      if (f) hecho.fin = f.valor;
    } else if (clave === 'aprox') { if (esSi(valor)) hecho.aprox = true; }
    else if (clave === 'tema') { const c = tema(valor); if (c) hecho.carril = c.id; }
    else if (clave === 'importancia') { const n = parseInt(valor, 10); if (n >= 1 && n <= 3) hecho.importancia = n; }
    else if (clave === 'texto') hecho.texto = valor;
    else if (clave === 'imagen') {
      if (valor && !/^(no|ninguna|none|-)$/i.test(valor)) buscar[hecho.id] = valor.replace(/^(file|archivo):/i, '').trim();
    } else if (clave === 'fuente') { const f = partirFuente(valor); if (f) hecho.fuentes.push(f); }
    else if (clave === 'video') { if (/^https?:\/\//.test(valor)) hecho.video = valor; }
  }

  if (!reconocidas || !datos.hechos.length) {
    throw new Error('No se ha encontrado ningún hecho. La respuesta tiene que tener líneas que empiecen por «HECHO:».');
  }
  datos.hechos.forEach((h) => {
    h.texto = h.texto.replace(/\n{3,}/g, '\n\n').replace(/ \n/g, '\n').trim();
    if (h.fechaIlegible) {
      avisos.push(`«${h.titulo}»: no se ha entendido la fecha «${h.fechaIlegible}»; ponla a mano.`);
      delete h.fechaIlegible;
    }
  });
  completar(datos, avisos);
  return { datos, avisos, buscar };
}

/* Lo que falte: título, un tema para los hechos sin tema y los avisos generales. */
function completar(datos, avisos) {
  if (!datos.titulo) datos.titulo = 'Línea de tiempo';
  if (!Array.isArray(datos.carriles)) datos.carriles = [];
  if (!Array.isArray(datos.eras)) datos.eras = [];
  const ids = new Set(datos.carriles.map((c) => c.id));
  const sinTema = datos.hechos.filter((h) => !ids.has(h.carril));
  if (sinTema.length) {
    let general = datos.carriles[0];
    if (!general) {
      general = { id: 'general', nombre: 'General', color: COLORES_TEMA[0] };
      datos.carriles.push(general);
    }
    sinTema.forEach((h) => { h.carril = general.id; });
  }
  const sinFecha = datos.hechos.filter((h) => !h.inicio).length;
  const sinFuente = datos.hechos.filter((h) => !(h.fuentes || []).length).length;
  if (sinFecha) avisos.push(sinFecha === 1 ? '1 hecho no tiene fecha: aparece marcado en la lista.' : `${sinFecha} hechos no tienen fecha: aparecen marcados en la lista.`);
  if (sinFuente) avisos.push(sinFuente === 1 ? '1 hecho no tiene fuente.' : `${sinFuente} hechos no tienen fuente.`);
}
