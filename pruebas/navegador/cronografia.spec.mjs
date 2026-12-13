// SPDX-License-Identifier: AGPL-3.0-or-later
// Recorridos de punta a punta de lo que hace la gente con Cronografía.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const AXE = readFileSync(new URL('../../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
const RESPUESTA_IA = `Aquí tienes:
\`\`\`
TÍTULO: El alunizaje
TEMA: Misión
HECHO: Despegue
FECHA: 1969-07-16 13:32 UTC
TEXTO: Despega el Saturno V.
FUENTE: Apolo 11 | https://es.wikipedia.org/wiki/Apolo_11
HECHO: El Eagle se posa en la Luna
FECHA: 1969-07-20 20:17:40 UTC
IMPORTANCIA: 3
TEXTO: «El Eagle ha aterrizado».
FUENTE: Apolo 11 | https://es.wikipedia.org/wiki/Apolo_11
\`\`\``;

async function sinFallosDeAccesibilidad(page, donde) {
  // Se espera a que acaben las animaciones de entrada (el panel aparece con un fundido).
  await page.waitForTimeout(600);
  await page.addScriptTag({ content: AXE });
  const fallos = await page.evaluate(async () => (await window.axe.run(document, {
    runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']
  })).violations.map((v) => v.id + ': ' + v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')));
  expect(fallos, donde).toEqual([]);
}

async function editarCopiaDelEjemplo(page) {
  await page.goto('./');
  await page.getByRole('button', { name: /copia del ejemplo/ }).click();
  await expect(page.locator('.ap-hecho').first()).toBeVisible({ timeout: 20000 });
}

test('el visor del ejemplo: eje, presentación sin barra y lista', async ({ page }) => {
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  await page.goto('ejemplos/ideas-evolutivas/#vista=eje');
  await expect(page.locator('.cg-hecho:visible').first()).toBeVisible();
  await expect(page.locator('.cg-hecho')).toHaveCount(36);
  await page.locator('.cg-vista-boton').nth(1).click();
  await expect(page.locator('.cg-cabecera')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.locator('.cg-cabecera')).toBeVisible();
  await page.locator('.cg-vista-boton').nth(2).click();
  await expect(page.locator('.cg-lista-item')).toHaveCount(36);
  expect(errores).toEqual([]);
});

test('cada línea se puede ver entera o editar, y se pasa de una cosa a la otra', async ({ page }, info) => {
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  await editarCopiaDelEjemplo(page);
  if (info.project.name !== 'movil') {
    // En el editor, «Ver» lleva a la línea entera, sin el editor.
    await page.locator('.ap-boton-ver').click();
    await expect(page.locator('.ap-vista .cg-cabecera')).toBeVisible();
    await expect(page.locator('.ap-lateral')).toHaveCount(0);
    await page.getByRole('button', { name: 'Editar' }).click();
    await expect(page.locator('.ap-hecho').first()).toBeVisible();
  }
  // En la portada, cada línea tiene «Ver» y «Editar».
  await page.goto('./');
  const tarjeta = page.locator('.ap-tarjeta').first();
  await tarjeta.getByRole('link', { name: /^Ver / }).click();
  await expect(page).toHaveURL(/#\/ver\//);
  await expect(page.locator('.ap-vista .cg-hecho:visible').first()).toBeVisible();
  // La vista tiene «Guardar o compartir», con las mismas opciones que el editor.
  await page.getByRole('button', { name: 'Guardar o compartir' }).click();
  await expect(page.locator('.ap-menu')).toBeVisible();
  await expect(page.getByRole('menuitem', { name: /Guardar en el disco/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.ap-menu')).toHaveCount(0);
  // Desde la vista se vuelve a la lista con la flecha.
  await page.getByRole('button', { name: 'Tus líneas de tiempo' }).click();
  await page.locator('.ap-tarjeta').first().getByRole('link', { name: /^Editar / }).click();
  await expect(page).toHaveURL(/#\/editar\//);
  await expect(page.locator('.ap-hecho').first()).toBeVisible();
  expect(errores).toEqual([]);
});

test('la imagen de un hecho se amplía al pulsarla y Escape solo cierra la ampliación', async ({ page }) => {
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  await page.goto('ejemplos/ideas-evolutivas/#vista=eje&h=origen');
  const boton = page.locator('.cg-panel .cg-ampliar');
  await expect(boton).toBeVisible();
  const antes = (await boton.locator('img').boundingBox()).height;
  await boton.click();
  const grande = page.locator('.cg-lupa-img');
  await expect(page.locator('.cg-lupa')).toBeVisible();
  await page.waitForTimeout(450);
  // La del ejemplo es vertical: crece sobre todo en alto.
  expect((await grande.boundingBox()).height).toBeGreaterThan(antes * 1.3);
  await expect(page.locator('.cg-lupa-cerrar')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('.cg-lupa')).toHaveCount(0);
  await expect(page.locator('.cg-panel')).toBeVisible();
  // Un clic fuera de la imagen también la cierra.
  await boton.click();
  await page.waitForTimeout(450);
  await page.mouse.click(5, 300);
  await expect(page.locator('.cg-lupa')).toHaveCount(0);
  // En la presentación, Escape cierra la imagen y no la presentación.
  await page.goto('ejemplos/ideas-evolutivas/#vista=presentacion&h=mendel');
  await page.locator('.cg-diapo-medio .cg-ampliar').click();
  await expect(page.locator('.cg-lupa')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.cg-lupa')).toHaveCount(0);
  await expect(page.locator('.cg-cabecera')).toBeHidden();
  expect(errores).toEqual([]);
});

test('el editor: cambiar, añadir, deshacer y seguir donde estaba al recargar', async ({ page }) => {
  await editarCopiaDelEjemplo(page);
  await page.getByRole('button', { name: 'Añadir hecho' }).click();
  await page.locator('.ap-hecho-abierto input[type=text]').first().fill('Hecho de prueba');
  await page.locator('.ap-hecho-abierto .ap-fecha-anio').first().fill('1880');
  await expect(page.locator('.ap-hecho-abierto .ap-hecho-fecha')).toHaveText('1880');
  // El buscador escribe en orden (antes, cada letra saltaba al principio).
  await page.locator('.ap-buscar').click();
  await page.keyboard.type('darwin', { delay: 30 });
  await expect(page.locator('.ap-buscar')).toHaveValue('darwin');
  await page.locator('.ap-buscar').fill('');
  await page.getByRole('tab', { name: 'Estilo' }).click();
  await page.locator('.ap-estilo[data-estilo=pergamino]').click();
  await expect(page.locator('.ap-visor')).toHaveAttribute('data-estilo', 'pergamino');
  await page.locator('.ap-barra-acciones button').first().click(); // deshacer
  await expect(page.locator('.ap-visor')).not.toHaveAttribute('data-estilo', 'pergamino');
  await page.waitForTimeout(800);
  await page.reload();
  await expect(page.locator('.ap-pestanas [aria-selected=true]')).toHaveText('Estilo');
  await page.getByRole('tab', { name: 'Hechos' }).click();
  await expect(page.locator('.ap-hecho-titulo', { hasText: 'Hecho de prueba' })).toBeVisible();
});

test('guardar en el disco con Ctrl+S y volver a abrir el paquete', async ({ page }, info) => {
  test.skip(info.project.name === 'movil', 'sin teclado');
  await editarCopiaDelEjemplo(page);
  const [descarga] = await Promise.all([page.waitForEvent('download'), page.keyboard.press('Control+s')]);
  const ruta = info.outputPath('paquete.zip');
  await descarga.saveAs(ruta);
  // Lleva las instrucciones para quien lo recibe (los nombres van sin comprimir en el zip).
  expect((await import('node:fs')).readFileSync(ruta).includes('LEEME.txt')).toBe(true);
  await page.goto('./#/');
  const [selector] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Abrir archivo' }).click()]);
  await selector.setFiles(ruta);
  await expect(page.locator('.ap-raiz-editor .ap-hecho')).toHaveCount(36, { timeout: 20000 });
  await expect(page.locator('.ap-visor .cg-hecho-img img:visible').first()).toBeVisible();
});

test('el enlace abre la línea y «Editar una copia» la pasa al editor', async ({ page }) => {
  await page.goto('./');
  const enlace = await page.evaluate(async () => {
    const texto = await (await fetch('ejemplos/ideas-evolutivas/datos.js')).text();
    const datos = JSON.parse(texto.slice(texto.indexOf('{'), texto.lastIndexOf('}') + 1));
    const { crearEnlace } = await import('./app/enlace.js');
    return (await crearEnlace(datos)).enlace;
  });
  expect(enlace).toContain('/ver/#d=');
  await page.goto(enlace);
  await expect(page.locator('.cg-hecho')).toHaveCount(36);
  await page.getByRole('button', { name: 'Editar una copia' }).click();
  await expect(page.locator('.ap-raiz-editor .ap-hecho')).toHaveCount(36, { timeout: 20000 });
});

test('el enlace que crea una IA busca sus imágenes en Commons al abrirse', async ({ page }) => {
  // Commons simulado: el nombre exacto de un archivo y una búsqueda, cada uno con su imagen.
  const pedidas = [];
  await page.route(/commons\.wikimedia\.org\/w\/api\.php/, (ruta) => {
    const p = new URL(ruta.request().url()).searchParams;
    pedidas.push(p.get('titles') || p.get('gsrsearch'));
    const titulo = p.get('titles') ? p.get('titles') : 'File:Retrato de prueba.jpg';
    const nombre = titulo.replace(/^File:/, '').replace(/ /g, '_');
    ruta.fulfill({ json: { query: { pages: [{ title: titulo, index: 1, imageinfo: [{
      url: 'https://upload.wikimedia.org/' + nombre, thumburl: 'https://upload.wikimedia.org/1280px-' + nombre,
      descriptionurl: 'https://commons.wikimedia.org/wiki/File:' + nombre, mime: 'image/jpeg',
      extmetadata: { LicenseShortName: { value: 'CC0' }, Artist: { value: 'Autoría de prueba' } } }] }] } } });
  });
  const png = readFileSync(new URL('../../iconos/icono-192.png', import.meta.url));
  await page.route(/commons\.wikimedia\.org\/wiki\/Special:FilePath/, (ruta) => ruta.fulfill({ body: png, contentType: 'image/png' }));
  await page.goto('./');
  const enlace = await page.evaluate(async () => {
    const texto = 'TÍTULO: Prueba\nHECHO: Uno\nFECHA: 1900\nIMAGEN: Archivo:Lamarck de prueba.jpg\n' +
      'HECHO: Dos\nFECHA: 1950\nIMAGEN: test portrait\nHECHO: Tres\nFECHA: 2000\n';
    const { comprimir } = await import('./app/enlace.js');
    return 'ver/#d=' + await comprimir(texto);
  });
  await page.goto(enlace);
  await expect(page.locator('.cg-hecho img')).toHaveCount(2, { timeout: 15000 });
  expect(pedidas.sort()).toEqual(['File:Lamarck de prueba.jpg', 'filetype:bitmap test portrait']);
  const srcs = await page.locator('.cg-hecho img').evaluateAll((l) => l.map((i) => decodeURIComponent(i.src)));
  expect(srcs.some((s) => s.includes('Special:FilePath/Lamarck_de_prueba.jpg'))).toBe(true);
  // «Editar una copia» no las vuelve a buscar.
  await page.getByRole('button', { name: 'Editar una copia' }).click();
  await expect(page.locator('.ap-raiz-editor .ap-hecho')).toHaveCount(3, { timeout: 20000 });
  expect(pedidas.length).toBe(2);
});

test('hacer con IA: pegar la respuesta crea la línea, con horas', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Hacer con IA' }).click();
  await page.locator('dialog .ap-peticion').fill('el alunizaje del Apolo 11');
  await expect(page.locator('dialog .ap-frase code')).toContainText('el alunizaje del Apolo 11');
  await page.locator('dialog textarea').last().fill(RESPUESTA_IA);
  await page.getByRole('button', { name: 'Crear la línea de tiempo' }).click();
  await expect(page.locator('.ap-hecho')).toHaveCount(2, { timeout: 20000 });
  await expect(page.locator('.ap-hecho-fecha').nth(1)).toHaveText('20 de julio de 1969, 20:17:40 (UTC)');
});

test('el vídeo se ve dentro y no carga nada de YouTube hasta pulsarlo', async ({ page }) => {
  const aYouTube = [];
  await page.route(/youtube(-nocookie)?\.com|ytimg\.com/, (ruta) => { aYouTube.push(ruta.request().url()); ruta.fulfill({ body: '<!doctype html><title>reproductor</title>', contentType: 'text/html' }); });
  await page.goto('./');
  const enlace = await page.evaluate(async () => {
    const texto = 'TÍTULO: Prueba\nHECHO: Con vídeo\nFECHA: 1969-07-20\nVÍDEO: https://www.youtube.com/watch?v=aqz-KE-bpKQ&t=30\nHECHO: Otro\nFECHA: 1970\n';
    const { comprimir } = await import('./app/enlace.js');
    return 'ver/#d=' + await comprimir(texto) + '&vista=presentacion&h=con-video';
  });
  await page.goto(enlace);
  const portada = page.locator('.cg-video-portada:visible').first();
  await expect(portada).toBeVisible({ timeout: 15000 });
  await expect(portada).toContainText('YouTube');
  await expect(page.locator('.cg-enlace-video:visible').first()).toHaveText('Ver en YouTube');
  expect(aYouTube).toEqual([]);
  await portada.click();
  const marco = page.locator('iframe.cg-video-marco');
  await expect(marco).toHaveAttribute('src', 'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ?autoplay=1&rel=0&start=30');
  await expect.poll(() => aYouTube.length).toBeGreaterThan(0);
  expect(aYouTube.every((u) => u.startsWith('https://www.youtube-nocookie.com/'))).toBe(true);
});

test('al pulsar un hecho ninguna tarjeta cambia de fila, y uno oculto se abre a la vista', async ({ page }) => {
  // La posición transversal de cada tarjeta visible (la fila; en el móvil, la columna).
  const filas = () => page.evaluate(() => {
    const v = !!document.querySelector('.cg-eje.cg-vertical, .cg-vertical .cg-eje, .cg-vertical');
    const r = {};
    document.querySelectorAll('.cg-hecho').forEach((e) => {
      const m = /translate\((-?\d+)px, ?(-?\d+)px\)/.exec(e.style.transform);
      if (m && e.style.display !== 'none') r[e.dataset.id] = +m[v ? 1 : 2];
    });
    return r;
  });
  const comparar = (a, b) => Object.keys(a).filter((k) => k in b && a[k] !== b[k]);
  await page.goto('ejemplos/ideas-evolutivas/#vista=eje');
  await page.waitForTimeout(800);
  const antes = await filas();
  const rotulos = Object.keys(antes);
  expect(rotulos.length).toBeGreaterThan(5);
  for (const id of ['malthus', 'lamarck', 'beagle', 'mendel'].filter((x) => x in antes)) {
    await page.locator(`.cg-hecho[data-id="${id}"]`).dispatchEvent('click');
    await page.waitForTimeout(900);
    const durante = await filas();
    expect(comparar(antes, durante), id).toEqual([]);
    expect(id in durante).toBe(true);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }
  // Un hecho oculto, abierto con «Siguiente» desde el de antes, se ve; los demás no cambian de fila.
  const ids = await page.evaluate(() => window.CRONOGRAFIA.hechos.map((h) => h.id));
  const oculto = ids.find((x, i) => i > 3 && !(x in antes) && ids[i - 1] in antes);
  await page.locator(`.cg-hecho[data-id="${ids[ids.indexOf(oculto) - 1]}"]`).dispatchEvent('click');
  await page.waitForTimeout(900);
  await page.locator('.cg-panel').getByRole('button', { name: 'Siguiente' }).click();
  await expect(page.locator('.cg-hecho.cg-activo')).toHaveAttribute('data-id', oculto);
  await page.waitForTimeout(900);
  await expect(page.locator(`.cg-hecho[data-id="${oculto}"]`)).toBeVisible();
  expect(comparar(antes, await filas())).toEqual([]);
});

test('los hechos con vídeo llevan su triángulo en el eje, la lista y la tira', async ({ page }) => {
  const conVideo = ['galapagos', 'adn', 'margulis'];
  await page.goto('ejemplos/ideas-evolutivas/#vista=eje');
  await expect(page.locator('.cg-hecho .cg-con-video')).toHaveCount(3);
  await expect(page.locator('.cg-hecho[data-id="adn"]')).toHaveAttribute('title', /con vídeo$/);
  await page.goto('ejemplos/ideas-evolutivas/#vista=lista');
  await page.reload();
  await expect(page.locator('.cg-lista-boton:has(.cg-con-video)')).toHaveCount(3);
  for (const id of conVideo) await expect(page.locator(`.cg-lista-boton[data-id="${id}"] .cg-con-video`)).toBeVisible();
  await page.goto('ejemplos/ideas-evolutivas/#vista=presentacion&h=adn');
  await page.reload();
  await expect(page.locator('.cg-tira .cg-hecho-titulo .cg-icono')).toHaveCount(3);
  await expect(page.locator('.cg-tira .cg-hecho[data-id="adn"]')).toHaveAttribute('aria-label', /, con vídeo$/);
  // Sin imagen, junto a la fecha.
  await page.goto('./');
  const enlace = await page.evaluate(async () => {
    const { crearEnlace } = await import('./app/enlace.js');
    return (await crearEnlace({ formato: 'cronografia', version: 1, idioma: 'es', titulo: 'Prueba', hechos: [
      { id: 'a', titulo: 'Con vídeo', inicio: '1969', video: 'https://youtu.be/aqz-KE-bpKQ' }, { id: 'b', titulo: 'Sin vídeo', inicio: '1980' }] })).enlace;
  });
  await page.goto(enlace.replace('https://cronografia.github.io/', 'http://localhost:4291/') + '&vista=eje');
  await expect(page.locator('.cg-hecho[data-id="a"] .cg-hecho-fecha .cg-icono')).toBeVisible();
  await expect(page.locator('.cg-hecho[data-id="b"] .cg-icono')).toHaveCount(0);
});

test('al importar, los vídeos inventados se quitan y los reales toman su título', async ({ page }) => {
  await page.route(/youtube\.com\/oembed/, (ruta) => {
    const url = decodeURIComponent(new URL(ruta.request().url()).searchParams.get('url'));
    if (url.includes('aqz-KE-bpKQ')) ruta.fulfill({ json: { title: 'Big Buck Bunny' } });
    else ruta.fulfill({ status: 404, body: 'Not Found' });
  });
  await page.goto('./');
  await page.getByRole('button', { name: 'Hacer con IA' }).click();
  await page.locator('dialog .ap-peticion').fill('prueba');
  await page.locator('dialog textarea').last().fill('TÍTULO: Prueba\nHECHO: Real\nFECHA: 2008\nVÍDEO: https://youtu.be/aqz-KE-bpKQ\n' +
    'HECHO: Inventado\nFECHA: 2009\nVÍDEO: https://www.youtube.com/watch?v=XXXXXXXXXXX\n');
  await page.getByRole('button', { name: 'Crear la línea de tiempo' }).click();
  await expect(page.locator('.ap-informe')).toContainText('«Inventado»: el vídeo https://www.youtube.com/watch?v=XXXXXXXXXXX no existe; se ha quitado.', { timeout: 20000 });
  const hechos = await page.evaluate(async () => {
    const db = await new Promise((r) => { const q = indexedDB.open('cronografia'); q.onsuccess = () => r(q.result); });
    const lineas = await new Promise((r) => { const q = db.transaction('lineas').objectStore('lineas').getAll(); q.onsuccess = () => r(q.result); });
    return lineas[0].datos.hechos.map((h) => [h.titulo, h.video || '', h.videoTitulo || '']);
  });
  expect(hechos).toEqual([['Real', 'https://youtu.be/aqz-KE-bpKQ', 'Big Buck Bunny'], ['Inventado', '', '']]);
});

test('accesibilidad: sin fallos de axe en las pantallas principales', async ({ page }) => {
  await page.goto('./');
  await sinFallosDeAccesibilidad(page, 'portada');
  await editarCopiaDelEjemplo(page);
  await page.locator('.ap-hecho-cabeza').first().click();
  await sinFallosDeAccesibilidad(page, 'editor');
  for (const vista of ['eje&h=origen', 'presentacion&h=mendel', 'lista']) {
    await page.goto('ejemplos/ideas-evolutivas/#vista=' + vista);
    await page.waitForTimeout(800);
    await sinFallosDeAccesibilidad(page, 'visor ' + vista);
  }
  await page.goto('ejemplos/ideas-evolutivas/#vista=eje&h=origen');
  await page.locator('.cg-panel .cg-ampliar').click();
  await sinFallosDeAccesibilidad(page, 'imagen ampliada');
  await page.goto('ia/');
  await sinFallosDeAccesibilidad(page, '/ia');
});

test('el visor comparte: copiar el enlace desde el ejemplo y abrirlo', async ({ page, context, browserName }) => {
  test.skip(browserName === 'webkit', 'WebKit no deja leer el portapapeles en las pruebas');
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('ejemplos/ideas-evolutivas/#vista=eje');
  await page.getByRole('button', { name: 'Guardar o compartir' }).click();
  await expect(page.getByRole('menuitem', { name: /Copiar el enlace/ })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: /incrustarla/ })).toBeVisible();
  await page.getByRole('menuitem', { name: /Copiar el enlace/ }).click();
  await expect(page.locator('.cg-aviso')).toContainText('Enlace copiado');
  const enlace = await page.evaluate(() => navigator.clipboard.readText());
  expect(enlace).toContain('/ver/#d=');
  await page.goto(enlace.replace('https://cronografia.github.io/', 'http://localhost:4291/'));
  await expect(page.locator('.cg-hecho')).toHaveCount(36);
});

test('«Editar una copia» desde el ejemplo guarda la línea con sus imágenes', async ({ page }) => {
  await page.goto('ejemplos/ideas-evolutivas/#vista=eje');
  await page.getByRole('button', { name: 'Editar una copia' }).click();
  await expect(page.locator('.ap-raiz-editor .ap-hecho')).toHaveCount(36, { timeout: 20000 });
  const medios = await page.evaluate(async () => {
    const db = await new Promise((r) => { const q = indexedDB.open('cronografia'); q.onsuccess = () => r(q.result); });
    return new Promise((r) => { const q = db.transaction('medios').objectStore('medios').count(); q.onsuccess = () => r(q.result); });
  });
  expect(medios).toBe(36);
});

test('guardar en el disco desde la página de un enlace, con las imágenes dentro', async ({ page }, info) => {
  test.skip(info.project.name === 'movil', 'la descarga ya se prueba en escritorio');
  await page.goto('./');
  const enlace = await page.evaluate(async () => {
    const texto = await (await fetch('ejemplos/ideas-evolutivas/datos.js')).text();
    const datos = JSON.parse(texto.slice(texto.indexOf('{'), texto.lastIndexOf('}') + 1));
    datos.hechos = datos.hechos.slice(0, 3); // tres hechos, para no depender de muchas descargas
    const { crearEnlace } = await import('./app/enlace.js');
    return (await crearEnlace(datos)).enlace;
  });
  await page.goto(enlace);
  await page.getByRole('button', { name: 'Guardar o compartir' }).click();
  const [descarga] = await Promise.all([page.waitForEvent('download'), page.getByRole('menuitem', { name: /Guardar en el disco/ }).click()]);
  const ruta = info.outputPath('desde-enlace.zip');
  await descarga.saveAs(ruta);
  await page.goto('./#/');
  const [selector] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Abrir archivo' }).click()]);
  await selector.setFiles(ruta);
  await expect(page.locator('.ap-raiz-editor .ap-hecho')).toHaveCount(3, { timeout: 20000 });
});
