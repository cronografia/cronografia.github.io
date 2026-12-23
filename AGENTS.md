# Cronografía: instrucciones para agentes

Vale para cualquier asistente. `CLAUDE.md` y `GEMINI.md` remiten aquí.

Aplicación web para hacer líneas de tiempo, sin servidor. Se construye por
pasos acordados con Juanjo:

1. Formato y visor (eje, presentación y lista), con un ejemplo. **Hecho y publicado.**
2. Editor (a mano y para retocar lo que haga una IA), con estilos de serie y retoques. **Hecho.**
3. Paquete zip y compartir (ADR 11 y 12). **Hecho:** enlace (`ver/#d=`), paquete, incrustar, «Abrir archivo», `estilo.css`, imagen PNG del eje e impresión a PDF.
4. «Hacer con IA» (ADR 5 y 10). **Hecho antes que el paso 3, a petición de
   Juanjo**: petición escrita por la persona, frase copiada con la dirección de
   `/ia`, pegar la respuesta («Crear la línea de tiempo»), importador tolerante (`app/importar.js`)
   e imágenes de Wikimedia Commons (`app/commons.js`). Un chat con código crea
   también el enlace (`/ia`, sección 7).
5. Idiomas, accesibilidad, pruebas automáticas, sin conexión y versión 1.0.0 (ADR 13-15). **Hecho el 01-12-2026.**

## Piezas

- `visor/`: el visor (script clásico) y su CSS; va dentro de cada paquete.
- `app/`: la aplicación (módulos ES): `app.js` (inicio y editor),
  `almacen.js` (IndexedDB), `imagenes.js` (reducir imágenes), `importar.js`
  (lee lo que da la IA), `commons.js` (Wikimedia Commons), `paquete.js` y
  `zip.js` (el paquete; el zip viene de EdiMarkdown), `enlace.js` (el enlace),
  `textos.js` (elige el idioma) y `textos/<idioma>.js` (los textos), `app.css`.
- `sw.js` (generado), `manifest.webmanifest` e `iconos/`: instalable y sin conexión.
- `pruebas/unidad/` (node:test) y `pruebas/navegador/` (Playwright), y
  `.github/workflows/pruebas.yml`.
- `index.html`: la aplicación. El ejemplo se ve en `ejemplos/ideas-evolutivas/`.
  Rutas: `#/` (tus líneas), `#/ver/<id>` (la línea entera, con «Editar») y
  `#/editar/<id>` (el editor, con «Ver») (ADR 18).
- `ver/`: la página de los enlaces (`#d=`), con «Editar una copia».
- `ayuda/` y `ayuda/<idioma>/`: la ayuda para quien empieza, con capturas numeradas
  de cada idioma; se rehacen con `herramientas/capturas-ayuda.cjs` y
  `herramientas/numerar-capturas.py` (ver `herramientas/LEEME-capturas.md`). Si
  cambia la interfaz, se rehacen las capturas y se repasa el texto de los cinco.
- `ia/index.html`: las instrucciones que lee la IA. Es parte del producto:
  si cambia el formato o el importador, se cambia a la vez.

## Reglas

- **Sin servidor y sin recoger datos.** Nada de analítica ni de servicios de
  terceros en el visor. Los vídeos de YouTube, Vimeo, Internet Archive, Commons
  y RTVE se incrustan, pero solo se carga su reproductor cuando la persona los
  pulsa (ADR 16); los demás se enlazan. Lo que tenga que consultar otra web
  (buscar imágenes, comprobar vídeos) va en la aplicación o en `ver/`, no en el
  visor.
- **El visor (`visor/visor.js`) es un script clásico**, sin módulos ni
  dependencias, porque se abre desde `file://` dentro del paquete (ADR 2). No
  le añadas `import`, `fetch` de archivos locales ni librerías.
- **Compatibilidad hacia atrás.** Cada paquete lleva su propio visor; un
  visor nuevo tiene que seguir leyendo los datos de versiones anteriores del
  formato (`docs/formato.md`). Si el formato cambia, sube `version` y
  documenta la conversión.
- **Fechas:** ver ADR 3. En los datos, años históricos (`-350` = 350 a. C.);
  por dentro, años astronómicos decimales. Horas opcionales con su huso
  (`1969-07-20T20:17:40Z`, `2004-03-11T07:37+01:00`): en UTC por dentro y
  mostradas con la hora del lugar y su huso. Si cambia el formato de fechas,
  cambian a la vez `visor.js` (`leerFecha`), `app/importar.js`
  (`normalizarFecha`), el campo de fecha del editor y `/ia`.
- **Cinco idiomas** (es, ca, gl, eu, en) en todo lo que ve el lector. Los
  textos del visor están en `TEXTOS`, en `visor.js`; los de la aplicación, en
  `app/textos/<idioma>.js`; las instrucciones para la IA, en `ia/` y `ia/<idioma>/`.
  Un texto nuevo se añade en los cinco a la vez (ADR 13).
- **Tras cambiar cualquier archivo de la aplicación**: `node herramientas/actualizar-sw.mjs`
  (si no, `npm run comprobar` falla) y, si se tocó el visor,
  `node herramientas/actualizar-ejemplos.mjs`.
- **Versión**: `VERSION` en `visor/visor.js` y `version` en `package.json`, a la
  vez, con su entrada en `CHANGELOG.md` y la etiqueta `vX.Y.Z`.
- **Estilos por variables:** todo color y medida del visor es una variable
  `--cg-…` en `visor.css` (ADR 7).
- **La vista previa del editor es el visor de verdad** (`enDireccion: false`,
  `resolverMedia`, `actualizar`, `mostrar`): no hay un segundo dibujo.
- `google0f64171555c8a8ac.html` verifica la web en Google Search Console: si se borra, se pierde el acceso a sus datos.
- **Imágenes en IndexedDB como bytes**, no como Blob (ADR 9).
- **El contenido de un ejemplo lo valida un agente experto independiente**
  antes de darlo por bueno; las imágenes, solo de Wikimedia Commons con
  licencia libre, autoría y enlace.
- Tras tocar el visor: `node herramientas/actualizar-ejemplos.mjs` (copia el
  visor a los ejemplos) y probar con `probar-web` en Chromium, Firefox y
  WebKit, escritorio y móvil, temas claro y oscuro.

## Probar

```bash
npm ci                             # una vez (no instala navegadores)
npm run comprobar && npm test      # sintaxis, sw.js y pruebas sin navegador
npx playwright test                # en Chromium, Firefox, WebKit y móvil (puerto 4291)
python3 -m http.server 8766        # http://localhost:8766/
probar-web "http://localhost:8766/#vista=presentacion&h=origen" -d escritorio,movil -t ambos
```

Direcciones útiles: `#vista=eje`, `#vista=presentacion`, `#vista=lista`,
`#h=<id>` (abre un hecho).
