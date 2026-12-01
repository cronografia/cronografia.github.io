# Evaluación VCER de Cronografía

Rúbrica VCER: Recomendable (90 %)

Versión evaluada: https://cronografia.github.io, commit 16b04ab del repositorio cronografia/cronografia.github.io (sin etiqueta de versión), 1 de diciembre de 2026.

Cumple lo esencial de la guía y puede utilizarse o publicarse; las mejoras propuestas lo completan.

| Punto | Puntos | Justificación |
|---|---|---|
| 1. Contenido | 2 | El ejemplo («Las ideas evolutivas», 36 hechos) lo revisó un agente experto independiente, que encontró 18 imprecisiones (los pinzones de Darwin, la autoría de la endosimbiosis, la definición de especie de Mayr, el genoma «completo» en 2003…), todas corregidas antes de publicarlo; no se detectan errores en la versión evaluada. Conviene que una persona revise las fechas con día exacto. Las líneas que hagan otras personas o una IA son responsabilidad de quien las hace: la aplicación marca los hechos sin fecha o sin fuente. |
| 2. Datos personales | 2 | No pide datos de nadie. Lo que se edita se guarda solo en el navegador (IndexedDB) y sale en un paquete o un enlace que decide la persona. Sin analítica ni contadores. El semáforo de privacidad del anexo I del INTEF da verde a la portada, al ejemplo y a dos enlaces compartidos (uno con imágenes de Wikimedia Commons). |
| 3. Entender qué hace | 2 | Editor y visor de líneas de tiempo que guarda en el navegador y solo se comunica con Wikimedia Commons cuando se buscan imágenes; los enlaces llevan el contenido en la propia dirección (tras «#», no llega a ningún servidor). Lo que declara la portada («se guardan solo en tu navegador», «sin cuentas ni servidores») coincide con el código. |
| 4. Dependencias | 2 | Direcciones externas: commons.wikimedia.org/w/api.php (buscar imágenes, al pulsar «Buscar en Wikimedia Commons» o al importar lo que da una IA), upload.wikimedia.org (descargar la imagen elegida, que se guarda dentro de la línea) y commons.wikimedia.org/wiki/Special:FilePath (las imágenes de Commons de un enlace compartido); enlaces que solo se abren al pulsarlos (Wikipedia y DOI en las fuentes, bilateria.org, GitHub, Creative Commons). Sin bibliotecas ni tipografías de fuera. Están anotadas en los ADR 10 y 11. Descargado y sin internet, el paquete se ve entero con sus imágenes; en un enlace compartido abierto sin internet faltarían las imágenes de Commons. |
| 5. Accesibilidad | 1 | axe-core 4.10 en Chromium (escritorio y móvil, temas claro y oscuro), sobre la portada, el editor con un hecho abierto y sus cuatro pestañas, el visor (eje con ficha, presentación y lista) y /ia: un textarea sin rótulo en el editor, nombres accesibles de las tarjetas y de los botones de pasar que no coinciden con el texto visible, contraste insuficiente de la fecha en la presentación, atributos ARIA mal usados en los botones «Editar / Ver» del móvil, y bloques de código de /ia que no se recorren con el teclado. Recorrido con el tabulador: todo se alcanza y se usa (las tarjetas se abren con Intro y se cierran con Escape, volviendo el foco). Se adapta a pantallas estrechas. |
| 6. Material ajeno | 2 | 19 imágenes de Wikimedia Commons en el ejemplo, cada una con autoría, licencia (dominio público, CC BY, CC BY-SA, CC BY 4.0) y enlace a su página, en los datos y en el panel de créditos; iconos de Lucide (licencia ISC), acreditados en el panel de información y en el README; el lector y escritor de zip vienen de EdiMarkdown, del mismo autor y licencia, con la procedencia en el archivo. Tipografías del sistema. |
| 7. Rastro | 2 | Doce ADR en docs/adr con el contexto, las alternativas descartadas y la evidencia de cada decisión. |
| 8. Uso de IA | 2 | El pie de la portada y el panel de información dicen que está programado en diálogo con asistentes de IA (nivel 4 del MIAE) y que el autor decide, prueba cada cambio y corrige. |
| 9. Licencia | 1 | Autoría enlazada y licencias visibles en el pie (código AGPL v3, contenidos CC BY-SA 4.0) y archivos LICENSE y LICENSE-contenido.md; pero en el pie, «AGPL v3» enlaza al repositorio y no al texto de la licencia, y «CC BY-SA 4.0» no lleva enlace. |
| 10. Reutilización | 2 | Código completo en GitHub, sin comprimir, comentado en castellano, con README, AGENTS.md (indicaciones para modificarlo) y la especificación del formato. |

Mejoras que más subirían la puntuación:

1. Corregir los cinco fallos de accesibilidad que señala axe-core (punto 5).
2. Enlazar en el pie las licencias a sus textos (punto 9).
3. Añadir el aviso de licencia ISC de Lucide en el repositorio, junto a los iconos.

## Reevaluación tras las correcciones

Versión 1.0.0 (etiqueta v1.0.0), 1 de diciembre de 2026: se corrigieron los fallos de accesibilidad (axe-core sin ningún fallo en las mismas pantallas, en escritorio y móvil) y el pie enlaza ya los textos de las licencias. Puntos 5 y 9: 2. Resultado: Recomendable (100 %).
