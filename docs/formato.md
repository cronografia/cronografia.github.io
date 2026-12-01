# Formato de los datos de Cronografía (versión 1)

Una línea de tiempo es un objeto JSON. Dentro de un paquete va en `datos.js`,
asignado a `window.CRONOGRAFIA`:

```js
window.CRONOGRAFIA = { "formato": "cronografia", "version": 1, … };
```

Va en un `.js` y no en un `.json` porque el paquete se abre desde el disco, y ahí
los navegadores no dejan leer un `.json` suelto pero sí cargar un script
([ADR 2](adr/0002-el-paquete-es-un-zip-que-se-abre-solo-con-el-visor-dentro.md)).
La aplicación lee el mismo archivo quitándole esa primera asignación.

## Paquete

```
nombre.zip
├── index.html   visor (plantilla `PLANTILLA` de visor/visor.js)
├── visor.js
├── visor.css
├── datos.js     la línea de tiempo
└── media/       imágenes reducidas (WebP o JPEG)
```

## Campos generales

| Campo | Obligatorio | Qué es |
|---|---|---|
| `formato` | sí | Siempre `"cronografia"`. Identifica el paquete. |
| `version` | sí | Versión del formato. Ahora, `1`. |
| `idioma` | no | `es`, `ca`, `gl`, `eu` o `en`. Es el idioma del contenido y del visor ([ADR 4](adr/0004-el-visor-habla-el-idioma-del-contenido.md)). De serie, `es`. |
| `titulo` | sí | Título de la línea. |
| `descripcion` | no | Una o dos frases. |
| `autoria` | no | Quién la ha hecho. |
| `licencia` | no | Licencia del contenido, por ejemplo `"CC BY-SA 4.0"`. |
| `vistaInicial` | no | `{ "desde": fecha, "hasta": fecha }`: lo que se ve al abrir. Si falta, se ve toda la línea. |
| `estilo` | no | Aspecto: `{ "base", "colores", "fuente", "esquinas" }` (ver abajo). |
| `carriles` | no | Temas en los que se reparten los hechos (filas del eje). |
| `eras` | no | Periodos de fondo (bandas con nombre). |
| `hechos` | sí | Lista de hechos. |

## Fechas

Se escriben como texto, como los historiadores
([ADR 3](adr/0003-las-fechas-se-escriben-como-los-historiadores-y-se-calculan-en-anos-astronomicos.md)):

| Texto | Significa |
|---|---|
| `"1859"` | el año 1859 |
| `"1859-11"` | noviembre de 1859 |
| `"1859-11-24"` | el 24 de noviembre de 1859 |
| `"-350"` | el año 350 a. C. (no hay año 0) |
| `"-65000000"` | hace unos 65 millones de años |
| `"1969-07-20T20:17:40Z"` | 20 de julio de 1969, 20:17:40 en hora universal |
| `"2004-03-11T07:37+01:00"` | 11 de marzo de 2004, 7:37 en la hora del lugar (UTC+1) |
| `"1969-07-20T20:17"` | 20 de julio de 1969, 20:17, sin huso (se coloca como UTC y se muestra sin huso) |

La precisión es la que se escribe: un hecho de `"1859"` ocupa todo el año, y
uno con hora, ese minuto o ese segundo. Calendario gregoriano (proléptico antes
de 1582). La hora se guarda como se escribió (hora del lugar y su huso), por
dentro se pasa a UTC y se muestra con la hora del lugar y su huso.

## Carril

```json
{ "id": "ideas", "nombre": "Ideas y teorías", "color": "#3b82f6" }
```

`color` es opcional; si falta, se toma de una paleta.

## Era

```json
{ "id": "antes", "nombre": "Antes de Darwin", "inicio": "-400", "fin": "1859-11-24" }
```

Sin `fin`, llega hasta hoy. `color` es opcional.

## Hecho

| Campo | Obligatorio | Qué es |
|---|---|---|
| `id` | no | Identificador para el enlace directo (`#h=id`). Si falta, se genera. |
| `titulo` | sí | Título corto. |
| `inicio` | sí | Fecha. |
| `fin` | no | Fecha de fin: lo convierte en periodo. |
| `aprox` | no | `true` si la fecha es aproximada («hacia…»). |
| `carril` | no | `id` del carril. |
| `importancia` | no | 1, 2 o 3 (de serie, 2). Al alejarse, se ocultan antes los menos importantes. |
| `texto` | no | Texto con formato mínimo: párrafos separados por una línea en blanco, `**negrita**`, `*cursiva*` y `[enlace](https://…)`. |
| `imagen` | no | `{ "src", "alt", "autor", "licencia", "fuente" }`. `src` es `media/archivo.webp` o una dirección `https://`; `fuente`, la página original (Wikimedia Commons). |
| `video` | no | Dirección del vídeo. Los de YouTube, Vimeo, Internet Archive, Wikimedia Commons y RTVE se ven dentro, al pulsarlos; los demás se abren aparte (ADR 16). |
| `videoTitulo` | no | Título del vídeo, que la aplicación toma de su web al importar. Los visores anteriores a la 1.6.0 lo ignoran. |
| `fuentes` | no | Lista de `{ "titulo", "url" }`. |

Un hecho con una fecha que no se puede leer no se muestra.

## Estilo

```json
{ "base": "pergamino", "colores": { "acento": "#9a4519" }, "fuente": "serif", "esquinas": "suaves" }
```

| Campo | Valores |
|---|---|
| `base` | `claro` (de serie; sigue el tema del sistema), `pizarra`, `pergamino`, `cuaderno`, `contraste` |
| `colores` | `fondo`, `superficie` (tarjetas), `texto`, `acento`: colores `#rrggbb` que sustituyen a los del estilo |
| `fuente` | `sans`, `serif`, `redondeada`, `mono` |
| `esquinas` | `rectas`, `suaves`, `redondas` |
| `transicion` | cómo se pasa de una diapositiva a otra: `deslizar` (de serie), `fundido`, `acercar`, `ninguna` |

Todo es voluntario ([ADR 7](adr/0007-los-estilos-son-juegos-de-variables-con-retoques-encima.md)).

## Estado en la dirección

El visor guarda en la dirección la vista, la zona visible y el hecho abierto:
`#vista=eje&ver=1700.0000,2030.0000&h=origen`. Un enlace con `#h=origen` abre
ese hecho y lo resalta.
