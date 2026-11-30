# 11. Compartir: enlace con la línea dentro, paquete e incrustar

Fecha: 2026-11-30 · Estado: aceptado

## Contexto

Sin servidor (ADR 1), una línea de tiempo se comparte llevando su contenido
consigo. Juanjo pidió todas las formas de compartir juntas en un solo botón.

## Decisión

- **Un botón «Guardar o compartir»** en el editor con, por este orden: guardar
  en el disco (el paquete .zip, también con Ctrl+S), copiar el enlace para verla
  (diciendo antes qué imágenes viajan y cuántas fotos propias se quedan fuera),
  enviarlo con el menú del dispositivo (si lo hay), copiar el código para
  incrustarla, la imagen PNG y el PDF. Se llamaba «Compartir», pero Juanjo no
  encontró dónde guardar en el disco (30-11-2026); por eso el nuevo nombre, el
  orden y el atajo.
- **Enlace:** `https://cronografia.github.io/ver/#d=` + el contenido comprimido
  con `deflate-raw` (`CompressionStream`) en base64 para direcciones. Va detrás
  de `#`, así que no llega a ningún servidor. Puede llevar el JSON de la línea o
  el texto que da una IA: la página `ver/` usa el mismo importador
  (`app/importar.js`). El visor conserva `d=` al guardar su estado en la
  dirección.
- **Imágenes en el enlace:** las de Wikimedia Commons se cambian por su
  dirección pública (`Special:FilePath/…?width=1280`); las subidas por la
  persona no caben, y se le dice cuántas quedan fuera (en el paquete sí van).
- **Incrustar:** un `iframe` con el enlace, `allowfullscreen` y `loading="lazy"`.
- **Paquete:** `index.html`, `visor.js`, `visor.css`, `estilo.css`, `datos.js` y
  `media/` (solo las imágenes que usa algún hecho). El zip se crea y se lee con el
  código de EdiMarkdown (`app/zip.js`). «Abrir archivo» abre un paquete (también
  con todo dentro de una carpeta) o la respuesta de una IA guardada en un `.txt`.
- **`estilo.css`:** cada paquete lleva uno, con un ejemplo comentado, para
  retocar el aspecto a mano. Si se ha cambiado, al abrir el paquete se guarda
  en la línea (`estiloCss`) y vuelve al paquete al descargarlo; en la vista
  previa del editor no se aplica.
- **IA que ejecuta código:** `/ia` explica cómo crear el enlace en Python y en
  JavaScript.

## Alternativas descartadas

- **Acortador o almacén en la nube**: necesitaría un servidor o un tercero que
  guardase el contenido.
- **Imágenes en base64 dentro del enlace**: lo harían inmanejable (una sola foto
  pesa más que toda una línea de texto).

## Riesgos y limitaciones

- Un enlace de 36 hechos ocupa unos 10 500 caracteres. Los navegadores lo
  aceptan, pero algún programa de mensajería podría cortarlo; la app avisa por
  encima de 60 000 y entonces conviene compartir el paquete.

## Validación

30-11-2026, Chromium, Firefox y WebKit: el ejemplo (36 hechos, 19 imágenes)
genera un paquete de 1,1 MB que, descomprimido, se abre desde el disco
(`file://`) con todo, en escritorio y móvil; el enlace se abre con los 36 hechos
y las imágenes de Commons, y «Editar una copia» lo pasa al editor; el zip se
vuelve a abrir con sus 19 imágenes. Un enlace creado en Python con el texto de
una IA se abre con sus 16 hechos.
