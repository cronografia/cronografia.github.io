# 7. Los estilos son juegos de variables, con retoques encima

Fecha: 2026-11-30 · Estado: aceptado

## Contexto

Juanjo preguntó si habría varios estilos y si se podría editar el propio, y
aprobó incluir en el núcleo estilos de serie y el retoque en el editor.

## Decisión

- Todo color y medida del visor es una variable CSS `--cg-…`. Un estilo de serie
  es un juego de valores: `claro` (sigue el tema claro u oscuro del sistema),
  `pizarra`, `pergamino`, `cuaderno` y `contraste` (alto contraste), con colores
  fijos.
- Los retoques (`fondo`, `superficie` —las tarjetas—, `texto`, `acento`,
  `fuente` y `esquinas`) se escriben en el propio elemento, encima del estilo de
  serie, y las líneas y tonos suaves se derivan de ellos con `color-mix`.
- Se guardan en `datos.estilo` (`docs/formato.md`), así que viajan en el
  paquete y en el enlace.
- Las tipografías son pilas de fuentes del sistema (sin remates, con remates,
  redondeada y monoespaciada), que no añaden peso ni dependen de internet.
- Con un estilo fijo o con colores propios, el botón de tema claro u oscuro
  desaparece: los colores los ha decidido el autor.

## Alternativas descartadas

- **Fuentes web incrustadas**: el mismo aspecto en todas partes, pero de 50 a
  100 KB por fuente en cada paquete. Queda para más adelante si se pide.
- **Hoja de estilo propia (`estilo.css`) ya en este paso**: se hará con el
  paquete (paso 3).

## Consecuencias

- Cambiar el aspecto no exige tocar el código: basta un juego de variables.
- Las fuentes del sistema se ven algo distintas en cada equipo.
