// SPDX-License-Identifier: AGPL-3.0-or-later
// Cronografía · lo que se guarda en el navegador de quien edita (IndexedDB).
// «lineas»: { id, datos, modificada }   «medios»: { clave: "id/media/x.webp", id, ruta, blob }

const NOMBRE = 'cronografia';
let conexion = null;

function abrir() {
  if (conexion) return conexion;
  conexion = new Promise((resolver, rechazar) => {
    const peticion = indexedDB.open(NOMBRE, 1);
    peticion.onupgradeneeded = () => {
      const db = peticion.result;
      if (!db.objectStoreNames.contains('lineas')) db.createObjectStore('lineas', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('medios')) {
        const medios = db.createObjectStore('medios', { keyPath: 'clave' });
        medios.createIndex('porLinea', 'id');
      }
    };
    peticion.onsuccess = () => resolver(peticion.result);
    peticion.onerror = () => rechazar(peticion.error || new Error('IndexedDB'));
  });
  return conexion;
}

function operar(almacen, modo, accion) {
  return abrir().then((db) => new Promise((resolver, rechazar) => {
    const tx = db.transaction(almacen, modo);
    const resultado = accion(tx.objectStore(almacen));
    tx.oncomplete = () => resolver(resultado && 'result' in resultado ? resultado.result : resultado);
    tx.onerror = () => rechazar(tx.error || new Error('IndexedDB'));
    tx.onabort = () => rechazar(tx.error || new Error('IndexedDB'));
  }));
}

export function listarLineas() {
  return operar('lineas', 'readonly', (s) => s.getAll())
    .then((todas) => todas.sort((a, b) => b.modificada - a.modificada));
}

export function leerLinea(id) {
  return operar('lineas', 'readonly', (s) => s.get(id));
}

export function guardarLinea(id, datos) {
  return operar('lineas', 'readwrite', (s) => s.put({ id, datos, modificada: Date.now() }));
}

export function borrarLinea(id) {
  return Promise.all([
    operar('lineas', 'readwrite', (s) => s.delete(id)),
    listarMedios(id).then((medios) => operar('medios', 'readwrite', (s) => {
      medios.forEach((m) => s.delete(m.clave));
    }))
  ]);
}

// Las imágenes se guardan como bytes y no como Blob: Safari en ventana privada
// no deja guardar Blob en IndexedDB (ADR 9).
export function listarMedios(id) {
  return operar('medios', 'readonly', (s) => s.index('porLinea').getAll(id))
    .then((medios) => medios.map((m) => ({ clave: m.clave, id: m.id, ruta: m.ruta, blob: new Blob([m.bytes], { type: m.tipo }) })));
}

export async function guardarMedio(id, ruta, blob) {
  const bytes = await blob.arrayBuffer();
  return operar('medios', 'readwrite', (s) => s.put({ clave: id + '/' + ruta, id, ruta, bytes, tipo: blob.type || 'application/octet-stream' }));
}

export function borrarMedio(id, ruta) {
  return operar('medios', 'readwrite', (s) => s.delete(id + '/' + ruta));
}

export function nuevoId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
