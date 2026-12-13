# 18. Cada línea se ve o se edita, con dos botones

Fecha: 2026-12-13 · Estado: aceptado

## Contexto

En «Tus líneas de tiempo», al pulsar una línea se abría siempre el editor. Para verla
como la verá quien la abra había que mirar la vista previa, al lado de los campos, o
compartirla y abrir el enlace. Juanjo pidió un botón para editar y otro para ver en cada
línea, un botón de vista en el editor y uno para editar en la vista.

## Decisión

- Ruta nueva `#/ver/<id>`: la línea entera con el visor, a toda la pantalla, con las
  imágenes guardadas en el navegador. En su cabecera, una flecha para volver a «Tus líneas
  de tiempo», el botón «Editar» y «Guardar o compartir», con el mismo menú que el
  editor (una sola pieza, `Compartir`, en `app/app.js`; se añadió en la 1.8.1 a petición
  de Juanjo).
- Cada tarjeta de la portada tiene dos botones, «Ver» y «Editar». El título deja de ser un
  enlace: un enlace que hiciera lo mismo que uno de los botones sobraría.
- En el editor, un botón «Ver» en la barra de arriba, junto a «Guardar o compartir». En el
  móvil no se pone, porque allí ya están «Editar» y «Ver» abajo de la barra, que pasan de
  los campos a la vista previa.
- Al pasar de una a otra se conserva dónde se estaba: la vista (eje, presentación o
  lista), la zona y el hecho abierto, que en el editor queda seleccionado. Se guarda en
  `localStorage`, en el mismo registro del editor (`cronografia-editor-<id>`).
- Antes de salir del editor se espera a que termine de guardarse (`cerrar()` es
  asíncrono), para que la vista lea lo último que se escribió.
- El visor admite en `botones` un icono y la opción `alPrincipio` (delante del título),
  para la flecha de volver; los botones de antes siguen igual.

## Alternativas descartadas

- Abrir la vista con el enlace de compartir (`ver/#d=`): no lleva las fotos subidas desde
  el equipo y crea una copia, no la línea guardada.
- Quitar en el móvil el «Ver» de abajo y usar la ruta nueva: cambia una forma de trabajar
  que nadie pidió cambiar.

## Consecuencias

Desde la portada, ver una línea ya no exige entrar en el editor. La vista y el editor son
dos pantallas de la misma línea guardada; no hay copias.

## Evidencia

Prueba de navegador «cada línea se puede ver entera o editar, y se pasa de una cosa a la
otra» (`pruebas/navegador/cronografia.spec.mjs`).

## Validación

El 13-12-2026, las pruebas de navegador en Chromium, Firefox, WebKit y móvil, y
`probar-web` de la portada, la vista y el editor en los tres motores, escritorio y móvil,
temas claro y oscuro.
