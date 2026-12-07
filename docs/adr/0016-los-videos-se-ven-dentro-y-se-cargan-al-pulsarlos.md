# 16. Los vídeos se ven dentro de la línea y se cargan al pulsarlos

Fecha: 2026-12-01 · Estado: aceptado

## Contexto

Hasta la 1.5.0 el vídeo de un hecho era un enlace que se abría en otra página:
una regla de `AGENTS.md` del primer paso («los vídeos se enlazan, no se
incrustan»), sin ADR que la razonara, para que el visor no cargase servicios de
terceros. El 01-12-2026 Juanjo pidió que toda línea hecha con IA lleve imágenes
«y si es posible vídeos», y eligió verlos dentro de la línea, cargados al
pulsarlos. Las IA, además, inventan direcciones de vídeos si no buscan en
internet.

## Decisión

- **Dentro, al pulsar.** Si el vídeo es de YouTube, Vimeo, Internet Archive,
  Wikimedia Commons o RTVE, la ficha y la presentación muestran un recuadro con
  un botón, el título y la web de origen («No se carga nada de allí hasta que lo
  pulses»). Al pulsarlo se cambia por el reproductor de esa web (`iframe`). Hasta
  entonces no se pide nada a esa web, tampoco la miniatura. Debajo queda siempre
  «Ver en …» para abrirlo allí (por si su autor no deja incrustarlo). Los de
  otras webs siguen siendo un enlace.
- **Reproductores:** YouTube, por `youtube-nocookie.com`; Vimeo, con `dnt=1`;
  Internet Archive, `archive.org/embed/…`; Commons, `?embedplayer=yes` (su
  reproductor convierte el vídeo para Safari); RTVE, `rtve.es/drmn/embed/video/…`.
- **Comprobar al importar.** Al importar lo que da una IA (pegar la respuesta,
  «Añadir con IA», «Abrir archivo» o «Editar una copia»), `app/videos.js`
  pregunta a la web de origen si cada vídeo existe y cómo se titula. Los que no
  existen se quitan, con un aviso; el título se guarda en `videoTitulo`. Si no se
  puede saber (sin conexión), el vídeo se deja.
- **La página de un enlace no comprueba nada:** si lo hiciera, cada persona que
  abriese el enlace avisaría a esas webs antes de pulsar. Un vídeo inventado se
  ve allí como un recuadro que, al pulsarlo, muestra el error de su web.
- **Se ve cuáles llevan vídeo** (07-12-2026; Juanjo: «no se ve cuales llevan videos
  y cuales no»): un triángulo en la esquina de la miniatura, en el eje y en la
  lista; sin miniatura, junto a la fecha; en la tira de la presentación, delante
  del título. Quien usa un lector de pantalla oye «con vídeo». La imagen PNG y la
  hoja impresa no lo llevan, porque allí no se puede pulsar.
- `/ia` pide un vídeo cuando haya uno que muestre el hecho, solo con la dirección
  comprobada y de una fuente fiable.

## Alternativas descartadas

- **Seguir enlazando:** no deja ver el vídeo en la presentación, que es donde
  más se usa en clase.
- **Incrustar desde el principio:** cada visita avisaría a YouTube o a RTVE
  aunque nadie viese el vídeo.
- **Buscar los vídeos solos, como las imágenes:** en Commons hay pocos vídeos
  libres y la búsqueda acierta poco (01-12-2026: «Adolfo Suárez» da despegues del
  aeropuerto; «Constitución española 1978», nada; «23-F 1981», un transbordador
  espacial).

## Consecuencias

- Al pulsar, la web de origen recibe la visita como en cualquier vídeo
  incrustado: RTVE carga su analítica de Adobe; YouTube, sin cookies, la suya.
- En un paquete abierto desde el disco (`file://`), YouTube no deja incrustar
  (pide saber desde qué web se incrusta y responde con su error 153). Allí, los
  de YouTube se quedan en «Ver en YouTube»; los de Commons sí se ven dentro.
- Una web nueva es una línea en `videoIncrustado` (visor) y otra en
  `webDelVideo` y `comprobarVideo` (`app/videos.js`).

## Evidencia

- 01-12-2026: un vídeo de cada una de YouTube, RTVE, Internet Archive y Commons
  se reproduce incrustado en Chromium, Firefox y WebKit; ninguna lo impide en
  sus cabeceras (`X-Frame-Options`, `frame-ancestors`).
- Las cinco webs dejan comprobar desde el navegador (CORS) si un vídeo existe:
  oEmbed de YouTube (`404` si no existe) y de Vimeo (`404`), `archive.org/metadata`
  (`{}` si no existe), la API de Commons (`missing`) y `rtve.es/api/videos/<id>.json`
  (`404`).

- 01-12-2026, el ejemplo abierto desde el disco en Chromium y Firefox: el vídeo
  de YouTube incrustado muestra el error 153; el de Commons se reproduce.
- En el WebKit de Playwright para Linux, Internet Archive y Vimeo se quedan en
  blanco al pulsar: sirven MP4 (H.264), que esa versión de WebKit no trae. Safari
  sí lo reproduce, pero no se ha podido comprobar en un Safari de verdad.

## Validación

Pruebas automáticas (Chromium, Firefox, WebKit y móvil): el visor no pide nada a
YouTube hasta pulsar, y al pulsar carga `youtube-nocookie.com`; al importar, un
vídeo inventado se quita con su aviso y uno real toma su título.
