// SPDX-License-Identifier: AGPL-3.0-or-later
// Capturas de la ayuda en un idioma: el eje del ejemplo, el editor y la ficha de un
// hecho, con la posición de cada parte (para numerarlas con numerar-capturas.py).
// Se usa con probar-web y el idioma en localStorage; ver herramientas/LEEME-capturas.md.
const fs = require('fs');
module.exports = async (page, info) => {
  fs.mkdirSync(info.salida, { recursive: true });
  const base = new URL(page.url()).origin + '/';
  const idioma = await page.evaluate(() => localStorage.getItem('cronografia-idioma') || 'es');
  const caja = async (loc) => { const b = await loc.first().boundingBox(); return b && { x: b.x, y: b.y, w: b.width, h: b.height }; };
  const guardar = (n, datos) => fs.writeFileSync(`${info.salida}/${n}.json`, JSON.stringify(datos));

  // 1. El eje del ejemplo, con el visor en ese idioma.
  await page.setViewportSize({ width: 1280, height: 760 });
  await page.goto(base + 'ejemplos/ideas-evolutivas/#vista=eje&ver=1725.0000,1985.0000');
  await page.waitForTimeout(800);
  await page.evaluate((l) => {
    window.Cronografia.montar(document.getElementById('cronografia'), Object.assign({}, window.CRONOGRAFIA, { idioma: l }));
  }, idioma);
  await page.waitForTimeout(1200);
  guardar('eje', await page.evaluate(() => {
    const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
    const vis = (s) => [...document.querySelectorAll(s)].filter((e) => e.style.display !== 'none' && e.getBoundingClientRect().width > 0);
    return {
      vistas: r(document.querySelector('.cg-vistas')), escala: r(document.querySelectorAll('.cg-marca')[3]),
      era: r(document.querySelectorAll('.cg-era-franja')[1]), tema: r(document.querySelectorAll('.cg-carril-nombre')[1]),
      hecho: r(vis('.cg-hecho').find((e) => e.textContent.includes('Lamarck'))),
      periodo: r(vis('.cg-periodo').find((e) => e.getBoundingClientRect().width > 60)), oculto: r(vis('.cg-oculto')[1]),
      minimapa: r(document.querySelector('.cg-minimapa')), zoom: r(document.querySelector('.cg-mandos')),
      compartir: r(document.querySelector('.cg-acciones button[aria-haspopup="menu"]'))
    };
  }));
  await page.screenshot({ path: `${info.salida}/eje.png` });

  // 2. El editor, con un hecho sin fecha (para que se vea el aviso).
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(base); await page.waitForTimeout(600);
  await page.locator('.ap-portada-botones button').nth(2).click(); // editar una copia del ejemplo
  await page.waitForSelector('.ap-hecho', { timeout: 20000 }); await page.waitForTimeout(800);
  await page.locator('.ap-herramientas .ap-boton-principal').click();
  await page.locator('.ap-hecho-abierto input[type=text]').first().fill(idioma === 'en' ? 'An event with no date' : idioma === 'ca' ? 'Un fet sense data' : idioma === 'gl' ? 'Un feito sen data' : idioma === 'eu' ? 'Datarik gabeko gertaera' : 'Un hecho sin fecha');
  await page.locator('.ap-hecho-abierto .ap-hecho-cabeza').click(); await page.waitForTimeout(800);
  await page.evaluate(() => {
    const id = location.hash.split('/').pop();
    localStorage.setItem('cronografia-editor-' + id, JSON.stringify({ pestana: 'hechos', seleccion: null, previa: { vista: 'eje', ver: [1700, 2040], h: null }, modoMovil: 'editar' }));
  });
  await page.reload(); await page.waitForSelector('.ap-hecho', { timeout: 20000 }); await page.waitForTimeout(1000);
  await page.locator('.ap-panel-contenido').evaluate((e) => { e.scrollTop = e.scrollHeight; });
  await page.waitForTimeout(400);
  const filas = page.locator('.ap-hecho');
  const n = await filas.count();
  guardar('editor', {
    volver: await caja(page.locator('.ap-barra a.ap-boton-icono')), titulo: await caja(page.locator('.ap-titulo')),
    deshacer: await caja(page.locator('.ap-barra-acciones button').first()), ayuda: await caja(page.locator('.ap-barra-acciones a[target="_blank"]')),
    compartir: await caja(page.locator('.ap-boton-compartir')), pestanas: await caja(page.locator('.ap-pestanas')),
    anadir: await caja(page.locator('.ap-herramientas .ap-boton-principal')), ia: await caja(page.locator('.ap-boton-ia')),
    buscar: await caja(page.locator('.ap-buscar')), fila: await caja(filas.nth(n - 9)),
    aviso: await caja(page.locator('.ap-hecho-aviso')), previa: await caja(page.locator('.ap-visor .cg-eje'))
  });
  await page.screenshot({ path: `${info.salida}/editor.png` });

  // 3. La ficha de un hecho, entera.
  await page.setViewportSize({ width: 1280, height: 2300 });
  await page.locator('.ap-panel-contenido').evaluate((e) => { e.scrollTop = 0; });
  await page.locator('.ap-hecho-cabeza', { hasText: 'El viaje del Beagle' }).click(); await page.waitForTimeout(600);
  await page.locator('.ap-panel-contenido').evaluate((e) => { const h = e.querySelector('.ap-hecho-abierto'); e.scrollTop = h.offsetTop - 78; });
  await page.waitForTimeout(400);
  const rotulos = page.locator('.ap-hecho-abierto .ap-formulario > .ap-campo > .ap-rotulo');
  // Orden de los campos: título, fecha, hasta, tema, importancia, texto, imagen, vídeo, fuentes.
  const claves = ['titulo', 'fecha', 'fin', 'tema', 'importancia', 'texto', 'imagen', 'video', 'fuentes'];
  const ficha = { marcas: await caja(page.locator('.ap-hecho-abierto .ap-casilla')), final: await caja(page.locator('.ap-hecho-abierto .ap-fila-final')) };
  for (let i = 0; i < claves.length; i++) ficha[claves[i]] = await caja(rotulos.nth(i));
  guardar('ficha', ficha);
  await page.screenshot({ path: `${info.salida}/ficha.png` });
  console.log('capturas en ' + idioma + ': hechas');
};
