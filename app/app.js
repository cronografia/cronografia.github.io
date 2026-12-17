// SPDX-License-Identifier: AGPL-3.0-or-later
// Cronografía · la aplicación: inicio (tus líneas de tiempo) y editor.
// La vista previa del editor es el propio visor (visor/visor.js), el mismo
// que va dentro de cada paquete.

import * as almacen from './almacen.js';
import { reducirImagen, tamanoLegible } from './imagenes.js';
import { T, MESES, IDIOMA, IDIOMAS, cambiarIdioma } from './textos.js';
import { leerRespuestaIA } from './importar.js';
import { comprobarVideos } from './videos.js';
import { buscarImagenes, descargar } from './commons.js';
import { crearPaquete, leerPaquete, descargar as descargarArchivo } from './paquete.js';
import { crearEnlace, codigoIncrustar } from './enlace.js';

const C = window.Cronografia;
const I = C._interno;
const raiz = document.getElementById('app');

/* ========================================================================
 * Utilidades
 * ====================================================================== */
function el(etiqueta, atributos, ...hijos) {
  const e = document.createElement(etiqueta);
  for (const [k, v] of Object.entries(atributos || {})) {
    if (v == null || v === false) continue;
    if (k === 'clase') e.className = v;
    else if (k === 'texto') e.textContent = v;
    else if (k.startsWith('al') && typeof v === 'function') e.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'html') e.innerHTML = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const h of hijos.flat()) if (h != null && h !== false) e.append(h.nodeType ? h : String(h));
  return e;
}

// Iconos de Lucide (ISC).
const ICONOS = {
  mas: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  atras: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  deshacer: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  rehacer: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
  papelera: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  copiar: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  imagen: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
  enlace: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  arriba: '<path d="m18 15-6-6-6 6"/>',
  abajo: '<path d="m6 9 6 6 6-6"/>',
  cerrar: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  ojo: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  lapiz: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  aviso: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  buscar: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  compartir: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',
  carpeta: '<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>',
  descargar: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  codigo: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
  enviar: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  ayuda: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  imprimir: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  ia: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/>'
};
function icono(nombre) {
  return el('span', { clase: 'ap-icono', html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONOS[nombre] + '</svg>' });
}
function botonIcono(nombre, rotulo, accion, clase) {
  return el('button', { type: 'button', clase: 'ap-boton-icono ' + (clase || ''), title: rotulo, 'aria-label': rotulo, alclick: accion }, icono(nombre));
}

