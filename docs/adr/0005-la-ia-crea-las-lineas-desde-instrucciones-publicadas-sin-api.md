# 5. La IA crea las líneas desde instrucciones publicadas, sin API

Fecha: 2026-11-30 · Estado: aceptado

## Contexto

Juanjo quiere pedir a cualquier IA «una línea de tiempo sobre las ideas
evolutivas» sin saber nada del formato, y también que un agente con acceso a sus
archivos la haga sin copiar y pegar. Descartó un skill porque se carga en cada
sesión y propuso un botón que copie la dirección de unas instrucciones mínimas
publicadas en GitHub.

## Decisión

- Botón «Hacer con IA» (en la portada) y «Añadir con IA» (en el editor, para
  ampliar una línea). Antes de copiar, la persona escribe lo que quiere (el tema
  y lo que pediría a la IA, por ejemplo el curso o el número de hechos; lo pidió
  Juanjo el 30-11-2026), y el botón copia «Lee https://cronografia.github.io/ia
  y hazme una línea de tiempo sobre: …» con su texto. Para las IA que no abren
  páginas, «Copiar las instrucciones completas» copia el texto de /ia con la
  petición al final.
- La página `/ia` explica el formato y qué entregar según lo que la IA pueda
  hacer: un agente con archivos monta el paquete y lo abre; un chat que ejecuta
  código da el enlace o el zip; un chat sin código da el texto, que se pega con
  «Crear la línea de tiempo» (tras pegarla en «Pega aquí la respuesta de la IA»).
- La respuesta es un bloque de texto con claves (`TÍTULO:`, `HECHO:`,
  `FECHA:`…), más robusto que el JSON cuando lo escribe un chat; también se
  acepta el JSON del formato. El importador (`app/importar.js`) es tolerante:
  quita bloques de código, negritas y viñetas, entiende fechas escritas de otras
  formas («350 a. C.», «hacia 1500», «hace 65 millones de años», «24/11/1859»,
  «siglo XIX») y dice qué no ha podido leer. Las imágenes las busca la
  aplicación en Wikimedia Commons a partir de lo que sugiera la IA
  ([ADR 10](0010-las-imagenes-se-buscan-en-wikimedia-commons-desde-el-navegador.md)). Los hechos
  sin fuente se marcan.

## Alternativas descartadas

- **API de un proveedor de IA**: con la clave de Juanjo sería un gasto
  recurrente; con la de cada usuario, un paso que el profesorado corriente no
  dará.
- **Formulario con tema, nivel y número de hechos**: Juanjo no conoce esos datos
  de antemano; los decide la IA.
- **Skill para los agentes**: ocupa contexto en cada sesión y solo sirve en su
  equipo.
- **Conector MCP**: exige un servidor.

## Consecuencias

- La página `/ia` es parte del producto: cambia con el formato y va en los cinco
  idiomas.
