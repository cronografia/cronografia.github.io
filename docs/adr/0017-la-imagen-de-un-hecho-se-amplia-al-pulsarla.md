# 17. La imagen de un hecho se amplía al pulsarla

Fecha: 2026-12-13 · Estado: aceptado

## Contexto

En la ficha de un hecho la imagen mide como mucho 300 px de alto (220 en el móvil), y en
la presentación, algo más de la mitad de la pantalla. Para leer los detalles de una imagen
(los rótulos de un dibujo, por ejemplo) no había forma de verla más grande. Juanjo lo pidió
al ver «La prueba de la célula» en Cronografía.

## Decisión

- La imagen de la ficha y la de la presentación son un botón («Ver la imagen más grande»,
  en los cinco idiomas). Al pulsarlo, la imagen crece desde su sitio hasta ocupar la
  pantalla, sobre un velo oscuro, como en «La prueba de la célula», que fue el modelo.
- Se cierra con Escape, con la × o con un clic fuera de la imagen, y vuelve a su sitio.
  Escape cierra solo la ampliación: la ficha o la presentación siguen abiertas.
- No se estira más del doble de su tamaño real, para que no se vea borrosa.
- La ampliación se crea dentro de la raíz del visor, no en `body`: así se ve también en
  pantalla completa, que muestra solo la raíz.
- Un solo escuchador por delegación en la raíz (`.cg-ampliar`), porque la ficha se
  vuelve a pintar cada vez que se abre un hecho.
- El velo y el fondo de la imagen son variables (`--cg-lupa-velo`, `--cg-lupa-fondo-img`),
  como el resto de colores (ADR 7).
- Las tarjetas del eje y de la lista no amplían su miniatura: al pulsarlas se abre la ficha,
  y desde allí se amplía.

## Alternativas descartadas

- Abrir la imagen en otra pestaña: saca de la línea y no funciona igual dentro de un
  paquete abierto desde el disco.
- Una librería de galería: el visor no lleva dependencias (ADR 2).
- Pasar de una imagen a otra con flechas dentro de la ampliación: las flechas ya mueven
  entre hechos en la presentación; se puede añadir si hace falta.

## Consecuencias

Los enlaces y el ejemplo lo tienen al publicarse. Los paquetes zip descargados antes llevan
su propio visor y no lo tienen hasta volver a descargarlos.

## Evidencia

Prueba de navegador «la imagen de un hecho se amplía al pulsarla y Escape solo cierra la
ampliación» (`pruebas/navegador/cronografia.spec.mjs`), y la de accesibilidad con la
imagen ampliada.

## Riesgos y limitaciones

- Una imagen muy pequeña se ve como mucho al doble: no llega a llenar la pantalla.

## Validación

El 13-12-2026, las pruebas de navegador en Chromium, Firefox, WebKit y móvil, y `probar-web`
en los tres motores, escritorio y móvil, temas claro y oscuro.