function slug(t) {
  return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'hecho';
}
function sinTildes(t) { return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
function clonar(o) { return JSON.parse(JSON.stringify(o)); }

function fechaRelativa(ms) {
  const d = new Date(ms), hoy = new Date();
  const mismoDia = d.toDateString() === hoy.toDateString();
  const hora = d.toLocaleTimeString(T.locale, { hour: '2-digit', minute: '2-digit' });
  if (mismoDia) return T.hoyALas(hora);
  const opciones = { day: 'numeric', month: 'long' };
  if (d.getFullYear() !== hoy.getFullYear()) opciones.year = 'numeric';
  return T.elDia(d.toLocaleDateString(T.locale, opciones));
}

/* Avisos que aparecen abajo y se cierran al tocarlos (o solos, a los 7 s). */
let avisoActual = null;
/* fijo: se queda hasta que se toca (para lo que hay que leer con calma). */
function avisar(texto, accion, fijo) {
  if (avisoActual) avisoActual.remove();
  const caja = el('div', { clase: 'ap-aviso', role: 'status', title: T.cerrarAviso },
    el('span', { texto }));
  if (accion) {
    caja.append(el('button', {
      type: 'button', clase: 'ap-aviso-accion', texto: accion.rotulo,
      alclick: (ev) => { ev.stopPropagation(); caja.remove(); accion.hacer(); }
    }));
  }
  caja.addEventListener('click', () => caja.remove());
  document.body.append(caja);
  avisoActual = caja;
  if (fijo) caja.classList.add('ap-aviso-fijo');
  else setTimeout(() => { if (caja.isConnected) caja.remove(); }, 7000);
}

/* ========================================================================
 * Datos: línea nueva y lectura de un datos.js
 * ====================================================================== */
const COLORES_TEMA = ['#3b82f6', '#e4572e', '#17a398', '#9b5de5', '#e09f1f', '#d81159', '#5c946e', '#8d6a9f'];
const COLORES_ERA = ['#c2a36b', '#a08cc0', '#9aa36b', '#c48a8a', '#8a9bb0', '#a8917e'];

function lineaNueva() {
  return {
    formato: 'cronografia', version: 1, idioma: IDIOMA,
    titulo: T.sinTitulo, descripcion: '', autoria: '', licencia: 'CC BY-SA 4.0',
    carriles: [{ id: 'general', nombre: T.temaGeneral, color: COLORES_TEMA[0] }],
    eras: [], hechos: []
  };
}

/* El contenido de un datos.js: «window.CRONOGRAFIA = { … };» */
function leerDatosJs(texto) {
  const inicio = texto.indexOf('{');
  const fin = texto.lastIndexOf('}');
  if (inicio < 0 || fin < inicio) throw new Error('formato');
  const datos = JSON.parse(texto.slice(inicio, fin + 1));
  if (datos.formato !== 'cronografia' || !Array.isArray(datos.hechos)) throw new Error('formato');
  return datos;
}

/* ========================================================================
 * Rutas: #/ (inicio), #/ver/<id> (la línea entera, sin el editor) y #/editar/<id>
 * ====================================================================== */
async function ir() {
  const m = /^#\/editar\/([\w-]+)/.exec(location.hash);
  const v = /^#\/ver\/([\w-]+)/.exec(location.hash);
  if (editor) { const e = editor; editor = null; await e.cerrar(); }
  if (vista) { vista.cerrar(); vista = null; }
  if (location.hash === '#/importar') {
    // Una copia que llega desde la página de un enlace («Editar una copia»).
    const guardado = localStorage.getItem('cronografia-importar');
    localStorage.removeItem('cronografia-importar');
    if (guardado) { crearDesdeIA(JSON.parse(guardado)); return; }
    location.hash = '#/';
    return;
  }
  if (m) abrirEditor(m[1]);
  else if (v) abrirVista(v[1]);
  else mostrarInicio();
}
window.addEventListener('hashchange', ir);

/* ========================================================================
 * Inicio
 * ====================================================================== */
async function mostrarInicio() {
  document.title = T.app;
  document.documentElement.lang = IDIOMA;
  raiz.className = 'ap-raiz ap-raiz-inicio';
  raiz.textContent = '';
  const lista = el('div', { clase: 'ap-tarjetas' });
  raiz.append(
    el('header', { clase: 'ap-cabecera-inicio' },
      el('div', { clase: 'ap-marca' }, marca(), el('span', { texto: T.app })),
      el('div', { clase: 'ap-cabecera-derecha' }, el('a', { clase: 'ap-boton ap-boton-pequeno', href: T.rutaAyuda }, icono('ayuda'), T.ayuda), selectorIdioma())),
    el('main', { clase: 'ap-inicio' },
      el('section', { clase: 'ap-portada' },
        el('h1', { texto: T.lema }),
        el('p', { texto: T.presentacion }),
        el('div', { clase: 'ap-portada-botones' },
          el('button', { type: 'button', clase: 'ap-boton ap-boton-principal', alclick: crearLinea }, icono('mas'), T.nueva),
          el('button', { type: 'button', clase: 'ap-boton ap-boton-principal', alclick: () => abrirPanelIA({ alLeer: crearDesdeIA }) }, icono('ia'), T.hacerConIA),
          el('a', { clase: 'ap-boton', href: 'ejemplos/ideas-evolutivas/' }, icono('ojo'), T.verEjemplo),
          el('button', { type: 'button', clase: 'ap-boton', alclick: copiarEjemplo }, icono('copiar'), T.copiarEjemplo),
          el('button', { type: 'button', clase: 'ap-boton', title: T.ayudaAbrir, alclick: () => elegirArchivo() }, icono('carpeta'), T.abrirArchivo))),
      el('section', { clase: 'ap-mias' },
        el('h2', { texto: T.tuyas }),
        el('p', { clase: 'ap-nota', texto: T.soloAqui }),
        lista)),
    el('footer', { clase: 'ap-pie' },
      el('p', {}, '© 2026 ', el('a', { href: 'https://jjdeharo.github.io/', texto: 'Juan José de Haro' }),
        ' · ' + T.codigo + ': ', el('a', { href: 'https://www.gnu.org/licenses/agpl-3.0.html', texto: 'AGPL v3' }),
        ' (', el('a', { href: 'https://github.com/cronografia/cronografia.github.io', texto: 'GitHub' }), ')',
        ' · ' + T.contenidos + ': ', el('a', { href: 'https://creativecommons.org/licenses/by-sa/4.0/', texto: 'CC BY-SA 4.0' }),
        ' · ', el('a', { href: 'https://github.com/cronografia/cronografia.github.io/blob/main/CHANGELOG.md', texto: T.versionN(C.version) })),
      el('p', { texto: T.avisoIA }),
      el('p', {}, el('a', { href: 'https://vibe-coding-educativo.github.io/vibe-responsable/vcer/?r=recomendable&p=100&f=2026-12&v=1.0.0&t=Cronograf%C3%ADa&u=https%3A%2F%2Fcronografia.github.io%2F', texto: T.evaluacionVcer }))));
  await pintarLineas(lista);
}

/* El idioma de la aplicación: de serie, el del sistema; se recuerda en este navegador (ADR 13). */
function selectorIdioma() {
  const sel = el('select', { clase: 'ap-idioma', 'aria-label': T.idiomaInterfaz, title: T.idiomaInterfaz, alchange: (ev) => cambiarIdioma(ev.target.value) });
  for (const [c, n] of Object.entries(IDIOMAS)) sel.append(el('option', { value: c, texto: n, selected: c === IDIOMA, lang: c }));
  return sel;
}

function marca() {
  return el('span', { clase: 'ap-logo', html: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="15" width="26" height="2" rx="1" fill="currentColor" opacity=".35"/><rect x="5" y="8" width="11" height="5" rx="2" fill="#3b82f6"/><rect x="14" y="19" width="13" height="5" rx="2" fill="#e4572e"/><circle cx="7" cy="16" r="2.6" fill="#17a398"/><circle cx="23" cy="16" r="2.6" fill="#3b82f6"/></svg>' });
}

async function pintarLineas(lista) {
  const lineas = await almacen.listarLineas();
  lista.textContent = '';
  if (!lineas.length) {
    lista.append(el('p', { clase: 'ap-vacio', texto: T.ningunaTodavia }));
    return;
  }
  for (const l of lineas) {
    const d = l.datos;
    const titulo = d.titulo || T.sinTitulo;
    const tarjeta = el('article', { clase: 'ap-tarjeta' },
      el('div', { clase: 'ap-tarjeta-info' },
        el('h3', { texto: titulo }),
        el('p', { texto: T.hechos((d.hechos || []).length) + ' · ' + T.modificada(fechaRelativa(l.modificada)) }),
        el('div', { clase: 'ap-tarjeta-botones' },
          el('a', { clase: 'ap-boton ap-boton-pequeno', href: '#/ver/' + l.id, title: T.verLineaAyuda, 'aria-label': T.verPrevia + ' «' + titulo + '»' }, icono('ojo'), T.verPrevia),
          el('a', { clase: 'ap-boton ap-boton-pequeno', href: '#/editar/' + l.id, title: T.editarLineaAyuda, 'aria-label': T.verEditar + ' «' + titulo + '»' }, icono('lapiz'), T.verEditar))),
      el('div', { clase: 'ap-tarjeta-acciones' },
        botonIcono('copiar', T.duplicar + ' «' + (d.titulo || T.sinTitulo) + '»', () => duplicarLinea(l.id, lista)),
        botonIcono('papelera', T.borrar + ' «' + (d.titulo || T.sinTitulo) + '»', () => borrarLinea(l, lista))));
    lista.append(tarjeta);
  }
}

async function crearLinea() {
  const id = almacen.nuevoId();
  await almacen.guardarLinea(id, lineaNueva());
  location.hash = '#/editar/' + id;
}

async function duplicarLinea(id, lista) {
  const l = await almacen.leerLinea(id);
  const nuevo = almacen.nuevoId();
  const datos = clonar(l.datos);
  datos.titulo = T.copia(datos.titulo || T.sinTitulo);
  for (const m of await almacen.listarMedios(id)) await almacen.guardarMedio(nuevo, m.ruta, m.blob);
  await almacen.guardarLinea(nuevo, datos);
  await pintarLineas(lista);
}

async function borrarLinea(l, lista) {
  // Se guarda una copia en memoria para poder deshacer el borrado.
  const medios = await almacen.listarMedios(l.id);
  await almacen.borrarLinea(l.id);
  await pintarLineas(lista);
  avisar(T.borrada(l.datos.titulo || T.sinTitulo), {
    rotulo: T.deshacer,
    hacer: async () => {
      for (const m of medios) await almacen.guardarMedio(l.id, m.ruta, m.blob);
      await almacen.guardarLinea(l.id, l.datos);
      await pintarLineas(lista);
    }
  });
}

/* Abre un paquete (.zip) o la respuesta de una IA guardada en un archivo. */
function elegirArchivo() {
  const entrada = el('input', { type: 'file', accept: '.zip,.txt,.json,.js,.md,application/zip,text/plain' });
  entrada.addEventListener('change', async () => {
    const archivo = entrada.files[0];
    if (!archivo) return;
    avisar(T.abriendo);
    try {
      const bytes = new Uint8Array(await archivo.arrayBuffer());
      const esZip = bytes[0] === 0x50 && bytes[1] === 0x4b;
      if (esZip) {
        const p = await leerPaquete(bytes);
        const id = almacen.nuevoId();
        for (const [ruta, blob] of p.medios) await almacen.guardarMedio(id, ruta, blob);
        if (p.estiloCss && !/^\s*\/\*[\s\S]*?\*\/\s*(\/\*[\s\S]*?\*\/\s*)?$/.test(p.estiloCss)) p.datos.estiloCss = p.estiloCss;
        await almacen.guardarLinea(id, p.datos);
        if (avisoActual) avisoActual.remove();
        location.hash = '#/editar/' + id;
      } else {
        await crearDesdeIA(leerRespuestaIA(new TextDecoder().decode(bytes)));
      }
    } catch (e) {
      avisar(T.noEsPaquete + ((e && e.message) || e));
    }
  });
  entrada.click();
}

async function copiarEjemplo() {
  avisar(T.cargandoEjemplo);
  try {
    const base = 'ejemplos/ideas-evolutivas/';
    const datos = leerDatosJs(await (await fetch(base + 'datos.js')).text());
    const id = almacen.nuevoId();
    for (const h of datos.hechos) {
      const src = h.imagen && h.imagen.src;
      if (src && !/^https?:/i.test(src)) {
        const blob = await (await fetch(base + src)).blob();
        await almacen.guardarMedio(id, src, blob);
      }
    }
    datos.titulo = T.copia(datos.titulo);
    await almacen.guardarLinea(id, datos);
    if (avisoActual) avisoActual.remove();
    location.hash = '#/editar/' + id;
  } catch (e) {
    avisar(T.error + ((e && e.message) || e));
  }
}

/* ========================================================================
 * Hacer con IA (ADR 5)
 * ====================================================================== */
/*
 * Ventana con los dos pasos: copiar la frase para la IA y pegar su respuesta.
 * opciones: { frase, explicacion, boton, alLeer(resultado) }
 */
function abrirPanelIA(opciones = {}) {
  const frase = opciones.frase || T.frase;
  const dialogo = el('dialog', { clase: 'ap-dialogo', 'aria-labelledby': 'titulo-ia' });
  // Lo que escribe la persona va detrás de la frase, en el texto que se copia.
  const peticion = el('textarea', { rows: '2', clase: 'ap-peticion', placeholder: opciones.ejemplo || T.ejemploPeticion, 'aria-label': T.peticion });
  const textoFrase = el('code', { texto: frase + '…' });
  const completa = () => frase + peticion.value.trim();
  peticion.addEventListener('input', () => {
    textoFrase.textContent = peticion.value.trim() ? completa() : frase + '…';
    botonCopiar.lastChild.textContent = T.copiar;
  });
  const error = el('p', { clase: 'ap-error', role: 'alert', hidden: true });
  const area = el('textarea', { rows: '9', placeholder: T.pegaAqui, 'aria-label': T.pegaAqui });
  const botonCopiar = el('button', {
    type: 'button', clase: 'ap-boton ap-boton-pequeno',
    alclick: async () => { await copiarTexto(completa()); botonCopiar.lastChild.textContent = T.copiado; }
  }, icono('copiar'), el('span', { texto: T.copiar }));
  const crear = el('button', {
    type: 'button', clase: 'ap-boton ap-boton-principal',
    alclick: async () => {
      error.hidden = true;
      try {
        const resultado = leerRespuestaIA(area.value);
        dialogo.close();
        await opciones.alLeer(resultado);
      } catch (e) {
        error.textContent = T.noSeLee + ((e && e.message) || e);
        error.hidden = false;
      }
    }
  }, icono('ia'), opciones.boton || T.crearLinea);
  dialogo.append(
    el('div', { clase: 'ap-dialogo-cabeza' },
      el('h2', { id: 'titulo-ia', texto: opciones.titulo || T.hacerConIA }),
      botonIcono('cerrar', T.cerrar, () => dialogo.close())),
    el('ol', { clase: 'ap-pasos' },
      el('li', {}, el('p', { texto: T.paso0 }), peticion),
      el('li', {},
        el('p', { texto: opciones.explicacion || T.paso1 }),
        el('div', { clase: 'ap-frase' }, textoFrase, botonCopiar),
        el('p', { clase: 'ap-nota' }, T.sinWeb + ' ',
          el('button', {
            type: 'button', clase: 'ap-enlace',
            alclick: async () => { await copiarTexto(await instruccionesCompletas((opciones.fraseSinWeb || T.fraseSinWeb) + peticion.value.trim())); avisar(T.instruccionesCopiadas); }
          }, T.copiarInstrucciones))),
      el('li', {}, el('p', { texto: T.paso2 }), area, error, el('div', { clase: 'ap-fila' }, crear))));
  dialogo.addEventListener('close', () => dialogo.remove());
  document.body.append(dialogo);
  dialogo.showModal();
  peticion.focus();
}

async function copiarTexto(texto) {
  try {
    await navigator.clipboard.writeText(texto);
  } catch (e) {
    // Sin permiso para el portapapeles: se copia con una selección.
    const a = el('textarea', { style: 'position:fixed;opacity:0' });
    a.value = texto;
    document.body.append(a);
    a.select();
    document.execCommand('copy');
    a.remove();
  }
}

/* Las instrucciones de /ia como texto, para las IA que no pueden abrir páginas. */
async function instruccionesCompletas(peticion) {
  const html = await (await fetch(T.rutaIA)).text();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const partes = [];
  for (const nodo of doc.querySelectorAll('#instrucciones > *')) {
    const t = nodo.tagName;
    if (t === 'H1' || t === 'H2') partes.push('\n## ' + nodo.textContent.trim());
    else if (t === 'PRE') partes.push(nodo.textContent.trim());
    else if (t === 'UL' || t === 'OL') nodo.querySelectorAll('li').forEach((li) => partes.push('- ' + li.textContent.replace(/\s+/g, ' ').trim()));
    else if (t === 'TABLE') nodo.querySelectorAll('tr').forEach((tr) => partes.push([...tr.children].map((c) => c.textContent.trim()).join(' | ')));
    else partes.push(nodo.textContent.replace(/\s+/g, ' ').trim());
  }
  return partes.join('\n').trim() + '\n\n' + peticion;
}

/* Crea una línea nueva con lo que ha dado la IA y abre el editor, que buscará las imágenes. */
async function crearDesdeIA(resultado) {
  const id = almacen.nuevoId();
  // Los vídeos que no existen (la IA los ha inventado) se quitan, con un aviso (ADR 16).
  resultado.avisos = (resultado.avisos || []).concat(await comprobarVideos(resultado.datos.hechos));
  // Las imágenes de una copia hecha desde una página de esta misma web (el
  // ejemplo) se guardan dentro de la línea, como las de un paquete.
  for (const h of resultado.datos.hechos || []) {
    const src = h.imagen && h.imagen.src;
    if (!src || !src.startsWith(location.origin + '/')) continue;
    try {
      const r = await fetch(src);
      if (!r.ok) continue;
      const ruta = 'media/' + src.split('/').pop();
      await almacen.guardarMedio(id, ruta, await r.blob());
      h.imagen.src = ruta;
    } catch (e) { /* se queda con su dirección */ }
  }
  await almacen.guardarLinea(id, resultado.datos);
  guardarPendientes(id, resultado.buscar);
  sessionStorage.setItem('cronografia-avisos-' + id, JSON.stringify([T.importados(resultado.datos.hechos.length)].concat(resultado.avisos)));
  location.hash = '#/editar/' + id;
}

function guardarPendientes(id, buscar) {
  const previos = JSON.parse(localStorage.getItem('cronografia-imagenes-' + id) || '{}');
  const todos = Object.assign(previos, buscar || {});
  if (Object.keys(todos).length) localStorage.setItem('cronografia-imagenes-' + id, JSON.stringify(todos));
}

/* ========================================================================
 * Guardar o compartir: el menú del editor y de la vista (ADR 11 y 18).
 * datos() y visor() dan la línea y el visor de quien lo usa; antesDeImprimir,
 * lo que haya que poner al día antes de imprimir.
 * ====================================================================== */
class Compartir {
  constructor(id, datos, visor, antesDeImprimir) {
    this.id = id;
    this.datos = datos;
    this.visor = visor;
    this.antesDeImprimir = antesDeImprimir || (() => {});
    this.menu = null;
  }

  alternar(boton) {
    if (this.menu) { this.cerrar(); return; }
    const datos = this.datos();
    const opcion = (icon, rotulo, ayuda, accion, aviso) => el('button', {
      type: 'button', role: 'menuitem', clase: 'ap-menu-opcion',
      alclick: () => { this.cerrar(); accion(); }
    }, icono(icon), el('span', {}, el('strong', { texto: rotulo }), el('small', { texto: ayuda }),
      aviso ? el('small', { clase: 'ap-menu-aviso', texto: aviso }) : null));
    // Cuántas fotos subidas desde el equipo se quedarían fuera del enlace (ADR 11).
    const fuera = datos.hechos.filter((h) => h.imagen && h.imagen.src && !/^https?:/i.test(h.imagen.src) &&
      !/^https:\/\/commons\.wikimedia\.org\/wiki\/(File|Archivo):/i.test(h.imagen.fuente || '')).length;
    const menu = el('div', { clase: 'ap-menu', role: 'menu' },
      opcion('descargar', T.paquete, T.paqueteAyuda, () => this.descargarPaquete()),
      opcion('enlace', T.enlaceVer, T.enlaceVerAyuda, () => this.copiarEnlace(), fuera ? T.fotosFuera(fuera) : null),
      navigator.share ? opcion('enviar', T.enviar, T.enviarAyuda, () => this.enviarEnlace()) : null,
      opcion('codigo', T.incrustar, T.incrustarAyuda, () => this.copiarIncrustar()),
      opcion('imagen', T.imagenPNG, T.imagenPNGAyuda, () => this.visor().guardarImagen()),
      opcion('imprimir', T.imprimir, T.imprimirAyuda, () => { this.antesDeImprimir(); this.visor().imprimir(); }));
    boton.after(menu);
    boton.setAttribute('aria-expanded', 'true');
    this.boton = boton;
    this.menu = menu;
    menu.querySelector('button').focus();
    this.alCerrar = (ev) => {
      if (ev.type === 'keydown' && ev.key !== 'Escape') return;
      if (ev.type === 'click' && menu.contains(ev.target)) return;
      if (ev.type === 'keydown') ev.stopPropagation();
      this.cerrar();
    };
    // Escape vale desde el primer momento; el clic fuera, después del que lo ha abierto.
    document.addEventListener('keydown', this.alCerrar, true);
    setTimeout(() => { if (this.menu === menu) document.addEventListener('click', this.alCerrar); }, 0);
  }

  cerrar() {
    if (!this.menu) return;
    this.menu.remove();
    this.menu = null;
    this.boton.setAttribute('aria-expanded', 'false');
    document.removeEventListener('click', this.alCerrar);
    document.removeEventListener('keydown', this.alCerrar, true);
  }

  async copiarEnlace() {
    const r = await crearEnlace(this.datos());
    await copiarTexto(r.enlace);
    avisar(T.enlaceCopiado + (r.sinImagen ? T.sinImagenesEnlace(r.sinImagen) : '') + (r.enlace.length > 60000 ? T.enlaceLargo : ''),
      { rotulo: T.abrirEnlace, hacer: () => window.open(r.enlace, '_blank', 'noopener') });
  }

  async enviarEnlace() {
    const r = await crearEnlace(this.datos());
    try { await navigator.share({ title: this.datos().titulo, url: r.enlace }); } catch (e) { /* cancelado */ }
  }

  async copiarIncrustar() {
    const r = await crearEnlace(this.datos());
    await copiarTexto(codigoIncrustar(r.enlace, this.datos().titulo));
    avisar(T.codigoCopiado + (r.sinImagen ? T.sinImagenesEnlace(r.sinImagen) : ''));
  }

  async descargarPaquete() {
    avisar(T.preparandoPaquete);
    try {
      const datos = this.datos();
      const blobs = new Map();
      for (const m of await almacen.listarMedios(this.id)) blobs.set(m.ruta, m.blob);
      const { bytes, nombre, fuera } = await crearPaquete(datos, blobs, datos.estiloCss || null);
      descargarArchivo(bytes, nombre);
      avisar(T.paqueteListo(nombre, tamanoLegible(bytes.length)) + ' ' + T.comoVerla + (fuera ? ' ' + T.imagenesFuera(fuera) : ''), null, true);
    } catch (e) {
      avisar(T.error + ((e && e.message) || e));
    }
  }
}

/* ========================================================================
 * Ver: la línea entera con el visor, sin el editor. «Editar» lleva al editor
 * en el mismo sitio (vista, zona y hecho abierto).
 * ====================================================================== */
let vista = null;

async function abrirVista(id) {
  const registro = await almacen.leerLinea(id);
  if (!registro) {
    raiz.textContent = '';
    raiz.append(el('p', { clase: 'ap-vacio', texto: T.noExiste }), el('a', { href: '#/', clase: 'ap-boton', texto: T.volver }));
    return;
  }
  const medios = new Map();
  for (const m of await almacen.listarMedios(id)) medios.set(m.ruta, URL.createObjectURL(m.blob));
  const clave = 'cronografia-editor-' + id;
  const guardado = JSON.parse(localStorage.getItem(clave) || '{}');
  let estado = guardado.previa || null;
  document.title = (registro.datos.titulo || T.sinTitulo) + ' · ' + T.app;
  raiz.className = 'ap-raiz ap-raiz-vista';
  raiz.textContent = '';
  const caja = el('div', { clase: 'ap-vista' });
  raiz.append(caja);
  const recordar = () => {
    const g = JSON.parse(localStorage.getItem(clave) || '{}');
    g.previa = estado;
    if (estado && estado.h) g.seleccion = estado.h;
    g.modoMovil = 'editar';
    localStorage.setItem(clave, JSON.stringify(g));
  };
  let visorVista = null;
  const compartir = new Compartir(id, () => registro.datos, () => visorVista);
  visorVista = C.montar(caja, registro.datos, {
    enDireccion: false,
    estado: estado || undefined,
    resolverMedia: (ruta) => medios.get(ruta),
    alCambiarEstado: (e) => { estado = e; },
    botones: [
      { icono: 'atras', titulo: T.volver, alPrincipio: true, alPulsar: () => { location.hash = '#/'; } },
      { icono: 'lapiz', texto: T.verEditar, titulo: T.editarLineaAyuda, alPulsar: () => { recordar(); location.hash = '#/editar/' + id; } },
      { icono: 'compartir', titulo: T.compartir, menu: true, alPulsar: (ev) => { ev.stopPropagation(); compartir.alternar(ev.currentTarget); } }
    ]
  });
  vista = { cerrar() { compartir.cerrar(); recordar(); for (const u of medios.values()) URL.revokeObjectURL(u); } };
}

/* ========================================================================
 * Editor
 * ====================================================================== */
let editor = null;

async function abrirEditor(id) {
  const registro = await almacen.leerLinea(id);
  if (!registro) {
    raiz.textContent = '';
    raiz.append(el('p', { clase: 'ap-vacio', texto: T.noExiste }), el('a', { href: '#/', clase: 'ap-boton', texto: T.volver }));
    return;
  }
  const medios = new Map();
  for (const m of await almacen.listarMedios(id)) medios.set(m.ruta, URL.createObjectURL(m.blob));
  editor = new Editor(id, registro.datos, medios);
}

class Editor {
  constructor(id, datos, medios) {
    this.id = id;
    this.datos = datos;
    this.medios = medios; // ruta → dirección temporal del navegador
    this.historial = [];
    this.futuro = [];
    this.ultimoCambio = { clave: null, momento: 0 };
    const guardado = JSON.parse(localStorage.getItem('cronografia-editor-' + id) || '{}');
    this.pestana = guardado.pestana || 'hechos';
    this.seleccion = guardado.seleccion || null;
    this.estadoPrevia = guardado.previa || null;
    this.modoMovil = guardado.modoMovil || 'editar';
    this.busqueda = '';
    this.compartir = new Compartir(id, () => this.datos, () => this.visor,
      () => { clearTimeout(this.temporizadorPrevia); this.visor.actualizar(this.datos); });
    this.construir();
  }

  async cerrar() {
    this.cerrarMenuCompartir();
    clearTimeout(this.temporizadorGuardar);
    if (this.pendienteGuardar) await this.guardarYa();
    document.removeEventListener('keydown', this.alTeclear);
    for (const u of this.medios.values()) URL.revokeObjectURL(u);
  }

  /* --- Estructura de la pantalla --- */
  construir() {
    document.title = (this.datos.titulo || T.sinTitulo) + ' · ' + T.app;
    raiz.className = 'ap-raiz ap-raiz-editor';
    raiz.textContent = '';
    this.estadoGuardado = el('span', { clase: 'ap-guardado', texto: T.guardado, 'aria-live': 'polite' });
    this.botonDeshacer = botonIcono('deshacer', T.deshacer + ' (Ctrl+Z)', () => this.deshacer());
    this.botonRehacer = botonIcono('rehacer', T.rehacer + ' (' + T.atajoRehacer + ')', () => this.rehacer());
    this.campoTitulo = el('input', {
      clase: 'ap-titulo', type: 'text', value: this.datos.titulo, 'aria-label': T.tituloLinea,
      alinput: (ev) => this.cambiar('titulo', (d) => { d.titulo = ev.target.value; }, { sinPintar: true })
    });
    this.botonesModo = el('div', { clase: 'ap-modo-movil', role: 'tablist' },
      el('button', { type: 'button', role: 'tab', 'data-modo': 'editar', alclick: () => this.cambiarModoMovil('editar') }, icono('lapiz'), T.verEditar),
      el('button', { type: 'button', role: 'tab', 'data-modo': 'ver', alclick: () => this.cambiarModoMovil('ver') }, icono('ojo'), T.verPrevia));
    const barra = el('header', { clase: 'ap-barra' },
      el('a', { clase: 'ap-boton-icono', href: '#/', title: T.volver, 'aria-label': T.volver }, icono('atras')),
      this.campoTitulo,
      this.estadoGuardado,
      el('div', { clase: 'ap-barra-acciones' }, this.botonDeshacer, this.botonRehacer,
        el('a', { clase: 'ap-boton ap-boton-pequeno ap-boton-ver', href: '#/ver/' + this.id, title: T.verLineaAyuda, alclick: () => this.recordar() }, icono('ojo'), el('span', { clase: 'ap-rotulo-ver', texto: T.verPrevia })),
        el('a', { clase: 'ap-boton-icono', href: T.rutaAyuda, target: '_blank', rel: 'noopener', title: T.ayuda, 'aria-label': T.ayuda }, icono('ayuda')),
        this.botonCompartir = el('button', {
          type: 'button', clase: 'ap-boton ap-boton-pequeno ap-boton-compartir', 'aria-haspopup': 'menu', 'aria-expanded': 'false', title: T.compartir, 'aria-label': T.compartir,
          alclick: (ev) => { ev.stopPropagation(); this.alternarMenuCompartir(); }
        }, icono('compartir'), el('span', { clase: 'ap-rotulo-compartir', texto: T.compartir }))),
      this.botonesModo);

    this.pestanas = el('nav', { clase: 'ap-pestanas', role: 'tablist' });
    for (const [clave, rotulo] of [['hechos', T.pestanaHechos], ['temas', T.pestanaTemas], ['estilo', T.pestanaEstilo], ['datos', T.pestanaDatos]]) {
      this.pestanas.append(el('button', { type: 'button', role: 'tab', 'data-pestana': clave, texto: rotulo, alclick: () => this.cambiarPestana(clave) }));
    }
    this.contenido = el('div', { clase: 'ap-panel-contenido' });
    this.lateral = el('main', { clase: 'ap-lateral' }, el('h1', { clase: 'ap-solo-lector', texto: this.datos.titulo || T.sinTitulo }), this.pestanas, this.contenido);
    this.contenedorPrevia = el('div', { clase: 'ap-visor' });
    this.previa = el('section', { clase: 'ap-previa', 'aria-label': T.previa }, this.contenedorPrevia);
    this.cuerpo = el('div', { clase: 'ap-cuerpo' }, this.lateral, this.previa);
    raiz.append(barra, this.cuerpo);

    this.visor = C.montar(this.contenedorPrevia, this.datos, {
      enDireccion: false,
      estado: this.estadoPrevia || undefined,
      resolverMedia: (ruta) => this.medios.get(ruta),
      alCambiarEstado: (e) => { this.estadoPrevia = e; this.recordar(); },
      alAbrirHecho: (id) => { if (id !== this.seleccion) this.seleccionar(id, { desdePrevia: true }); }
    });

    this.alTeclear = (ev) => {
      if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey && !ev.altKey && ev.key.toLowerCase() === 's') {
        ev.preventDefault();
        this.descargarPaquete();
        return;
      }
      const enCampo = ev.target.closest && ev.target.closest('input, textarea, select, [contenteditable]');
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z' && !enCampo) {
        ev.preventDefault();
        if (ev.shiftKey) this.rehacer(); else this.deshacer();
      } else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'y' && !enCampo) {
        ev.preventDefault(); this.rehacer();
      }
    };
    document.addEventListener('keydown', this.alTeclear);
    this.cambiarModoMovil(this.modoMovil, true);
    this.cambiarPestana(this.pestana);
    this.actualizarBotonesHistorial();

    const avisos = sessionStorage.getItem('cronografia-avisos-' + this.id);
    if (avisos) {
      sessionStorage.removeItem('cronografia-avisos-' + this.id);
      this.mostrarInforme(JSON.parse(avisos));
    }
    // Después de terminar de crear el editor (la búsqueda comprueba que sigue abierto).
    setTimeout(() => this.rellenarImagenes(), 0);
  }

  /* Resumen de lo importado, arriba del panel, hasta que se cierre. */
  mostrarInforme(lineas) {
    const caja = el('div', { clase: 'ap-informe', role: 'status' },
      el('ul', {}, lineas.map((l) => el('li', { texto: l }))),
      botonIcono('cerrar', T.cerrar, () => caja.remove()));
    this.lateral.insertBefore(caja, this.contenido);
  }

  /*
   * Pone las imágenes que sugirió la IA: busca cada término en Wikimedia
   * Commons, toma la primera imagen libre y la guarda dentro de la línea.
   * Lo pendiente se recuerda, así que si se recarga sigue donde iba.
   */
  async rellenarImagenes() {
    const clave = 'cronografia-imagenes-' + this.id;
    const pendientes = JSON.parse(localStorage.getItem(clave) || '{}');
    const ids = Object.keys(pendientes);
    if (!ids.length || this.buscandoImagenes) return;
    this.buscandoImagenes = true;
    let detenido = false, puestas = 0;
    const texto = el('span', { texto: T.buscandoImagenes(1, ids.length) });
    const barra = el('div', { clase: 'ap-progreso', role: 'status' }, texto,
      el('button', { type: 'button', clase: 'ap-enlace', alclick: () => { detenido = true; } }, T.detener));
    this.lateral.insertBefore(barra, this.contenido);
    for (let i = 0; i < ids.length && !detenido && editor === this; i++) {
      const id = ids[i];
      texto.textContent = T.buscandoImagenes(i + 1, ids.length);
      const h = this.buscarHecho(id);
      try {
        if (h && !(h.imagen && h.imagen.src)) {
          const [r] = await buscarImagenes(pendientes[id], 1);
          if (r) {
            await this.ponerImagenCommons(id, r, { sinHistorial: true });
            puestas++;
          }
        }
        delete pendientes[id];
        if (Object.keys(pendientes).length) localStorage.setItem(clave, JSON.stringify(pendientes));
        else localStorage.removeItem(clave);
      } catch (e) {
        texto.textContent = (e && e.message) || String(e);
        await new Promise((r) => setTimeout(r, 2500));
        break;
      }
      await new Promise((r) => setTimeout(r, 250));
    }
    barra.remove();
    this.buscandoImagenes = false;
    this.ultimaPreviaLote = 0;
    if (puestas && editor === this) { this.programarPrevia(0); this.pintar(); }
    if (puestas && editor === this) avisar(T.imagenesListas(puestas));
  }

  /* Descarga una imagen de Commons, la reduce y la pone en un hecho, con sus créditos. */
  async ponerImagenCommons(id, r, opciones = {}) {
    const blob = await descargar(r.imagen);
    const red = await reducirImagen(blob);
    const h = this.buscarHecho(id);
    const ruta = 'media/' + slug((h && h.titulo) || r.titulo) + '-' + almacen.nuevoId().slice(-4) + '.' + red.extension;
    await almacen.guardarMedio(this.id, ruta, red.blob);
    this.medios.set(ruta, URL.createObjectURL(red.blob));
    const imagen = {
      src: ruta,
      alt: r.titulo.replace(/\.[a-z]+$/i, '').replace(/_/g, ' '),
      autor: r.autor, licencia: r.licencia, fuente: r.pagina
    };
    const aplicar = (d) => { const x = d.hechos.find((y) => y.id === id); if (x) x.imagen = imagen; };
    if (opciones.sinHistorial) {
      aplicar(this.datos);
      this.programarGuardado();
      const ahora = Date.now();
      if (!this.ultimaPreviaLote || ahora - this.ultimaPreviaLote > 3000) {
        this.ultimaPreviaLote = ahora;
        this.programarPrevia(0);
      }
      if (this.seleccion === id) this.pintar();
    }
    else this.cambiar(null, aplicar);
  }

  /* Añade a esta línea lo que ha dado la IA: temas y eras nuevos, y los hechos. */
  async anadirDesdeIA(resultado) {
    const nuevos = resultado.datos;
    resultado.avisos = (resultado.avisos || []).concat(await comprobarVideos(nuevos.hechos));
    const porNombre = new Map(this.datos.carriles.map((c) => [sinTildes(c.nombre), c]));
    const cambioTema = {};
    const ids = new Set(this.datos.hechos.map((h) => h.id));
    const buscar = {};
    this.cambiar(null, (d) => {
      for (const c of nuevos.carriles) {
        const existente = porNombre.get(sinTildes(c.nombre));
        if (existente) { cambioTema[c.id] = existente.id; continue; }
        let idc = c.id;
        while (d.carriles.some((x) => x.id === idc)) idc += '-2';
        cambioTema[c.id] = idc;
        d.carriles.push({ id: idc, nombre: c.nombre, color: COLORES_TEMA.find((x) => !d.carriles.some((y) => y.color === x)) || c.color });
      }
      const eras = new Set((d.eras || []).map((e) => sinTildes(e.nombre)));
      for (const e of nuevos.eras) if (!eras.has(sinTildes(e.nombre))) { d.eras = d.eras || []; d.eras.push(e); }
      for (const h of nuevos.hechos) {
        let idh = h.id;
        while (ids.has(idh)) idh += '-2';
        ids.add(idh);
        if (resultado.buscar[h.id]) buscar[idh] = resultado.buscar[h.id];
        d.hechos.push(Object.assign({}, h, { id: idh, carril: cambioTema[h.carril] || h.carril }));
      }
    });
    this.mostrarInforme([T.importados(nuevos.hechos.length)].concat(resultado.avisos));
    guardarPendientes(this.id, buscar);
    this.rellenarImagenes();
  }

  /* --- Compartir: un solo botón con todas las formas (ADR 11), el mismo en la vista --- */
  alternarMenuCompartir() { this.compartir.alternar(this.botonCompartir); }
  cerrarMenuCompartir() { this.compartir.cerrar(); }
  descargarPaquete() { return this.compartir.descargarPaquete(); }

  recordar() {
    localStorage.setItem('cronografia-editor-' + this.id, JSON.stringify({
      pestana: this.pestana, seleccion: this.seleccion, previa: this.estadoPrevia, modoMovil: this.modoMovil
    }));
  }

  cambiarModoMovil(modo, inicial) {
    this.modoMovil = modo;
    raiz.dataset.modo = modo;
    this.botonesModo.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.modo === modo)));
    if (!inicial) this.recordar();
  }

  cambiarPestana(clave) {
    this.pestana = clave;
    this.pestanas.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.pestana === clave)));
    this.pintar();
    this.recordar();
  }

  /* --- Cambios, guardado e historial --- */
  /*
   * Todo cambio pasa por aquí. «clave» agrupa los cambios seguidos del mismo
   * campo (escribir una palabra) en un solo paso de deshacer.
   */
  cambiar(clave, fn, opciones = {}) {
    const ahora = Date.now();
    const agrupar = clave && clave === this.ultimoCambio.clave && ahora - this.ultimoCambio.momento < 1200;
    if (!agrupar) {
      this.historial.push(JSON.stringify(this.datos));
      if (this.historial.length > 200) this.historial.shift();
      this.futuro = [];
    }
    this.ultimoCambio = { clave, momento: ahora };
    fn(this.datos);
    this.trasCambio(opciones);
  }

  trasCambio(opciones = {}) {
    this.actualizarBotonesHistorial();
    this.programarGuardado();
    this.programarPrevia();
    if (!opciones.sinPintar) this.pintar();
    document.title = (this.datos.titulo || T.sinTitulo) + ' · ' + T.app;
  }

  deshacer() {
    if (!this.historial.length) return;
    this.futuro.push(JSON.stringify(this.datos));
    this.datos = JSON.parse(this.historial.pop());
    this.ultimoCambio = { clave: null, momento: 0 };
    this.campoTitulo.value = this.datos.titulo;
    this.trasCambio();
  }

  rehacer() {
    if (!this.futuro.length) return;
    this.historial.push(JSON.stringify(this.datos));
    this.datos = JSON.parse(this.futuro.pop());
    this.ultimoCambio = { clave: null, momento: 0 };
    this.campoTitulo.value = this.datos.titulo;
    this.trasCambio();
  }

  actualizarBotonesHistorial() {
    this.botonDeshacer.disabled = !this.historial.length;
    this.botonRehacer.disabled = !this.futuro.length;
  }

  programarGuardado() {
    // El rótulo queda fijo («Guardado en este navegador»): cambiarlo en cada
    // guardado hacía parpadear la barra. Solo cambia si guardar falla.
    this.pendienteGuardar = true;
    clearTimeout(this.temporizadorGuardar);
    this.temporizadorGuardar = setTimeout(() => this.guardarYa(), 500);
  }

  async guardarYa() {
    this.pendienteGuardar = false;
    try {
      await almacen.guardarLinea(this.id, this.datos);
      if (this.estadoGuardado.textContent !== T.guardado) this.estadoGuardado.textContent = T.guardado;
    } catch (e) {
      this.estadoGuardado.textContent = T.error + ((e && e.message) || e);
    }
  }

  programarPrevia(espera = 450) {
    clearTimeout(this.temporizadorPrevia);
    this.temporizadorPrevia = setTimeout(() => {
      this.visor.actualizar(this.datos);
      // La vista previa sigue al hecho que se está editando en cuanto tiene fecha.
      if (this.seleccion && this.visor.seleccion !== this.seleccion) this.visor.mostrar(this.seleccion);
    }, espera);
  }

  /* --- Selección de un hecho --- */
  seleccionar(id, opciones = {}) {
    this.seleccion = this.seleccion === id && !opciones.desdePrevia ? null : id;
    this.recordar();
    if (this.pestana !== 'hechos') { this.pestana = 'hechos'; this.cambiarPestana('hechos'); } else this.pintar();
    if (this.seleccion && !opciones.desdePrevia) {
      clearTimeout(this.temporizadorPrevia);
      this.visor.actualizar(this.datos);
      this.visor.mostrar(this.seleccion);
    }
    const fila = this.contenido.querySelector('.ap-hecho-abierto');
    if (fila) fila.scrollIntoView({ block: 'nearest' });
  }

  /* --- Pintar el panel de la izquierda --- */
  pintar() {
    const desplazamiento = this.contenido.scrollTop;
    const activo = document.activeElement && this.contenido.contains(document.activeElement) ? document.activeElement : null;
    const foco = activo ? activo.dataset.foco : null;
    // Dónde estaba el cursor, para dejarlo en el mismo sitio (si no, al escribir
    // en el buscador cada letra lo llevaba al principio y el texto salía al revés).
    let cursor = null;
    try { if (activo && typeof activo.selectionStart === 'number') cursor = [activo.selectionStart, activo.selectionEnd]; } catch (e) { /* campos sin cursor */ }
    this.contenido.textContent = '';
    if (this.pestana === 'hechos') this.pintarHechos();
    else if (this.pestana === 'temas') this.pintarTemas();
    else if (this.pestana === 'estilo') this.pintarEstilo();
    else this.pintarDatos();
    this.contenido.scrollTop = desplazamiento;
    if (foco) {
      const f = this.contenido.querySelector('[data-foco="' + foco + '"]');
      if (f) {
        f.focus({ preventScroll: true });
        if (cursor) { try { f.setSelectionRange(cursor[0], cursor[1]); } catch (e) { /* campos sin cursor */ } }
      }
    }
  }

  /* ---------- Hechos ---------- */
  pintarHechos() {
    const d = this.datos;
    const buscar = el('input', {
      type: 'search', clase: 'ap-buscar', placeholder: T.buscarHechos, 'aria-label': T.buscarHechos,
      value: this.busqueda, 'data-foco': 'buscar',
      alinput: (ev) => { this.busqueda = ev.target.value; this.pintar(); }
    });
    const temas = this.datos.carriles.map((c) => c.nombre).filter(Boolean).join(', ');
    this.contenido.append(el('div', { clase: 'ap-herramientas' },
      el('button', { type: 'button', clase: 'ap-boton ap-boton-principal', alclick: () => this.anadirHecho() }, icono('mas'), T.anadirHecho),
      el('button', {
        type: 'button', clase: 'ap-boton-icono ap-boton-ia', title: T.anadirConIA, 'aria-label': T.anadirConIA,
        alclick: () => abrirPanelIA({
          titulo: T.anadirConIA, frase: T.fraseAnadir(this.datos.titulo, temas), fraseSinWeb: T.fraseAnadirSinWeb(this.datos.titulo, temas),
          explicacion: T.paso1Anadir, ejemplo: T.ejemploAnadir,
          boton: T.anadirHechos, alLeer: (r) => this.anadirDesdeIA(r)
        })
      }, icono('ia')),
      buscar));

    if (!d.hechos.length) {
      this.contenido.append(el('p', { clase: 'ap-vacio', texto: T.sinHechos }));
      return;
    }
    const q = sinTildes(this.busqueda.trim());
    const ordenados = d.hechos.map((h, i) => ({ h, i, f: I.leerFecha(h.inicio) }))
      .filter(({ h }) => !q || sinTildes(h.titulo + ' ' + h.texto).includes(q))
      .sort((a, b) => (a.f ? a.f.inicio : Infinity) - (b.f ? b.f.inicio : Infinity) || a.i - b.i);
    if (!ordenados.length) {
      this.contenido.append(el('p', { clase: 'ap-vacio', texto: T.sinResultados }));
      return;
    }
    const lista = el('ol', { clase: 'ap-hechos' });
    for (const { h, f } of ordenados) {
      const carril = d.carriles.find((c) => c.id === h.carril) || d.carriles[0];
      const abierto = h.id === this.seleccion;
      const avisos = [];
      if (!f) avisos.push(T.faltaFecha);
      if (!(h.fuentes || []).some((x) => x.url)) avisos.push(T.sinFuente);
      const fila = el('li', { clase: 'ap-hecho' + (abierto ? ' ap-hecho-abierto' : '') });
      fila.style.setProperty('--ap-color', carril ? carril.color : '#888');
      fila.append(el('button', {
        type: 'button', clase: 'ap-hecho-cabeza', 'aria-expanded': String(abierto),
        alclick: () => this.seleccionar(h.id)
      },
        el('span', { clase: 'ap-hecho-fecha', texto: f ? this.fechaCorta(h, f) : T.faltaFecha }),
        el('span', { clase: 'ap-hecho-titulo', texto: h.titulo || T.faltaTitulo }),
        avisos.length ? el('span', { clase: 'ap-hecho-aviso', title: avisos.join(' · '), 'aria-label': avisos.join(' · ') }, icono('aviso')) : null));
      if (abierto) fila.append(this.formularioHecho(h));
      lista.append(fila);
    }
    this.contenido.append(lista);
  }

  /* Fecha y avisos de la fila de un hecho, sin volver a pintar el formulario. */
  refrescarCabeza(id) {
    const h = this.buscarHecho(id);
    const cab = this.contenido.querySelector('.ap-hecho-abierto .ap-hecho-cabeza');
    if (!h || !cab) return;
    const f = I.leerFecha(h.inicio);
    cab.querySelector('.ap-hecho-fecha').textContent = f ? this.fechaCorta(h, f) : T.faltaFecha;
    const avisos = [];
    if (!f) avisos.push(T.faltaFecha);
    if (!(h.fuentes || []).some((x) => x.url)) avisos.push(T.sinFuente);
    let icono_ = cab.querySelector('.ap-hecho-aviso');
    if (avisos.length && !icono_) { icono_ = el('span', { clase: 'ap-hecho-aviso' }, icono('aviso')); cab.append(icono_); }
    if (!avisos.length && icono_) icono_.remove();
    if (icono_ && avisos.length) { icono_.title = avisos.join(' · '); icono_.setAttribute('aria-label', avisos.join(' · ')); }
  }

  fechaCorta(h, f) {
    // El mismo texto que el visor («21 de julio de 1969, 2:56 – 5:11 (UTC)»).
    const ff = I.leerFecha(h.fin);
    return I.textoFechasHecho({ fechaInicio: f, fechaFin: ff && ff.fin > f.inicio ? ff : null, aprox: !!h.aprox }, I.textosPara(this.datos.idioma));
  }

  anadirHecho() {
    const id = 'hecho-' + almacen.nuevoId();
    this.busqueda = '';
    this.cambiar(null, (d) => {
      d.hechos.push({ id, titulo: '', inicio: '', carril: (d.carriles[0] || {}).id, importancia: 2, texto: '', fuentes: [] });
    }, { sinPintar: true });
    this.seleccion = id;
    this.recordar();
    this.pintar();
    const t = this.contenido.querySelector('[data-foco="titulo-' + id + '"]');
    if (t) { t.focus(); t.scrollIntoView({ block: 'center' }); }
  }

  buscarHecho(id) { return this.datos.hechos.find((h) => h.id === id); }

  formularioHecho(h) {
    const id = h.id;
    const editar = (clave, fn, opciones) => {
      this.cambiar(id + ':' + clave, (d) => {
        const x = d.hechos.find((y) => y.id === id); if (x) fn(x);
      }, Object.assign({ sinPintar: true }, opciones));
      this.refrescarCabeza(id);
    };
    const f = el('div', { clase: 'ap-formulario' });

    // Título
    f.append(campo(T.titulo, el('input', {
      type: 'text', value: h.titulo, 'data-foco': 'titulo-' + id,
      alinput: (ev) => {
        editar('titulo', (x) => { x.titulo = ev.target.value; });
        const cab = ev.target.closest('.ap-hecho').querySelector('.ap-hecho-titulo');
        cab.textContent = ev.target.value || T.faltaTitulo;
      }
    })));

    // Fecha, aproximada y periodo
    f.append(campo(T.fecha, campoFecha(h.inicio, 'inicio-' + id, (v) => editar('inicio', (x) => { x.inicio = v; })), T.ayudaFecha));
    const filaChecks = el('div', { clase: 'ap-fila' },
      casilla(T.aproximada, !!h.aprox, (v) => editar('aprox', (x) => { if (v) x.aprox = true; else delete x.aprox; })),
      casilla(T.esPeriodo, h.fin != null, (v) => editar('periodo', (x) => {
        if (v) x.fin = x.fin || x.inicio || ''; else delete x.fin;
      }, { sinPintar: false })));
    f.append(filaChecks);
    if (h.fin != null) {
      f.append(campo(T.fin, campoFecha(h.fin, 'fin-' + id, (v) => editar('fin', (x) => { x.fin = v; }))));
    }

    // Tema
    const selTema = el('select', {
      'data-foco': 'tema-' + id,
      alchange: (ev) => {
        if (ev.target.value === '__nuevo') {
          const nuevo = { id: 'tema-' + almacen.nuevoId(), nombre: T.temaN(this.datos.carriles.length + 1), color: COLORES_TEMA[this.datos.carriles.length % COLORES_TEMA.length] };
          this.cambiar(null, (d) => { d.carriles.push(nuevo); d.hechos.find((y) => y.id === id).carril = nuevo.id; });
          avisar(T.temaCreado, { rotulo: T.irAhi, hacer: () => this.cambiarPestana('temas') });
        } else {
          editar('tema', (x) => { x.carril = ev.target.value; }, { sinPintar: false });
        }
      }
    });
    for (const c of this.datos.carriles) selTema.append(el('option', { value: c.id, texto: c.nombre || '—', selected: c.id === h.carril }));
    selTema.append(el('option', { value: '__nuevo', texto: T.temaNuevo }));
    f.append(campo(T.tema, selTema));

    // Importancia
    const imp = el('div', { clase: 'ap-segmentos', role: 'radiogroup', 'aria-label': T.importancia });
    T.importancias.forEach((nombre, i) => {
      imp.append(el('button', {
        type: 'button', role: 'radio', 'aria-checked': String((h.importancia || 2) === i + 1), texto: nombre,
        alclick: () => editar('importancia', (x) => { x.importancia = i + 1; }, { sinPintar: false })
      }));
    });
    f.append(campo(T.importancia, imp, T.ayudaImportancia));

    // Texto con botones de formato
    const area = el('textarea', {
      rows: '6', 'data-foco': 'texto-' + id, 'aria-label': T.texto,
      alinput: (ev) => editar('texto', (x) => { x.texto = ev.target.value; })
    });
    area.value = h.texto || '';
    const envolver = (antes, despues, marcador) => {
      const a = area.selectionStart, b = area.selectionEnd;
      const sel = area.value.slice(a, b) || marcador;
      area.setRangeText(antes + sel + despues, a, b, 'end');
      if (!area.value.slice(a, b + antes.length + despues.length)) return;
      area.dispatchEvent(new Event('input'));
      area.focus();
    };
    f.append(campo(T.texto, el('div', { clase: 'ap-texto' },
      el('div', { clase: 'ap-texto-barra' },
        el('button', { type: 'button', title: T.negrita, 'aria-label': T.negrita, html: '<b>N</b>', alclick: () => envolver('**', '**', 'texto') }),
        el('button', { type: 'button', title: T.cursiva, 'aria-label': T.cursiva, html: '<i>C</i>', alclick: () => envolver('*', '*', 'texto') }),
        el('button', { type: 'button', title: T.enlace, 'aria-label': T.enlace, alclick: () => envolver('[', '](https://)', 'texto') }, icono('enlace'))),
      area)));

    // Imagen
    f.append(this.campoImagen(h, editar));

    // Vídeo
    f.append(campo(T.video, el('input', {
      type: 'url', value: h.video || '', placeholder: 'https://…', 'data-foco': 'video-' + id,
      alinput: (ev) => editar('video', (x) => { delete x.videoTitulo; if (ev.target.value) x.video = ev.target.value; else delete x.video; })
    })));

    // Fuentes
    const fuentes = el('div', { clase: 'ap-fuentes' });
    (h.fuentes || []).forEach((fu, i) => {
      fuentes.append(el('div', { clase: 'ap-fuente' },
        el('input', { type: 'text', value: fu.titulo || '', placeholder: T.tituloFuente, 'aria-label': T.tituloFuente, 'data-foco': 'ft-' + id + '-' + i, alinput: (ev) => editar('ft' + i, (x) => { x.fuentes[i].titulo = ev.target.value; }) }),
        el('input', { type: 'url', value: fu.url || '', placeholder: T.direccion, 'aria-label': T.direccion, 'data-foco': 'fu-' + id + '-' + i, alinput: (ev) => editar('fu' + i, (x) => { x.fuentes[i].url = ev.target.value; }) }),
        botonIcono('cerrar', T.quitar, () => editar(null, (x) => { x.fuentes.splice(i, 1); }, { sinPintar: false }))));
    });
    fuentes.append(el('button', {
      type: 'button', clase: 'ap-boton ap-boton-pequeno',
      alclick: () => {
        editar(null, (x) => { x.fuentes = x.fuentes || []; x.fuentes.push({ titulo: '', url: '' }); }, { sinPintar: false });
        const n = this.buscarHecho(id).fuentes.length - 1;
        const c = this.contenido.querySelector('[data-foco="ft-' + id + '-' + n + '"]');
        if (c) c.focus();
      }
    }, icono('mas'), T.anadirFuente));
    f.append(campo(T.fuentes, fuentes));

    // Duplicar y eliminar
    f.append(el('div', { clase: 'ap-fila ap-fila-final' },
      el('button', { type: 'button', clase: 'ap-boton ap-boton-pequeno', alclick: () => this.duplicarHecho(id) }, icono('copiar'), T.duplicarHecho),
      el('button', { type: 'button', clase: 'ap-boton ap-boton-pequeno ap-peligro', alclick: () => this.eliminarHecho(id) }, icono('papelera'), T.eliminarHecho)));
    return f;
  }

  campoImagen(h, editar) {
    const id = h.id;
    const caja = el('div', { clase: 'ap-imagen' });
    const entrada = el('input', {
      type: 'file', accept: 'image/*', hidden: true,
      alchange: async (ev) => {
        const archivo = ev.target.files[0];
        if (!archivo) return;
        try {
          const r = await reducirImagen(archivo);
          const ruta = 'media/' + slug(h.titulo || archivo.name) + '-' + almacen.nuevoId().slice(-4) + '.' + r.extension;
          await almacen.guardarMedio(this.id, ruta, r.blob);
          this.medios.set(ruta, URL.createObjectURL(r.blob));
          editar(null, (x) => { x.imagen = Object.assign({}, x.imagen || {}, { src: ruta }); }, { sinPintar: false });
          avisar(T.reducida(r.ancho, r.alto, tamanoLegible(r.blob.size)));
        } catch (e) {
          avisar(T.noSeLeeImagen);
        }
      }
    });
    caja.append(entrada);
    const img = h.imagen;
    if (img && img.src) {
      const src = /^https?:/i.test(img.src) ? img.src : this.medios.get(img.src);
      caja.append(el('div', { clase: 'ap-imagen-muestra' },
        src ? el('img', { src, alt: img.alt || '' }) : null,
        el('div', { clase: 'ap-fila' },
          el('button', { type: 'button', clase: 'ap-boton ap-boton-pequeno', alclick: () => entrada.click() }, icono('imagen'), T.cambiarImagen),
          el('button', {
            type: 'button', clase: 'ap-boton ap-boton-pequeno',
            alclick: () => editar(null, (x) => { delete x.imagen; }, { sinPintar: false })
          }, icono('cerrar'), T.quitarImagen))));
      if (/^https?:/i.test(img.src)) {
        caja.append(campo(T.direccionImagen, el('input', {
          type: 'url', value: img.src, 'data-foco': 'isrc-' + id,
          alinput: (ev) => editar('isrc', (x) => { x.imagen.src = ev.target.value; })
        })));
      }
      for (const [clave, rotulo] of [['alt', T.descripcionImagen], ['autor', T.autoria], ['licencia', T.licencia], ['fuente', T.paginaOrigen]]) {
        caja.append(campo(rotulo, el('input', {
          type: clave === 'fuente' ? 'url' : 'text', value: img[clave] || '', 'data-foco': 'i' + clave + '-' + id,
          alinput: (ev) => editar('i' + clave, (x) => { x.imagen[clave] = ev.target.value; })
        })));
      }
    } else {
      caja.append(el('div', { clase: 'ap-fila' },
        el('button', { type: 'button', clase: 'ap-boton ap-boton-pequeno', alclick: () => entrada.click() }, icono('imagen'), T.subirImagen),
        el('button', {
          type: 'button', clase: 'ap-boton ap-boton-pequeno',
          alclick: () => { this.commons = { id, termino: h.titulo || '', resultados: null }; this.pintar(); this.lanzarBusquedaCommons(); }
        }, icono('buscar'), T.buscarCommons),
        el('button', {
          type: 'button', clase: 'ap-boton ap-boton-pequeno',
          alclick: () => editar(null, (x) => { x.imagen = { src: 'https://' }; }, { sinPintar: false })
        }, icono('enlace'), T.usarDireccion)));
    }
    if (this.commons && this.commons.id === id) caja.append(this.panelCommons(id));
    else if (img && img.src) {
      caja.append(el('button', {
        type: 'button', clase: 'ap-boton ap-boton-pequeno ap-margen',
        alclick: () => { this.commons = { id, termino: h.titulo || '', resultados: null }; this.pintar(); this.lanzarBusquedaCommons(); }
      }, icono('buscar'), T.buscarCommons));
    }
    return campo(T.imagen, caja);
  }

  panelCommons(id) {
    const c = this.commons;
    const entrada = el('input', {
      type: 'search', value: c.termino, 'aria-label': T.buscarEnCommons, placeholder: T.buscarEnCommons, 'data-foco': 'commons-' + id,
      alinput: (ev) => { c.termino = ev.target.value; },
      alkeydown: (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); this.lanzarBusquedaCommons(); } }
    });
    const panel = el('div', { clase: 'ap-commons' },
      el('div', { clase: 'ap-fila-edicion' }, entrada,
        el('button', { type: 'button', clase: 'ap-boton ap-boton-pequeno', alclick: () => this.lanzarBusquedaCommons() }, T.buscarBoton),
        botonIcono('cerrar', T.cerrar, () => { this.commons = null; this.pintar(); })));
    if (c.cargando) panel.append(el('p', { clase: 'ap-nota', texto: c.cargando }));
    else if (c.error) panel.append(el('p', { clase: 'ap-error', texto: c.error }));
    else if (c.resultados && !c.resultados.length) panel.append(el('p', { clase: 'ap-nota', texto: T.sinImagenesCommons }));
    else if (c.resultados) {
      const rejilla = el('div', { clase: 'ap-rejilla-commons' });
      for (const r of c.resultados) {
        rejilla.append(el('button', {
          type: 'button', clase: 'ap-commons-resultado', title: T.usarEsta(r.titulo) + ' · ' + r.licencia, 'aria-label': T.usarEsta(r.titulo),
          alclick: async () => {
            c.cargando = T.descargandoImagen; this.pintar();
            try {
              await this.ponerImagenCommons(id, r);
              this.commons = null;
            } catch (e) { c.cargando = null; c.error = (e && e.message) || String(e); }
            this.pintar();
          }
        }, el('img', { src: r.miniatura, alt: '', loading: 'lazy' }), el('span', { texto: r.licencia })));
      }
      panel.append(rejilla);
    }
    return panel;
  }

  async lanzarBusquedaCommons() {
    const c = this.commons;
    if (!c || !c.termino.trim()) return;
    c.cargando = T.buscandoCommons; c.error = null; this.pintar();
    try {
      c.resultados = await buscarImagenes(c.termino, 9);
    } catch (e) {
      c.error = (e && e.message) || String(e);
    }
    c.cargando = null;
    if (this.commons === c) this.pintar();
  }

  duplicarHecho(id) {
    const nuevo = 'hecho-' + almacen.nuevoId();
    this.cambiar(null, (d) => {
      const i = d.hechos.findIndex((x) => x.id === id);
      const copia = clonar(d.hechos[i]);
      copia.id = nuevo;
      copia.titulo = T.copia(copia.titulo || '');
      d.hechos.splice(i + 1, 0, copia);
    }, { sinPintar: true });
    this.seleccion = nuevo;
    this.recordar();
    this.pintar();
  }

  eliminarHecho(id) {
    this.cambiar(null, (d) => { d.hechos = d.hechos.filter((x) => x.id !== id); }, { sinPintar: true });
    if (this.seleccion === id) this.seleccion = null;
    this.recordar();
    this.pintar();
    avisar(T.hechoEliminado, { rotulo: T.deshacer, hacer: () => this.deshacer() });
  }

  /* ---------- Temas y eras ---------- */
  pintarTemas() {
    const d = this.datos;
    const temas = el('section', { clase: 'ap-seccion' }, el('h2', { texto: T.temas }), el('p', { clase: 'ap-nota', texto: T.ayudaTemas }));
    d.carriles.forEach((c, i) => {
      const usados = d.hechos.filter((h) => h.carril === c.id).length;
      temas.append(el('div', { clase: 'ap-fila-edicion' },
        selectorColor(c.color, T.colorTema, (v) => this.cambiar('color-' + c.id, (dd) => { dd.carriles[i].color = v; })),
        el('input', {
          type: 'text', value: c.nombre, 'aria-label': T.nombreTema, 'data-foco': 'tema-' + c.id,
          alinput: (ev) => this.cambiar('nombre-' + c.id, (dd) => { dd.carriles[i].nombre = ev.target.value; }, { sinPintar: true })
        }),
        el('span', { clase: 'ap-contador', texto: T.hechos(usados) }),
        botonIcono('arriba', T.subir, () => this.moverTema(i, -1)),
        botonIcono('abajo', T.bajar, () => this.moverTema(i, 1)),
        d.carriles.length > 1 ? botonIcono('papelera', T.quitarTema, () => this.quitarTema(i)) : null));
    });
    temas.append(el('button', {
      type: 'button', clase: 'ap-boton ap-boton-pequeno',
      alclick: () => this.cambiar(null, (dd) => dd.carriles.push({ id: 'tema-' + almacen.nuevoId(), nombre: T.temaN(dd.carriles.length + 1), color: COLORES_TEMA[dd.carriles.length % COLORES_TEMA.length] }))
    }, icono('mas'), T.anadirTema));

    const eras = el('section', { clase: 'ap-seccion' }, el('h2', { texto: T.eras }), el('p', { clase: 'ap-nota', texto: T.ayudaEras }));
    (d.eras || []).forEach((e, i) => {
      eras.append(el('div', { clase: 'ap-era' },
        el('div', { clase: 'ap-fila-edicion' },
          selectorColor(e.color || COLORES_ERA[i % COLORES_ERA.length], T.colorTema, (v) => this.cambiar('ecolor-' + i, (dd) => { dd.eras[i].color = v; })),
          el('input', {
            type: 'text', value: e.nombre, 'aria-label': T.nombreEra, 'data-foco': 'era-' + i,
            alinput: (ev) => this.cambiar('enombre-' + i, (dd) => { dd.eras[i].nombre = ev.target.value; }, { sinPintar: true })
          }),
          botonIcono('papelera', T.quitarEra, () => this.cambiar(null, (dd) => { dd.eras.splice(i, 1); }))),
        campo(T.desde, campoFecha(e.inicio, 'einicio-' + i, (v) => this.cambiar('einicio-' + i, (dd) => { dd.eras[i].inicio = v; }, { sinPintar: true }))),
        e.fin != null
          ? campo(T.fin, campoFecha(e.fin, 'efin-' + i, (v) => this.cambiar('efin-' + i, (dd) => { dd.eras[i].fin = v; }, { sinPintar: true })))
          : null,
        casilla(T.hastaHoy, e.fin == null, (v) => this.cambiar(null, (dd) => { if (v) delete dd.eras[i].fin; else dd.eras[i].fin = dd.eras[i].inicio || ''; }))));
    });
    eras.append(el('button', {
      type: 'button', clase: 'ap-boton ap-boton-pequeno',
      alclick: () => this.cambiar(null, (dd) => {
        dd.eras = dd.eras || [];
        dd.eras.push({ id: 'era-' + almacen.nuevoId(), nombre: T.eraN(dd.eras.length + 1), inicio: '', fin: '', color: COLORES_ERA[dd.eras.length % COLORES_ERA.length] });
      })
    }, icono('mas'), T.anadirEra));
    this.contenido.append(temas, eras);
  }

  moverTema(i, paso) {
    const j = i + paso;
    if (j < 0 || j >= this.datos.carriles.length) return;
    this.cambiar(null, (d) => { const [c] = d.carriles.splice(i, 1); d.carriles.splice(j, 0, c); });
  }

  quitarTema(i) {
    const quitado = this.datos.carriles[i];
    const destino = this.datos.carriles[i === 0 ? 1 : 0];
    this.cambiar(null, (d) => {
      d.hechos.forEach((h) => { if (h.carril === quitado.id) h.carril = destino.id; });
      d.carriles.splice(i, 1);
    });
    avisar(T.temaQuitado(destino.nombre), { rotulo: T.deshacer, hacer: () => this.deshacer() });
  }

  /* ---------- Estilo ---------- */
  pintarEstilo() {
    const d = this.datos;
    const estilo = d.estilo || {};
    const base = estilo.base || 'claro';
    const editarEstilo = (clave, fn, opciones) => this.cambiar('estilo-' + clave, (dd) => {
      dd.estilo = dd.estilo || {};
      fn(dd.estilo);
      if (dd.estilo.colores && !Object.keys(dd.estilo.colores).length) delete dd.estilo.colores;
    }, opciones);

    const muestras = el('div', { clase: 'ap-estilos' });
    for (const [clave, nombre] of Object.entries(T.estilos)) {
      muestras.append(el('button', {
        type: 'button', clase: 'ap-estilo', 'data-estilo': clave, 'aria-pressed': String(base === clave),
        alclick: () => editarEstilo('base', (e) => { e.base = clave; })
      },
        el('span', { clase: 'ap-estilo-muestra' },
          el('span', { clase: 'ap-estilo-franja' }),
          el('span', { clase: 'ap-estilo-tarjeta' }, el('span'), el('span'))),
        el('span', { clase: 'ap-estilo-nombre', texto: nombre })));
    }
    const seccionBase = el('section', { clase: 'ap-seccion' }, el('h2', { texto: T.estiloDeSerie }), muestras);
    if (base === 'claro') seccionBase.append(el('p', { clase: 'ap-nota', texto: T.ayudaClaro }));

    // Colores de serie del estilo elegido, leídos del propio visor.
    const calculado = getComputedStyle(this.contenedorPrevia);
    const deSerie = (variable) => {
      const prueba = document.createElement('div');
      prueba.className = 'cg-raiz';
      if (base !== 'claro') prueba.dataset.estilo = base;
      prueba.style.display = 'none';
      document.body.append(prueba);
      const v = getComputedStyle(prueba).getPropertyValue(variable).trim();
      prueba.remove();
      return aHex(v) || aHex(calculado.getPropertyValue(variable).trim()) || '#888888';
    };
    const retoques = el('section', { clase: 'ap-seccion' }, el('h2', { texto: T.retoques }));
    const colores = estilo.colores || {};
    for (const [clave, rotulo] of Object.entries(T.colores)) {
      const variable = { fondo: '--cg-fondo', superficie: '--cg-superficie', texto: '--cg-texto', acento: '--cg-acento' }[clave];
      const serie = deSerie(variable);
      retoques.append(el('div', { clase: 'ap-fila-edicion' },
        selectorColor(colores[clave] || serie, rotulo, (v) => editarEstilo('c' + clave, (e) => { e.colores = e.colores || {}; e.colores[clave] = v; }, { sinPintar: true })),
        el('span', { clase: 'ap-etiqueta', texto: rotulo }),
        colores[clave]
          ? el('button', { type: 'button', clase: 'ap-boton ap-boton-pequeno', title: T.volverDeSerie(serie), alclick: () => editarEstilo(null, (e) => { delete e.colores[clave]; }) }, T.deSerie)
          : el('span', { clase: 'ap-nota', texto: T.deSerie })));
    }

    const tipos = el('div', { clase: 'ap-segmentos ap-segmentos-anchos', role: 'radiogroup', 'aria-label': T.tipografia });
    for (const [clave, nombre] of Object.entries(T.fuentesTipo)) {
      tipos.append(el('button', {
        type: 'button', role: 'radio', 'aria-checked': String((estilo.fuente || null) === clave), 'data-fuente': clave,
        alclick: () => editarEstilo('fuente', (e) => { if (e.fuente === clave) delete e.fuente; else e.fuente = clave; })
      }, el('span', { clase: 'ap-aa', texto: 'Aa' }), nombre));
    }
    const esquinas = el('div', { clase: 'ap-segmentos ap-segmentos-anchos', role: 'radiogroup', 'aria-label': T.esquinas });
    for (const [clave, nombre] of Object.entries(T.esquinasTipo)) {
      esquinas.append(el('button', {
        type: 'button', role: 'radio', 'aria-checked': String((estilo.esquinas || null) === clave), 'data-esquinas': clave,
        alclick: () => editarEstilo('esquinas', (e) => { if (e.esquinas === clave) delete e.esquinas; else e.esquinas = clave; })
      }, el('span', { clase: 'ap-esquina' }), nombre));
    }
    // Transición de la presentación (ADR 8): de serie, deslizar.
    const transiciones = el('div', { clase: 'ap-segmentos', role: 'radiogroup', 'aria-label': T.transicion });
    for (const [clave, nombre] of Object.entries(T.transiciones)) {
      transiciones.append(el('button', {
        type: 'button', role: 'radio', 'aria-checked': String((estilo.transicion || 'deslizar') === clave), texto: nombre,
        alclick: () => editarEstilo('transicion', (e) => { if (clave === 'deslizar') delete e.transicion; else e.transicion = clave; })
      }));
    }
    retoques.append(campo(T.tipografia, tipos), campo(T.esquinas, esquinas), campo(T.transicion, transiciones, T.ayudaTransicion));
    if (estilo.colores || estilo.fuente || estilo.esquinas) {
      retoques.append(el('button', {
        type: 'button', clase: 'ap-boton ap-boton-pequeno',
        alclick: () => editarEstilo(null, (e) => { delete e.colores; delete e.fuente; delete e.esquinas; })
      }, T.quitarRetoques));
    }
    this.contenido.append(seccionBase, retoques);
    if (d.estiloCss) {
      this.contenido.append(el('section', { clase: 'ap-seccion' },
        el('p', { clase: 'ap-nota', texto: T.estiloPropio }),
        el('button', { type: 'button', clase: 'ap-boton ap-boton-pequeno', alclick: () => this.cambiar(null, (dd) => { delete dd.estiloCss; }) }, T.quitarEstiloPropio)));
    }
  }

  /* ---------- Datos generales ---------- */
  pintarDatos() {
    const d = this.datos;
    const s = el('section', { clase: 'ap-seccion' });
    s.append(campo(T.tituloLinea, el('input', {
      type: 'text', value: d.titulo, 'data-foco': 'dtitulo',
      alinput: (ev) => { this.cambiar('titulo', (dd) => { dd.titulo = ev.target.value; }, { sinPintar: true }); this.campoTitulo.value = ev.target.value; }
    })));
    const desc = el('textarea', { rows: '3', 'data-foco': 'ddesc', alinput: (ev) => this.cambiar('desc', (dd) => { dd.descripcion = ev.target.value; }, { sinPintar: true }) });
    desc.value = d.descripcion || '';
    s.append(campo(T.descripcion, desc));
    s.append(campo(T.autoria, el('input', {
      type: 'text', value: d.autoria || '', 'data-foco': 'dautoria',
      alinput: (ev) => this.cambiar('autoria', (dd) => { dd.autoria = ev.target.value; }, { sinPintar: true })
    })));

    const licencias = ['CC BY-SA 4.0', 'CC BY 4.0', 'CC BY-NC-SA 4.0', 'CC0 1.0'];
    const esOtra = d.licencia && !licencias.includes(d.licencia);
    const sel = el('select', {
      'data-foco': 'dlic',
      alchange: (ev) => this.cambiar(null, (dd) => { dd.licencia = ev.target.value === '__otra' ? (esOtra ? dd.licencia : '') : ev.target.value; if (ev.target.value === '__otra') this.licenciaOtra = true; })
    });
    for (const l of licencias) sel.append(el('option', { value: l, texto: l, selected: d.licencia === l }));
    sel.append(el('option', { value: '__otra', texto: T.otraLicencia, selected: esOtra || this.licenciaOtra }));
    s.append(campo(T.licencia, sel));
    if (esOtra || this.licenciaOtra) {
      s.append(el('input', {
        type: 'text', value: d.licencia || '', 'aria-label': T.licencia, 'data-foco': 'dlicotra',
        alinput: (ev) => this.cambiar('licotra', (dd) => { dd.licencia = ev.target.value; }, { sinPintar: true })
      }));
    }

    const idioma = el('select', { alchange: (ev) => this.cambiar(null, (dd) => { dd.idioma = ev.target.value; }) });
    for (const [c, n] of Object.entries(T.idiomas)) idioma.append(el('option', { value: c, texto: n, selected: (d.idioma || 'es') === c }));
    s.append(campo(T.idioma, idioma, T.ayudaIdioma));

    // Lo que se ve al abrir
    const Tv = I.textosPara(d.idioma);
    const vista = el('div', { clase: 'ap-vista-inicial' });
    vista.append(casilla(T.todaLaLinea, !d.vistaInicial, (v) => {
      if (v) this.cambiar(null, (dd) => { delete dd.vistaInicial; });
      else this.fijarVistaInicial();
    }));
    if (d.vistaInicial) {
      const a = I.leerFecha(d.vistaInicial.desde), b = I.leerFecha(d.vistaInicial.hasta);
      if (a && b) vista.append(el('p', { clase: 'ap-nota', texto: T.zona(I.textoFecha(a, Tv), I.textoFecha(b, Tv)) }));
    }
    vista.append(el('button', { type: 'button', clase: 'ap-boton ap-boton-pequeno', alclick: () => this.fijarVistaInicial() }, icono('ojo'), T.usarLoQueSeVe));
    vista.append(el('p', { clase: 'ap-nota', texto: T.ayudaZona }));
    s.append(campo(T.vistaInicial, vista));
    this.contenido.append(s);
  }

  fijarVistaInicial() {
    const e = this.visor.estado();
    if (!e.ver) return;
    const aTexto = (t) => {
      const f = I.deDecimal(t);
      const anio = f.astro < 1 ? f.astro - 1 : f.astro; // a año histórico
      return String(anio);
    };
    this.cambiar(null, (d) => { d.vistaInicial = { desde: aTexto(e.ver[0]), hasta: aTexto(e.ver[1]) }; });
  }
}

