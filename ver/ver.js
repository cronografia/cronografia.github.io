// SPDX-License-Identifier: AGPL-3.0-or-later
// Cronografía · página de los enlaces: lee la línea de «#d=», la enseña y
// permite editar una copia en la aplicación (ADR 11).

import { descomprimir } from '../app/enlace.js';
import { leerRespuestaIA } from '../app/importar.js';

const caja = document.getElementById('cronografia');
const codigo = (/[#&]d=([A-Za-z0-9_-]+)/.exec(location.hash) || [])[1];

function error(texto) {
  caja.innerHTML = '';
  const p = document.createElement('p');
  p.className = 'error';
  p.textContent = texto;
  const a = document.createElement('a');
  a.href = '../';
  a.textContent = 'Ir a Cronografía';
  p.append(document.createElement('br'), a);
  caja.append(p);
}

async function empezar() {
  if (!codigo) { error('Este enlace no lleva ninguna línea de tiempo.'); return; }
  let resultado;
  try {
    const texto = await descomprimir(codigo);
    // El enlace lleva el JSON de la línea, o el texto que da una IA (lo crea
    // ella misma si puede ejecutar código, como explica /ia).
    resultado = leerRespuestaIA(texto);
  } catch (e) {
    error('No se ha podido leer este enlace: puede que esté cortado. Pide a quien te lo mandó que lo copie entero.');
    return;
  }
  window.Cronografia.montar(caja, resultado.datos, {
    botones: [{
      texto: 'Editar una copia',
      titulo: 'Abre una copia en Cronografía para cambiarla; se guarda en tu navegador',
      alPulsar: () => {
        localStorage.setItem('cronografia-importar', JSON.stringify(resultado));
        location.href = '../#/importar';
      }
    }]
  });
}

empezar();
