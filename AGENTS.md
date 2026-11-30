# Cronografía: instrucciones para agentes

Vale para cualquier asistente. `CLAUDE.md` y `GEMINI.md` remiten aquí.

Aplicación web para hacer líneas de tiempo, sin servidor. Se construye por
pasos acordados con Juanjo:

1. Formato y visor (eje, presentación y lista), con un ejemplo. **Hecho y publicado.**
2. Editor (a mano y para retocar lo que haga una IA), con estilos de serie y retoques. **Hecho.**
3. Paquete zip y compartir (ADR 11 y 12). **Hecho:** enlace (`ver/#d=`), paquete, incrustar, «Abrir archivo», `estilo.css`, imagen PNG del eje e impresión a PDF.
4. «Hacer con IA» (ADR 5 y 10). **Hecho antes que el paso 3, a petición de
   Juanjo**: petición escrita por la persona, frase copiada con la dirección de
   `/ia`, «Pegar respuesta de la IA», importador tolerante (`app/importar.js`)
   e imágenes de Wikimedia Commons (`app/commons.js`). Un chat con código crea
   también el enlace (`/ia`, sección 7).
5. Idiomas, accesibilidad, pruebas automáticas y publicación.

## Piezas

- `visor/`: el visor (script clásico) y su CSS; va dentro de cada paquete.
- `app/`: la aplicación (módulos ES): `app.js` (inicio y editor),
  `almacen.js` (IndexedDB), `imagenes.js` (reducir imágenes), `importar.js`
  (lee lo que da la IA), `commons.js` (Wikimedia Commons), `paquete.js` y
  `zip.js` (el paquete; el zip viene de EdiMarkdown), `enlace.js` (el enlace),
  `textos.js`
  (de momento solo en castellano; se traduce en el paso 5), `app.css`.
- `index.html`: la aplicación. El ejemplo se ve en `ejemplos/ideas-evolutivas/`.
- `ver/`: la página de los enlaces (`#d=`), con «Editar una copia».
- `ia/index.html`: las instrucciones que lee la IA. Es parte del producto:
  si cambia el formato o el importador, se cambia a la vez.

## Reglas

- **Sin servidor y sin recoger datos.** Nada de analítica ni de servicios de
  terceros en el visor; los vídeos se enlazan, no se incrustan.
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
  textos del visor están en `TEXTOS`, en `visor.js`.
- **Estilos por variables:** todo color y medida del visor es una variable
  `--cg-…` en `visor.css` (ADR 7).
- **La vista previa del editor es el visor de verdad** (`enDireccion: false`,
  `resolverMedia`, `actualizar`, `mostrar`): no hay un segundo dibujo.
- **Imágenes en IndexedDB como bytes**, no como Blob (ADR 9).
- **El contenido de un ejemplo lo valida un agente experto independiente**
  antes de darlo por bueno; las imágenes, solo de Wikimedia Commons con
  licencia libre, autoría y enlace.
- Tras tocar el visor: `node herramientas/actualizar-ejemplos.mjs` (copia el
  visor a los ejemplos) y probar con `probar-web` en Chromium, Firefox y
  WebKit, escritorio y móvil, temas claro y oscuro.

## Probar

```bash
python3 -m http.server 8766        # http://localhost:8766/
probar-web "http://localhost:8766/#vista=presentacion&h=origen" -d escritorio,movil -t ambos
```

Direcciones útiles: `#vista=eje`, `#vista=presentacion`, `#vista=lista`,
`#h=<id>` (abre un hecho).