/* ========================================================================
 * Piezas de formulario
 * ====================================================================== */
function campo(rotulo, control, ayuda) {
  const idCampo = 'c' + Math.random().toString(36).slice(2, 8);
  if (control.matches && control.matches('input, select, textarea')) control.id = idCampo;
  return el('div', { clase: 'ap-campo' },
    el(control.matches && control.matches('input, select, textarea') ? 'label' : 'span', { clase: 'ap-rotulo', for: control.id ? idCampo : null, texto: rotulo }),
    control,
    ayuda ? el('p', { clase: 'ap-ayuda', texto: ayuda }) : null);
}

function casilla(rotulo, marcada, alCambiar) {
  const c = el('input', { type: 'checkbox', alchange: (ev) => alCambiar(ev.target.checked) });
  c.checked = marcada;
  return el('label', { clase: 'ap-casilla' }, c, el('span', { texto: rotulo }));
}

function selectorColor(valor, rotulo, alCambiar) {
  const entrada = el('input', { type: 'color', value: aHex(valor) || '#888888', 'aria-label': rotulo, title: rotulo });
  entrada.addEventListener('input', (ev) => alCambiar(ev.target.value));
  return el('span', { clase: 'ap-color' }, entrada);
}

function aHex(v) {
  if (/^#[0-9a-f]{6}$/i.test(v)) return v.toLowerCase();
  if (/^#[0-9a-f]{3}$/i.test(v)) return '#' + v.slice(1).split('').map((c) => c + c).join('').toLowerCase();
  const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(v);
  if (m) return '#' + [m[1], m[2], m[3]].map((n) => (+n).toString(16).padStart(2, '0')).join('');
  return null;
}

/*
 * Fecha como la escriben los historiadores (ADR 3), con controles que no
 * dejan escribirla mal: cantidad, «d. C. / a. C. / millones de años», mes,
 * día, hora y huso. Cada parte aparece cuando se ha puesto la anterior, para no
 * llenar la pantalla de lo que casi nunca hace falta.
 */
const HUSOS = [-720, -660, -600, -540, -480, -420, -360, -300, -240, -210, -180, -120, -60, 0, 60, 120, 180, 210, 240,
  270, 300, 330, 345, 360, 390, 420, 480, 540, 570, 600, 660, 720, 780, 840];

function campoFecha(valor, clave, alCambiar) {
  const m = /^\s*(-?\d+)(?:-(\d{1,2})(?:-(\d{1,2})(?:[T ](\d{1,2}):(\d{2})(?::(\d{2}))?\s*(.*))?)?)?\s*$/i.exec(valor || '');
  const anio = m ? parseInt(m[1], 10) : null;
  const modo = anio == null || anio > 0 ? 'dc' : (anio <= -100000 ? 'ma' : 'ac');
  const cantidad = anio == null ? '' : (modo === 'dc' ? anio : modo === 'ac' ? -anio : String(-anio / 1e6).replace('.', ','));
  const caja = el('div', { clase: 'ap-fecha' });
  const numero = el('input', { type: 'text', inputmode: 'decimal', value: cantidad, 'aria-label': T.anio, placeholder: T.anio, 'data-foco': clave + '-n', clase: 'ap-fecha-anio' });
  const era = el('select', { 'aria-label': T.anio + ' (' + T.dC + ' / ' + T.aC + ')' },
    el('option', { value: 'dc', texto: T.dC, selected: modo === 'dc' }),
    el('option', { value: 'ac', texto: T.aC, selected: modo === 'ac' }),
    el('option', { value: 'ma', texto: T.millones, selected: modo === 'ma' }));
  const mes = el('select', { 'aria-label': T.mes, 'data-foco': clave + '-m' }, el('option', { value: '', texto: T.sinMes }));
  MESES.forEach((n, i) => mes.append(el('option', { value: String(i + 1), texto: n, selected: m && +m[2] === i + 1 })));
  const dia = el('select', { 'aria-label': T.dia, 'data-foco': clave + '-d' }, el('option', { value: '', texto: T.sinDia }));
  for (let i = 1; i <= 31; i++) dia.append(el('option', { value: String(i), texto: String(i), selected: m && +m[3] === i }));
  const textoHora = m && m[4] != null ? m[4].padStart(2, '0') + ':' + m[5] + (m[6] != null ? ':' + m[6] : '') : '';
  const hora = el('input', { type: 'text', inputmode: 'numeric', value: textoHora, placeholder: T.horaOpcional, 'aria-label': T.hora, 'data-foco': clave + '-h', clase: 'ap-fecha-hora' });
  const husoGuardado = m && m[4] != null ? I.leerHuso((m[7] || '').trim()) : null;
  const huso = el('select', { 'aria-label': T.huso, title: T.ayudaHuso, 'data-foco': clave + '-u' });
  const husoLocal = () => {
    // El huso del ordenador en esa fecha (cambia con el horario de verano).
    const y = parseInt(numero.value, 10) || 2000;
    const d = new Date(y, (+mes.value || 1) - 1, +dia.value || 1, 12);
    return -d.getTimezoneOffset();
  };
  const pintarHusos = (elegido) => {
    huso.textContent = '';
    const local = husoLocal();
    huso.append(el('option', { value: 'sin', texto: T.sinHuso, selected: elegido === null }));
    for (const h of HUSOS.concat(HUSOS.includes(local) ? [] : [local]).sort((a, b) => a - b)) {
      huso.append(el('option', { value: String(h), texto: I.textoHuso(h) + (h === local ? ' · ' + T.tuZona : ''), selected: elegido === h }));
    }
  };
  pintarHusos(husoGuardado == null && textoHora ? null : (husoGuardado == null ? husoLocal() : husoGuardado));

  const horaValida = () => /^([01]?\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(hora.value.trim());
  const ajustar = () => {
    const dc = era.value === 'dc';
    mes.hidden = !dc;
    dia.hidden = !dc || !mes.value;
    hora.hidden = dia.hidden || !dia.value;
    huso.hidden = hora.hidden || !horaValida();
  };
  const emitir = (ev) => {
    if (ev && ev.target === hora && horaValida() && huso.dataset.tocado !== 'si' && !textoHora) pintarHusos(husoLocal());
    ajustar();
    const n = numero.value.trim().replace(',', '.');
    let texto = '';
    let mal = false;
    if (n && !isNaN(+n) && +n > 0) {
      if (era.value === 'ma') texto = String(-Math.round(+n * 1e6));
      else if (era.value === 'ac') texto = String(-Math.round(+n));
      else {
        texto = String(Math.round(+n));
        if (mes.value) {
          texto += '-' + mes.value.padStart(2, '0');
          if (dia.value) {
            texto += '-' + dia.value.padStart(2, '0');
            const h = hora.value.trim();
            if (h && horaValida()) {
              const [hh, mm, ss] = h.split(':');
              texto += 'T' + hh.padStart(2, '0') + ':' + mm + (ss ? ':' + ss : '');
              if (huso.value !== 'sin') {
                const u = +huso.value;
                const a = Math.abs(u);
                texto += u === 0 ? 'Z' : (u > 0 ? '+' : '-') + String(Math.floor(a / 60)).padStart(2, '0') + ':' + String(a % 60).padStart(2, '0');
              }
            } else if (h) mal = true;
          }
        }
      }
    } else if (n) mal = true;
    caja.classList.toggle('ap-fecha-mal', mal);
    alCambiar(texto);
  };
  numero.addEventListener('input', emitir);
  era.addEventListener('change', emitir);
  mes.addEventListener('change', emitir);
  dia.addEventListener('change', emitir);
  hora.addEventListener('input', emitir);
  huso.addEventListener('change', (ev) => { huso.dataset.tocado = 'si'; emitir(ev); });
  ajustar();
  caja.append(numero, era, mes, dia, hora, huso);
  return caja;
}

ir();

// Sin conexión: la aplicación se guarda en el navegador para abrirla sin internet (ADR 14).
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => { /* sin modo sin conexión */ });
}
