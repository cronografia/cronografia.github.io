/* SPDX-License-Identifier: AGPL-3.0-or-later */
/*
 * Cronografía · visor de líneas de tiempo.
 *
 * Este archivo va dentro de cada paquete y también lo usa la aplicación.
 * Está escrito como script clásico (sin módulos) porque el paquete tiene que
 * abrirse con doble clic desde el disco (file://), donde Chrome no carga
 * módulos ni deja leer archivos .json sueltos (ADR 2).
 *
 * Uso:  Cronografia.montar(elemento, window.CRONOGRAFIA)
 */
(function () {
  'use strict';

  var VERSION = '1.8.2';
  // Dónde está este archivo: de ahí salen visor.css y estilo.css al hacer un paquete.
  var SCRIPT_VISOR = (document.currentScript && document.currentScript.src) || '';
  var WEB = 'https://cronografia.github.io/';

  /* ======================================================================
   * Textos de la interfaz del visor, en los cinco idiomas.
   * El visor habla el idioma del contenido (campo «idioma» de los datos),
   * para que fechas, botones y texto no se mezclen (ADR 4).
   * ==================================================================== */
  var TEXTOS = {
    es: {
      locale: 'es-ES', eje: 'Eje', presentacion: 'Presentación', lista: 'Lista',
      verTodo: 'Ver toda la línea', acercar: 'Acercar', alejar: 'Alejar',
      cerrar: 'Cerrar', ampliarImagen: 'Ver la imagen más grande', anterior: 'Anterior', siguiente: 'Siguiente', empezar: 'Empezar',
      portada: 'Portada', fuentes: 'Fuentes', verVideo: 'Ver el vídeo', conVideo: 'con vídeo', videoAlPulsar: function (w) { return 'De ' + w + '. No se carga nada de allí hasta que lo pulses.'; }, informacion: 'Información y créditos',
      autoria: 'Autoría', licencia: 'Licencia', creditosImagenes: 'Imágenes',
      temaOscuro: 'Cambiar a tema oscuro', temaClaro: 'Cambiar a tema claro',
      hechos: function (n) { return n === 1 ? '1 hecho' : n + ' hechos'; },
      aprox: function (t) { return 'hacia ' + t; },
      aC: function (n) { return n + ' a. C.'; },
      haceAnios: function (n) { return 'hace ' + n + ' años'; },
      haceMillones: function (n) { return 'hace ' + n + ' millones de años'; },
      horaEje: function (h) { return 'Horas en ' + h; }, hoy: 'hoy', unidadMa: 'Ma: millones de años · ka: miles de años',
      ocultoPulsa: function (t) { return t + ' (pulsa para acercar)'; },
      abrirHecho: 'Ver el hecho', ejeAyuda: 'Línea de tiempo. Arrastra para moverte; rueda o pellizco para acercar.',
      hechoCon: 'Hecho con', programaDe: 'programa de',
      avisoIA: 'Cronografía está programada en diálogo con asistentes de IA (nivel 4 del MIAE): su autor decide qué hace el programa, prueba cada cambio y corrige lo que no funciona.',
      codigo: 'Código', iconos: 'Iconos', datosVacios: 'Esta línea de tiempo no tiene hechos.',
      datosNoValidos: 'No se han podido leer los datos de la línea de tiempo.',
      carriles: 'Temas', imagen: 'Imagen', pantalla: 'Pantalla completa', salirPantalla: 'Salir de la pantalla completa', salirPresentacion: 'Salir de la presentación (Esc)', guardarImprimir: 'Guardar o imprimir', imagenPNG: 'Guardar como imagen (PNG)', imagenPNGAyuda: 'El eje tal como se ve ahora, con un pie que dice qué es y dónde verlo.', copiarImagen: 'Copiar la imagen', imagenCopiada: 'Imagen copiada.', imprimir: 'Imprimir o guardar en PDF', imprimirAyuda: 'Todos los hechos, por eras, con sus imágenes y fuentes.', sinFotosPNG: 'La imagen sale sin las fotos: el navegador no deja usarlas al abrir el paquete desde el disco.', creditosImpresion: 'Créditos de las imágenes', verEn: 'Ver en', hechaCon: 'Hecha con Cronografía', guardarCompartir: 'Guardar o compartir', imagenesFuera: function (n) { return n === 1 ? '1 imagen de otra web no deja descargarse: va con su dirección y solo se ve con internet.' : n + ' imágenes de otras webs no dejan descargarse: van con su dirección y solo se ven con internet.'; }, guardarDisco: 'Guardar en el disco (.zip)', guardarDiscoAyuda: 'Toda la línea, con las imágenes, para verla sin internet o editarla en Cronografía con «Abrir archivo».', preparandoPaquete: 'Preparando el paquete…', paqueteListo: function (n) { return 'Paquete «' + n + '» listo.'; }, comoVerla: 'Para verla, descomprime el zip y abre index.html. Para editarla, ábrelo con «Abrir archivo» en Cronografía.', copiarEnlace: 'Copiar el enlace para verla', copiarEnlaceAyuda: 'Quien lo abra la ve en su navegador, sin cuenta; va todo en el enlace. Lleva las imágenes de Wikimedia Commons y las puestas con su dirección, no las fotos subidas desde un equipo.', enviar: 'Enviar…', enviarAyuda: 'El enlace, con el menú de compartir del dispositivo.', incrustar: 'Copiar el código para incrustarla', incrustarAyuda: 'Para ponerla dentro de un blog, un aula virtual o una web.', enlaceCopiado: 'Enlace copiado.', codigoCopiado: 'Código copiado.', fotosFuera: function (n) { return n === 1 ? '1 foto de esta línea no irá en el enlace.' : n + ' fotos de esta línea no irán en el enlace.'; }, editarCopia: 'Editar una copia', editarCopiaAyuda: 'Abre una copia en Cronografía para cambiarla; se guarda en tu navegador'
    },
    ca: {
      locale: 'ca-ES', eje: 'Eix', presentacion: 'Presentació', lista: 'Llista',
      verTodo: 'Veure tota la línia', acercar: 'Apropar', alejar: 'Allunyar',
      cerrar: 'Tancar', ampliarImagen: 'Veure la imatge més gran', anterior: 'Anterior', siguiente: 'Següent', empezar: 'Començar',
      portada: 'Portada', fuentes: 'Fonts', verVideo: 'Veure el vídeo', conVideo: 'amb vídeo', videoAlPulsar: function (w) { return 'De ' + w + '. No se\u2019n carrega res fins que el premis.'; }, informacion: 'Informació i crèdits',
      autoria: 'Autoria', licencia: 'Llicència', creditosImagenes: 'Imatges',
      temaOscuro: 'Canviar a tema fosc', temaClaro: 'Canviar a tema clar',
      hechos: function (n) { return n === 1 ? '1 fet' : n + ' fets'; },
      aprox: function (t) { return 'cap a ' + t; },
      aC: function (n) { return n + ' aC'; },
      haceAnios: function (n) { return 'fa ' + n + ' anys'; },
      haceMillones: function (n) { return 'fa ' + n + ' milions d\u2019anys'; },
      horaEje: function (h) { return 'Hores en ' + h; }, hoy: 'avui', unidadMa: 'Ma: milions d\u2019anys · ka: milers d\u2019anys',
      ocultoPulsa: function (t) { return t + ' (prem per apropar)'; },
      abrirHecho: 'Veure el fet', ejeAyuda: 'Línia de temps. Arrossega per moure\u2019t; roda o pessic per apropar.',
      hechoCon: 'Fet amb', programaDe: 'programa de',
      avisoIA: 'Cronografía està programada en diàleg amb assistents d\u2019IA (nivell 4 del MIAE): el seu autor decideix què fa el programa, prova cada canvi i corregeix el que no funciona.',
      codigo: 'Codi', iconos: 'Icones', datosVacios: 'Aquesta línia de temps no té fets.',
      datosNoValidos: 'No s\u2019han pogut llegir les dades de la línia de temps.',
      carriles: 'Temes', imagen: 'Imatge', pantalla: 'Pantalla completa', salirPantalla: 'Sortir de la pantalla completa', salirPresentacion: 'Sortir de la presentació (Esc)', guardarImprimir: 'Desar o imprimir', imagenPNG: 'Desar com a imatge (PNG)', imagenPNGAyuda: 'L\u2019eix tal com es veu ara, amb un peu que diu què és i on veure\u2019l.', copiarImagen: 'Copiar la imatge', imagenCopiada: 'Imatge copiada.', imprimir: 'Imprimir o desar en PDF', imprimirAyuda: 'Tots els fets, per eres, amb les imatges i les fonts.', sinFotosPNG: 'La imatge surt sense les fotos: el navegador no deixa fer-les servir en obrir el paquet des del disc.', creditosImpresion: 'Crèdits de les imatges', verEn: 'Veure a', hechaCon: 'Feta amb Cronografía', guardarCompartir: 'Desar o compartir', imagenesFuera: function (n) { return n === 1 ? '1 imatge d\u2019un altre web no es deixa baixar: va amb la seva adreça i només es veu amb internet.' : n + ' imatges d\u2019altres webs no es deixen baixar: van amb la seva adreça i només es veuen amb internet.'; }, guardarDisco: 'Desar al disc (.zip)', guardarDiscoAyuda: 'Tota la línia, amb les imatges, per veure-la sense internet o editar-la a Cronografía amb «Obrir fitxer».', preparandoPaquete: 'Preparant el paquet…', paqueteListo: function (n) { return 'Paquet «' + n + '» a punt.'; }, comoVerla: 'Per veure-la, descomprimeix el zip i obre index.html. Per editar-la, obre\u2019l amb «Obrir fitxer» a Cronografía.', copiarEnlace: 'Copiar l\u2019enllaç per veure-la', copiarEnlaceAyuda: 'Qui l\u2019obri la veu al navegador, sense compte; tot va a l\u2019enllaç. Porta les imatges de Wikimedia Commons i les posades amb la seva adreça, no les fotos pujades des d\u2019un equip.', enviar: 'Enviar…', enviarAyuda: 'L\u2019enllaç, amb el menú de compartir del dispositiu.', incrustar: 'Copiar el codi per incrustar-la', incrustarAyuda: 'Per posar-la dins d\u2019un blog, una aula virtual o un web.', enlaceCopiado: 'Enllaç copiat.', codigoCopiado: 'Codi copiat.', fotosFuera: function (n) { return n === 1 ? '1 foto d\u2019aquesta línia no anirà a l\u2019enllaç.' : n + ' fotos d\u2019aquesta línia no aniran a l\u2019enllaç.'; }, editarCopia: 'Editar una còpia', editarCopiaAyuda: 'Obre una còpia a Cronografía per canviar-la; es desa al teu navegador'
    },
    gl: {
      locale: 'gl-ES', eje: 'Eixo', presentacion: 'Presentación', lista: 'Lista',
      verTodo: 'Ver toda a liña', acercar: 'Achegar', alejar: 'Afastar',
      cerrar: 'Pechar', ampliarImagen: 'Ver a imaxe máis grande', anterior: 'Anterior', siguiente: 'Seguinte', empezar: 'Comezar',
      portada: 'Portada', fuentes: 'Fontes', verVideo: 'Ver o vídeo', conVideo: 'con vídeo', videoAlPulsar: function (w) { return 'De ' + w + '. Non se carga nada de alí ata que o premas.'; }, informacion: 'Información e créditos',
      autoria: 'Autoría', licencia: 'Licenza', creditosImagenes: 'Imaxes',
      temaOscuro: 'Cambiar a tema escuro', temaClaro: 'Cambiar a tema claro',
      hechos: function (n) { return n === 1 ? '1 feito' : n + ' feitos'; },
      aprox: function (t) { return 'cara a ' + t; },
      aC: function (n) { return n + ' a. C.'; },
      haceAnios: function (n) { return 'hai ' + n + ' anos'; },
      haceMillones: function (n) { return 'hai ' + n + ' millóns de anos'; },
      horaEje: function (h) { return 'Horas en ' + h; }, hoy: 'hoxe', unidadMa: 'Ma: millóns de anos · ka: miles de anos',
      ocultoPulsa: function (t) { return t + ' (preme para achegar)'; },
      abrirHecho: 'Ver o feito', ejeAyuda: 'Liña do tempo. Arrastra para moverte; roda ou belisco para achegar.',
      hechoCon: 'Feito con', programaDe: 'programa de',
      avisoIA: 'Cronografía está programada en diálogo con asistentes de IA (nivel 4 do MIAE): o seu autor decide que fai o programa, proba cada cambio e corrixe o que non funciona.',
      codigo: 'Código', iconos: 'Iconas', datosVacios: 'Esta liña do tempo non ten feitos.',
      datosNoValidos: 'Non se puideron ler os datos da liña do tempo.',
      carriles: 'Temas', imagen: 'Imaxe', pantalla: 'Pantalla completa', salirPantalla: 'Saír da pantalla completa', salirPresentacion: 'Saír da presentación (Esc)', guardarImprimir: 'Gardar ou imprimir', imagenPNG: 'Gardar como imaxe (PNG)', imagenPNGAyuda: 'O eixo tal como se ve agora, cun pé que di que é e onde velo.', copiarImagen: 'Copiar a imaxe', imagenCopiada: 'Imaxe copiada.', imprimir: 'Imprimir ou gardar en PDF', imprimirAyuda: 'Todos os feitos, por eras, coas súas imaxes e fontes.', sinFotosPNG: 'A imaxe sae sen as fotos: o navegador non deixa usalas ao abrir o paquete desde o disco.', creditosImpresion: 'Créditos das imaxes', verEn: 'Ver en', hechaCon: 'Feita con Cronografía', guardarCompartir: 'Gardar ou compartir', imagenesFuera: function (n) { return n === 1 ? '1 imaxe doutra web non se deixa descargar: vai co seu enderezo e só se ve con internet.' : n + ' imaxes doutras webs non se deixan descargar: van co seu enderezo e só se ven con internet.'; }, guardarDisco: 'Gardar no disco (.zip)', guardarDiscoAyuda: 'Toda a liña, coas imaxes, para vela sen internet ou editala en Cronografía con «Abrir ficheiro».', preparandoPaquete: 'Preparando o paquete…', paqueteListo: function (n) { return 'Paquete «' + n + '» listo.'; }, comoVerla: 'Para vela, descomprime o zip e abre index.html. Para editala, ábreo con «Abrir ficheiro» en Cronografía.', copiarEnlace: 'Copiar a ligazón para vela', copiarEnlaceAyuda: 'Quen a abra véa no seu navegador, sen conta; todo vai na ligazón. Leva as imaxes de Wikimedia Commons e as postas co seu enderezo, non as fotos subidas desde un equipo.', enviar: 'Enviar…', enviarAyuda: 'A ligazón, co menú de compartir do dispositivo.', incrustar: 'Copiar o código para incrustala', incrustarAyuda: 'Para poñela dentro dun blog, unha aula virtual ou unha web.', enlaceCopiado: 'Ligazón copiada.', codigoCopiado: 'Código copiado.', fotosFuera: function (n) { return n === 1 ? '1 foto desta liña non irá na ligazón.' : n + ' fotos desta liña non irán na ligazón.'; }, editarCopia: 'Editar unha copia', editarCopiaAyuda: 'Abre unha copia en Cronografía para cambiala; gárdase no teu navegador'
    },
    eu: {
      locale: 'eu-ES', eje: 'Ardatza', presentacion: 'Aurkezpena', lista: 'Zerrenda',
      verTodo: 'Lerro osoa ikusi', acercar: 'Hurbildu', alejar: 'Urrundu',
      cerrar: 'Itxi', ampliarImagen: 'Irudia handiago ikusi', anterior: 'Aurrekoa', siguiente: 'Hurrengoa', empezar: 'Hasi',
      portada: 'Azala', fuentes: 'Iturriak', verVideo: 'Bideoa ikusi', conVideo: 'bideoarekin', videoAlPulsar: function (w) { return 'Jatorria: ' + w + '. Ez da handik ezer kargatzen sakatu arte.'; }, informacion: 'Informazioa eta kredituak',
      autoria: 'Egilea', licencia: 'Lizentzia', creditosImagenes: 'Irudiak',
      temaOscuro: 'Gai ilunera aldatu', temaClaro: 'Gai argira aldatu',
      hechos: function (n) { return n + ' gertaera'; },
      aprox: function (t) { return t + ' inguru'; },
      aC: function (n) { return 'K.a. ' + n; },
      haceAnios: function (n) { return 'duela ' + n + ' urte'; },
      haceMillones: function (n) { return 'duela ' + n + ' milioi urte'; },
      horaEje: function (h) { return 'Orduak ' + h + ' orduan'; }, hoy: 'gaur', unidadMa: 'Ma: milioi urte · ka: mila urte',
      ocultoPulsa: function (t) { return t + ' (sakatu hurbiltzeko)'; },
      abrirHecho: 'Gertaera ikusi', ejeAyuda: 'Denbora-lerroa. Arrastatu mugitzeko; gurpila edo atximurra hurbiltzeko.',
      hechoCon: 'Honekin egina:', programaDe: 'egilea:',
      avisoIA: 'Cronografía AA laguntzaileekin elkarrizketan programatuta dago (MIAEren 4. maila): egileak erabakitzen du programak zer egiten duen, aldaketa bakoitza probatzen du eta huts egiten duena zuzentzen du.',
      codigo: 'Kodea', iconos: 'Ikonoak', datosVacios: 'Denbora-lerro honek ez du gertaerarik.',
      datosNoValidos: 'Ezin izan dira denbora-lerroaren datuak irakurri.',
      carriles: 'Gaiak', imagen: 'Irudia', pantalla: 'Pantaila osoa', salirPantalla: 'Irten pantaila osotik', salirPresentacion: 'Irten aurkezpenetik (Esc)', guardarImprimir: 'Gorde edo inprimatu', imagenPNG: 'Gorde irudi gisa (PNG)', imagenPNGAyuda: 'Ardatza orain ikusten den bezala, zer den eta non ikusi esaten duen oin batekin.', copiarImagen: 'Kopiatu irudia', imagenCopiada: 'Irudia kopiatuta.', imprimir: 'Inprimatu edo gorde PDFan', imprimirAyuda: 'Gertaera guztiak, aroka, irudi eta iturriekin.', sinFotosPNG: 'Irudia argazkirik gabe ateratzen da: nabigatzaileak ez du uzten diskotik irekitako paketean erabiltzen.', creditosImpresion: 'Irudien kredituak', verEn: 'Ikusi hemen:', hechaCon: 'Cronografíarekin egina', guardarCompartir: 'Gorde edo partekatu', imagenesFuera: function (n) { return n === 1 ? 'Beste web bateko irudi 1 ezin da deskargatu: bere helbidearekin doa eta internetekin bakarrik ikusten da.' : 'Beste web batzuetako ' + n + ' irudi ezin dira deskargatu: beren helbidearekin doaz eta internetekin bakarrik ikusten dira.'; }, guardarDisco: 'Gorde diskoan (.zip)', guardarDiscoAyuda: 'Lerro osoa, irudiekin, internetik gabe ikusteko edo Cronografían «Ireki fitxategia» erabilita editatzeko.', preparandoPaquete: 'Paketea prestatzen…', paqueteListo: function (n) { return '«' + n + '» paketea prest.'; }, comoVerla: 'Ikusteko, deskonprimitu zipa eta ireki index.html. Editatzeko, ireki Cronografían «Ireki fitxategia» erabilita.', copiarEnlace: 'Kopiatu ikusteko esteka', copiarEnlaceAyuda: 'Irekitzen duenak bere nabigatzailean ikusten du, konturik gabe; dena estekan doa. Wikimedia Commonseko irudiak eta helbidearekin jarritakoak daramatza, ez ordenagailu batetik igotako argazkiak.', enviar: 'Bidali…', enviarAyuda: 'Esteka, gailuaren partekatzeko menuarekin.', incrustar: 'Kopiatu txertatzeko kodea', incrustarAyuda: 'Blog, ikasgela birtual edo web baten barruan jartzeko.', enlaceCopiado: 'Esteka kopiatuta.', codigoCopiado: 'Kodea kopiatuta.', fotosFuera: function (n) { return n === 1 ? 'Lerro honetako argazki 1 ez da estekan joango.' : 'Lerro honetako ' + n + ' argazki ez dira estekan joango.'; }, editarCopia: 'Editatu kopia bat', editarCopiaAyuda: 'Kopia bat irekitzen du Cronografían aldatzeko; zure nabigatzailean gordetzen da'
    },
    en: {
      locale: 'en-GB', eje: 'Axis', presentacion: 'Slides', lista: 'List',
      verTodo: 'See the whole timeline', acercar: 'Zoom in', alejar: 'Zoom out',
      cerrar: 'Close', ampliarImagen: 'View larger image', anterior: 'Previous', siguiente: 'Next', empezar: 'Start',
      portada: 'Cover', fuentes: 'Sources', verVideo: 'Watch the video', conVideo: 'with video', videoAlPulsar: function (w) { return 'From ' + w + '. Nothing is loaded from there until you press it.'; }, informacion: 'About and credits',
      autoria: 'Author', licencia: 'Licence', creditosImagenes: 'Images',
      temaOscuro: 'Switch to dark theme', temaClaro: 'Switch to light theme',
      hechos: function (n) { return n === 1 ? '1 event' : n + ' events'; },
      aprox: function (t) { return 'c. ' + t; },
      aC: function (n) { return n + ' BC'; },
      haceAnios: function (n) { return n + ' years ago'; },
      haceMillones: function (n) { return n + ' million years ago'; },
      horaEje: function (h) { return 'Times in ' + h; }, hoy: 'today', unidadMa: 'Ma: million years · ka: thousand years',
      ocultoPulsa: function (t) { return t + ' (click to zoom in)'; },
      abrirHecho: 'Open the event', ejeAyuda: 'Timeline. Drag to move; wheel or pinch to zoom.',
      hechoCon: 'Made with', programaDe: 'a program by',
      avisoIA: 'Cronografía is programmed in dialogue with AI assistants (MIAE level 4): its author decides what the program does, tests every change and fixes what does not work.',
      codigo: 'Code', iconos: 'Icons', datosVacios: 'This timeline has no events.',
      datosNoValidos: 'The timeline data could not be read.',
      carriles: 'Topics', imagen: 'Image', pantalla: 'Full screen', salirPantalla: 'Exit full screen', salirPresentacion: 'Leave the slides (Esc)', guardarImprimir: 'Save or print', imagenPNG: 'Save as an image (PNG)', imagenPNGAyuda: 'The axis as it looks now, with a caption saying what it is and where to see it.', copiarImagen: 'Copy the image', imagenCopiada: 'Image copied.', imprimir: 'Print or save as PDF', imprimirAyuda: 'Every event, by era, with its images and sources.', sinFotosPNG: 'The image has no photos: the browser does not allow them when the package is opened from disk.', creditosImpresion: 'Image credits', verEn: 'See it at', hechaCon: 'Made with Cronografía', guardarCompartir: 'Save or share', imagenesFuera: function (n) { return n === 1 ? '1 image from another website cannot be downloaded: it goes by its address and is only seen online.' : n + ' images from other websites cannot be downloaded: they go by their address and are only seen online.'; }, guardarDisco: 'Save to disk (.zip)', guardarDiscoAyuda: 'The whole timeline, with its images, to view offline or edit in Cronografía with “Open file”.', preparandoPaquete: 'Preparing the package…', paqueteListo: function (n) { return 'Package “' + n + '” ready.'; }, comoVerla: 'To view it, unzip the file and open index.html. To edit it, open it with “Open file” in Cronografía.', copiarEnlace: 'Copy the link to view it', copiarEnlaceAyuda: 'Whoever opens it sees it in their browser, with no account; everything travels in the link. It carries Wikimedia Commons images and those added by address, not photos uploaded from a device.', enviar: 'Send…', enviarAyuda: 'The link, with the device\u2019s share menu.', incrustar: 'Copy the embed code', incrustarAyuda: 'To put it inside a blog, a virtual classroom or a website.', enlaceCopiado: 'Link copied.', codigoCopiado: 'Code copied.', fotosFuera: function (n) { return n === 1 ? '1 photo in this timeline will not go in the link.' : n + ' photos in this timeline will not go in the link.'; }, editarCopia: 'Edit a copy', editarCopiaAyuda: 'Opens a copy in Cronografía to change it; it is saved in your browser'
    }
  };

  function textosPara(idioma) {
    var base = String(idioma || '').toLowerCase().split('-')[0];
    return TEXTOS[base] || TEXTOS.es;
  }

  /* ======================================================================
   * Iconos (Lucide, licencia ISC: https://lucide.dev/license)
   * ==================================================================== */
  var ICONOS = {
    eje: '<circle cx="12" cy="12" r="3"/><line x1="3" x2="9" y1="12" y2="12"/><line x1="15" x2="21" y1="12" y2="12"/>',
    presentacion: '<path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/>',
    lista: '<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
    acercar: '<circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="11" x2="11" y1="8" y2="14"/><line x1="8" x2="14" y1="11" y2="11"/>',
    alejar: '<circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="8" x2="14" y1="11" y2="11"/>',
    verTodo: '<path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/>',
    cerrar: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    atras: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    lapiz: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    anterior: '<path d="m15 18-6-6 6-6"/>',
    siguiente: '<path d="m9 18 6-6-6-6"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    luna: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    video: '<polygon points="6 3 20 12 6 21 6 3"/>',
    pantalla: '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
    salirPantalla: '<path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/>',
    descargar: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
    imprimir: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    imagenIcono: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
    compartir: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',
    cadena: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    enviar: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    codigo: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    enlace: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>'
  };

  function icono(nombre) {
    return '<svg class="cg-icono" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + ICONOS[nombre] + '</svg>';
  }

  /* ======================================================================
   * Utilidades
   * ==================================================================== */
  function crear(etiqueta, clase, texto) {
    var el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (texto != null) el.textContent = texto;
    return el;
  }

  function escaparHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function urlSegura(url) {
    var u = String(url == null ? '' : url).trim();
    if (/^https?:\/\//i.test(u)) return u;
    // Rutas relativas del paquete (media/…), sin subir de carpeta ni esquemas.
    if (/^[\w\-./]+$/.test(u) && u.indexOf('..') === -1 && u.indexOf(':') === -1) return u;
    return '';
  }

  /* Formato de texto mínimo: párrafos, **negrita**, *cursiva* y [enlaces](https://…). */
  function textoAHtml(texto) {
    var parrafos = String(texto || '').trim().split(/\n\s*\n/);
    return parrafos.map(function (p) {
      var h = escaparHtml(p.trim());
      h = h.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, function (m, t, u) {
        return '<a href="' + u + '" target="_blank" rel="noopener noreferrer">' + t + '</a>';
      });
      h = h.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      h = h.replace(/\*([^*]+)\*/g, '<em>$1</em>');
      h = h.replace(/\n/g, '<br>');
      return '<p>' + h + '</p>';
    }).join('');
  }

  function limitar(v, min, max) { return Math.max(min, Math.min(max, v)); }

  var movimientoReducido = typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ======================================================================
   * Fechas
   *
   * Por dentro, cada instante es un número decimal de «años astronómicos»:
   * el año 1 a. C. es el 0, el 2 a. C. el −1, y la fracción es la parte del
   * año transcurrida (calendario gregoriano proléptico). En los datos se
   * escriben como los historiadores: "-350" es el 350 a. C. (ADR 3).
   * ==================================================================== */
  function modulo(a, n) { return ((a % n) + n) % n; }
  function esBisiesto(a) { return modulo(a, 4) === 0 && (modulo(a, 100) !== 0 || modulo(a, 400) === 0); }
  function diasDelAnio(a) { return esBisiesto(a) ? 366 : 365; }
  var DIAS_MES = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  function diasDelMes(a, m) { return m === 2 && esBisiesto(a) ? 29 : DIAS_MES[m - 1]; }
  function diaDelAnio(a, m, d) {
    var n = d;
    for (var i = 1; i < m; i++) n += diasDelMes(a, i);
    return n;
  }
  function aDecimal(astro, mes, dia) {
    return astro + (diaDelAnio(astro, mes || 1, dia || 1) - 1) / diasDelAnio(astro);
  }
  function deDecimal(t) {
    var astro = Math.floor(t);
    var d = Math.floor((t - astro) * diasDelAnio(astro) + 1e-6) + 1;
    var mes = 1;
    while (mes < 12 && d > diasDelMes(astro, mes)) { d -= diasDelMes(astro, mes); mes++; }
    return { astro: astro, mes: mes, dia: Math.min(d, diasDelMes(astro, mes)) };
  }

  /* Lee "1859", "1859-11", "1859-11-24", "-350" o "-65000000". */
  /* Milisegundos de la época Unix ↔ años decimales (sirve para cualquier año). */
  function inicioAnioMs(astro) {
    var d = new Date(Date.UTC(2000, 0, 1));
    d.setUTCFullYear(astro);
    return d.getTime();
  }
  function msADecimal(ms) {
    var a = new Date(ms).getUTCFullYear();
    return a + (ms - inicioAnioMs(a)) / (diasDelAnio(a) * 86400000);
  }
  function decimalAMs(t) {
    var a = Math.floor(t);
    return inicioAnioMs(a) + (t - a) * diasDelAnio(a) * 86400000;
  }

  /* «+01:00», «Z», «UTC» → minutos respecto a UTC; null si no se indica. */
  function leerHuso(texto) {
    if (!texto) return null;
    if (/^(z|utc|gmt)$/i.test(texto)) return 0;
    var m = /^(?:utc|gmt)?\s*([+-−])(\d{1,2})(?::?(\d{2}))?$/i.exec(texto);
    if (!m) return undefined;
    var minutos = parseInt(m[2], 10) * 60 + (m[3] ? parseInt(m[3], 10) : 0);
    return m[1] === '+' ? minutos : -minutos;
  }

  function textoHuso(minutos) {
    if (!minutos) return 'UTC';
    var a = Math.abs(minutos);
    return 'UTC' + (minutos > 0 ? '+' : '\u2212') + Math.floor(a / 60) + (a % 60 ? ':' + String(a % 60).padStart(2, '0') : '');
  }

  function dosCifras(n) { return (n < 10 ? '0' : '') + n; }

  /*
   * Lee "1859", "1859-11", "1859-11-24", "-350", "-65000000" y, con hora,
   * "1969-07-20T20:17:40Z" o "2004-03-11T07:37+01:00". La hora se guarda tal
   * como se escribió (hora del lugar y su huso) y por dentro se pasa a UTC.
   */
  function leerFecha(valor) {
    if (valor == null || valor === '') return null;
    var m = /^\s*(-?\d+)(?:-(\d{1,2})(?:-(\d{1,2})(?:[T ](\d{1,2}):(\d{2})(?::(\d{2}))?\s*(z|utc|gmt|(?:utc|gmt)?\s*[+-−]\d{1,2}(?::?\d{2})?)?)?)?)?\s*$/i.exec(String(valor));
    if (!m) return null;
    var anio = parseInt(m[1], 10);
    var mes = m[2] ? parseInt(m[2], 10) : null;
    var dia = m[3] ? parseInt(m[3], 10) : null;
    if (mes && (mes < 1 || mes > 12)) return null;
    var astro = anio < 0 ? anio + 1 : anio;
    if (dia && (dia < 1 || dia > diasDelMes(astro, mes))) return null;
    if (m[4] != null) {
      var hh = parseInt(m[4], 10), mi = parseInt(m[5], 10), ss = m[6] != null ? parseInt(m[6], 10) : null;
      var huso = leerHuso(m[7] ? m[7].trim() : '');
      if (hh > 23 || mi > 59 || (ss != null && ss > 59) || huso === undefined) return null;
      var local = new Date(Date.UTC(2000, mes - 1, dia, hh, mi, ss || 0));
      local.setUTCFullYear(astro);
      var instante = local.getTime() - (huso || 0) * 60000;
      var duracion = ss != null ? 1000 : 60000;
      return {
        anio: anio, astro: astro, mes: mes, dia: dia, hora: hh, minuto: mi, segundo: ss, huso: huso,
        precision: ss != null ? 'segundo' : 'minuto',
        inicio: msADecimal(instante), fin: msADecimal(instante + duracion)
      };
    }
    var precision = dia ? 'dia' : (mes ? 'mes' : 'anio');
    var inicio = aDecimal(astro, mes || 1, dia || 1);
    var fin;
    if (precision === 'dia') fin = inicio + 1 / diasDelAnio(astro);
    else if (precision === 'mes') fin = mes === 12 ? astro + 1 : aDecimal(astro, mes + 1, 1);
    else fin = astro + 1;
    return { anio: anio, astro: astro, mes: mes, dia: dia, precision: precision, inicio: inicio, fin: fin };
  }

  function hoyDecimal() {
    var h = new Date();
    return aDecimal(h.getFullYear(), h.getMonth() + 1, h.getDate());
  }

  function numero(n, T, decimales) {
    return n.toLocaleString(T.locale, { maximumFractionDigits: decimales == null ? 0 : decimales });
  }

  /* Cifra «redonda» para tiempos geológicos: 65, 3,2, 4500. */
  function cifraGeologica(n, T) {
    var dec = n >= 100 ? 0 : (n >= 10 ? 1 : 2);
    return numero(n, T, dec);
  }

  function textoAnio(astro, T) {
    if (astro >= 1) return String(astro);
    var antes = 1 - astro;
    if (antes >= 1e6) return T.haceMillones(cifraGeologica(antes / 1e6, T));
    if (antes >= 1e4) return T.haceAnios(numero(antes, T));
    return T.aC(antes);
  }

  function formateador(T, opciones) {
    try {
      return new Intl.DateTimeFormat(T.locale, Object.assign({ timeZone: 'UTC' }, opciones));
    } catch (e) {
      return new Intl.DateTimeFormat('es-ES', Object.assign({ timeZone: 'UTC' }, opciones));
    }
  }

  function fechaUTC(astro, mes, dia) {
    var d = new Date(Date.UTC(2000, mes - 1, dia));
    d.setUTCFullYear(astro);
    return d;
  }

  function textoHora(f) {
    var t = f.hora + ':' + dosCifras(f.minuto) + (f.segundo != null ? ':' + dosCifras(f.segundo) : '');
    return f.huso != null ? t + ' (' + textoHuso(f.huso) + ')' : t;
  }

  function textoFecha(f, T) {
    if (!f) return '';
    if (f.hora != null) {
      return formateador(T, { year: 'numeric', month: 'long', day: 'numeric' }).format(fechaUTC(f.astro, f.mes, f.dia)) + ', ' + textoHora(f);
    }
    if (f.precision === 'anio' || f.astro < 1) return textoAnio(f.astro, T);
    if (f.precision === 'mes') return formateador(T, { year: 'numeric', month: 'long' }).format(fechaUTC(f.astro, f.mes, 1));
    return formateador(T, { year: 'numeric', month: 'long', day: 'numeric' }).format(fechaUTC(f.astro, f.mes, f.dia));
  }

  function mismoDia(a, b) { return a && b && a.astro === b.astro && a.mes === b.mes && a.dia === b.dia; }

  function textoFechasHecho(h, T) {
    var a = textoFecha(h.fechaInicio, T);
    var texto = a;
    if (h.fechaFin && h.fechaInicio.hora != null && h.fechaFin.hora != null && mismoDia(h.fechaInicio, h.fechaFin)) {
      // «20 de julio de 1969, 20:17 – 20:56 (UTC)»: la fecha una sola vez.
      var fi = h.fechaInicio, ff = h.fechaFin;
      var hi = fi.hora + ':' + dosCifras(fi.minuto) + (fi.segundo != null ? ':' + dosCifras(fi.segundo) : '');
      texto = formateador(T, { year: 'numeric', month: 'long', day: 'numeric' }).format(fechaUTC(fi.astro, fi.mes, fi.dia)) +
        ', ' + hi + ' – ' + textoHora(ff);
    } else if (h.fechaFin) {
      var b = textoFecha(h.fechaFin, T);
      // «1831–1836»; si las dos son del mismo año y van con día, se deja completo igualmente.
      texto = a + ' – ' + b;
    }
    return h.aprox ? T.aprox(texto) : texto;
  }

  /* Fecha para las tarjetas del eje: los periodos, solo con los años. */
  function textoFechaCorta(h, T) {
    var f = h.fechaInicio;
    if (f.hora != null && (!h.fechaFin || mismoDia(f, h.fechaFin))) {
      // Con hora, en las tarjetas: «20 jul 1969, 20:17» (el huso va en la ficha).
      var dia = formateador(T, { year: 'numeric', month: 'short', day: 'numeric' }).format(fechaUTC(f.astro, f.mes, f.dia));
      var hc = f.hora + ':' + dosCifras(f.minuto) + (f.segundo != null ? ':' + dosCifras(f.segundo) : '');
      if (h.fechaFin && h.fechaFin.hora != null) hc += ' – ' + h.fechaFin.hora + ':' + dosCifras(h.fechaFin.minuto) + (h.fechaFin.segundo != null ? ':' + dosCifras(h.fechaFin.segundo) : '');
      return (h.aprox ? T.aprox(dia) : dia) + ', ' + hc;
    }
    if (!h.fechaFin) {
      var corta;
      if (f.astro < 1 || f.precision === 'anio') corta = textoAnio(f.astro, T);
      else if (f.precision === 'mes') corta = formateador(T, { year: 'numeric', month: 'short' }).format(fechaUTC(f.astro, f.mes, 1));
      else corta = formateador(T, { year: 'numeric', month: 'short', day: 'numeric' }).format(fechaUTC(f.astro, f.mes, f.dia));
      return h.aprox ? T.aprox(corta) : corta;
    }
    var a = textoAnio(h.fechaInicio.astro, T), b = textoAnio(h.fechaFin.astro, T);
    var texto = a === b ? textoFecha(h.fechaInicio, T) : a + ' – ' + b;
    return h.aprox ? T.aprox(texto) : texto;
  }

  /* ======================================================================
   * Modelo: valida y prepara los datos para dibujarlos.
   * ==================================================================== */
  var PALETA = ['#3b82f6', '#e4572e', '#17a398', '#9b5de5', '#e09f1f', '#d81159', '#5c946e', '#8d6a9f'];
  // Las eras, en tonos apagados y distintos de los carriles, para no confundirlas.
  var PALETA_ERAS = ['#c2a36b', '#a08cc0', '#9aa36b', '#c48a8a', '#8a9bb0', '#a8917e'];

  function preparar(datos, opciones) {
    opciones = opciones || {};
    var base = String(opciones.base || '');
    if (!datos || typeof datos !== 'object' || !Array.isArray(datos.hechos)) {
      throw new Error('datos');
    }
    var T = textosPara(datos.idioma);
    var carriles = (Array.isArray(datos.carriles) ? datos.carriles : []).map(function (c, i) {
      return {
        id: String(c.id || ('carril-' + i)),
        nombre: String(c.nombre || c.id || ''),
        color: /^#[0-9a-f]{3,8}$/i.test(c.color || '') ? c.color : PALETA[i % PALETA.length]
      };
    });
    var porId = {};
    carriles.forEach(function (c) { porId[c.id] = c; });

    var usados = {};
    var hechos = [];
    datos.hechos.forEach(function (h, i) {
      var fi = leerFecha(h.inicio);
      if (!fi) return; // un hecho sin fecha válida no se puede situar
      var ff = leerFecha(h.fin);
      if (ff && ff.fin <= fi.inicio) ff = null;
      var carril = porId[h.carril];
      if (!carril) {
        if (!porId._general) {
          porId._general = { id: '_general', nombre: '', color: PALETA[carriles.length % PALETA.length] };
          carriles.push(porId._general);
        }
        carril = porId._general;
      }
      var id = String(h.id || '').trim() || ('hecho-' + (i + 1));
      while (usados[id]) id += '-' + (i + 1);
      usados[id] = true;
      var imagen = null;
      if (h.imagen && urlSegura(h.imagen.src)) {
        imagen = {
          src: /^https?:/i.test(h.imagen.src) ? urlSegura(h.imagen.src) :
            (opciones.resolverMedia && opciones.resolverMedia(urlSegura(h.imagen.src))) || base + urlSegura(h.imagen.src),
          alt: String(h.imagen.alt || ''),
          autor: String(h.imagen.autor || ''),
          licencia: String(h.imagen.licencia || ''),
          fuente: urlSegura(h.imagen.fuente) && /^https?:/i.test(h.imagen.fuente) ? h.imagen.fuente : ''
        };
      }
      hechos.push({
        id: id,
        titulo: String(h.titulo || ''),
        texto: String(h.texto || ''),
        fechaInicio: fi,
        fechaFin: ff,
        aprox: !!h.aprox,
        // Instante que lo representa: el centro de su precisión (un año, un mes, un día).
        t: ff ? fi.inicio : (fi.inicio + fi.fin) / 2,
        t0: fi.inicio,
        t1: ff ? ff.fin : fi.fin,
        esPeriodo: !!ff,
        carril: carril,
        importancia: limitar(parseInt(h.importancia, 10) || 2, 1, 3),
        imagen: imagen,
        video: /^https?:\/\//i.test(h.video || '') ? h.video : '',
        videoTitulo: String(h.videoTitulo || ''),
        fuentes: (Array.isArray(h.fuentes) ? h.fuentes : []).filter(function (f) {
          return f && /^https?:\/\//i.test(f.url || '');
        }).map(function (f) { return { titulo: String(f.titulo || f.url), url: f.url }; })
      });
    });
    hechos.sort(function (a, b) { return a.t0 - b.t0 || b.importancia - a.importancia; });
    hechos.forEach(function (h, i) { h.orden = i; });

    // Solo se muestran los carriles que tienen hechos.
    carriles = carriles.filter(function (c) {
      return hechos.some(function (h) { return h.carril === c; });
    });

    var hoy = hoyDecimal();
    var eras = (Array.isArray(datos.eras) ? datos.eras : []).map(function (e, i) {
      var a = leerFecha(e.inicio);
      if (!a) return null;
      var b = leerFecha(e.fin);
      return {
        id: String(e.id || ('era-' + i)),
        nombre: String(e.nombre || ''),
        t0: a.inicio,
        t1: b ? b.inicio : hoy,
        color: /^#[0-9a-f]{3,8}$/i.test(e.color || '') ? e.color : PALETA_ERAS[i % PALETA_ERAS.length],
        indice: i
      };
    }).filter(function (e) { return e && e.t1 > e.t0; });

    var tMin = Infinity, tMax = -Infinity;
    hechos.forEach(function (h) { tMin = Math.min(tMin, h.t0); tMax = Math.max(tMax, h.t1); });
    if (!isFinite(tMin)) { tMin = hoy - 10; tMax = hoy; }
    // Margen según la precisión de los hechos: una línea de pocos minutos no
    // se abre enseñando un año entero, ni una de un solo año, unos minutos.
    var precisionMinima = Infinity;
    hechos.forEach(function (h) { precisionMinima = Math.min(precisionMinima, h.fechaInicio.fin - h.fechaInicio.inicio); });
    if (!isFinite(precisionMinima)) precisionMinima = 1;
    if (tMax - tMin < precisionMinima * 3) { tMin -= precisionMinima * 2; tMax += precisionMinima * 2; }

    // Con horas, el eje se rotula en el huso común de los hechos (si todos usan
    // el mismo); si no, en UTC.
    var husos = hechos.map(function (h) { return h.fechaInicio.huso; }).filter(function (x) { return x != null; });
    var conHoras = hechos.some(function (h) { return h.fechaInicio.hora != null || (h.fechaFin && h.fechaFin.hora != null); });
    var husoEje = husos.length && husos.every(function (x) { return x === husos[0]; }) ? husos[0] : 0;

    var vista = null;
    if (datos.vistaInicial) {
      var d = leerFecha(datos.vistaInicial.desde), h = leerFecha(datos.vistaInicial.hasta);
      if (d && h && h.inicio > d.inicio) vista = { t0: d.inicio, t1: h.inicio };
    }

    return {
      T: T,
      estilo: normalizarEstilo(datos.estilo),
      idioma: String(datos.idioma || 'es'),
      titulo: String(datos.titulo || ''),
      descripcion: String(datos.descripcion || ''),
      autoria: String(datos.autoria || ''),
      licencia: String(datos.licencia || ''),
      carriles: carriles,
      eras: eras,
      hechos: hechos,
      tMin: tMin,
      tMax: tMax,
      vistaInicial: vista,
      conHoras: conHoras,
      husoEje: husoEje,
      husoIndicado: husos.length > 0,
      porId: hechos.reduce(function (m, h) { m[h.id] = h; return m; }, {})
    };
  }

  /* ======================================================================
   * Estilos: uno de serie y, encima, los retoques propios (ADR 7).
   * ==================================================================== */
  var ESTILOS = ['claro', 'pizarra', 'pergamino', 'cuaderno', 'contraste'];
  var TRANSICIONES = ['deslizar', 'fundido', 'acercar', 'ninguna'];
  var FUENTES = {
    sans: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
    serif: 'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", "Noto Serif", "DejaVu Serif", serif',
    redondeada: '"Trebuchet MS", "Nunito", "Varela Round", "Segoe UI", system-ui, sans-serif',
    mono: 'ui-monospace, "Cascadia Mono", "DejaVu Sans Mono", Menlo, Consolas, monospace'
  };
  var ESQUINAS = { rectas: '2px', suaves: '10px', redondas: '18px' };
  var COLOR = /^#[0-9a-f]{6}$/i;

  function normalizarEstilo(e) {
    e = e && typeof e === 'object' ? e : {};
    var colores = {};
    ['fondo', 'superficie', 'texto', 'acento'].forEach(function (k) {
      if (e.colores && COLOR.test(e.colores[k] || '')) colores[k] = e.colores[k];
    });
    return {
      // Cómo pasa de una diapositiva a otra en la presentación (ADR 8).
      transicion: TRANSICIONES.indexOf(e.transicion) >= 0 ? e.transicion : 'deslizar',
      base: ESTILOS.indexOf(e.base) >= 0 ? e.base : 'claro',
      colores: colores,
      fuente: FUENTES[e.fuente] ? e.fuente : null,
      esquinas: ESQUINAS[e.esquinas] ? e.esquinas : null
    };
  }

  /* Variables que se escriben en el elemento; se borran al cambiar de estilo. */
  var VARIABLES_ESTILO = ['--cg-fondo', '--cg-superficie', '--cg-superficie-2', '--cg-texto', '--cg-suave',
    '--cg-linea', '--cg-linea-fuerte', '--cg-acento', '--cg-acento-texto', '--cg-fuente', '--cg-radio'];

  function aplicarEstilo(el, estilo) {
    VARIABLES_ESTILO.forEach(function (v) { el.style.removeProperty(v); });
    if (estilo.base === 'claro') delete el.dataset.estilo; else el.dataset.estilo = estilo.base;
    var c = estilo.colores;
    if (c.fondo) el.style.setProperty('--cg-fondo', c.fondo);
    if (c.superficie) {
      el.style.setProperty('--cg-superficie', c.superficie);
      el.style.setProperty('--cg-superficie-2', 'color-mix(in srgb, var(--cg-texto) 7%, ' + c.superficie + ')');
    }
    if (c.texto) {
      el.style.setProperty('--cg-texto', c.texto);
      el.style.setProperty('--cg-suave', 'color-mix(in srgb, ' + c.texto + ' 68%, var(--cg-fondo))');
    }
    if (c.texto || c.fondo) {
      el.style.setProperty('--cg-linea', 'color-mix(in srgb, var(--cg-texto) 15%, var(--cg-fondo))');
      el.style.setProperty('--cg-linea-fuerte', 'color-mix(in srgb, var(--cg-texto) 28%, var(--cg-fondo))');
    }
    if (c.acento) {
      el.style.setProperty('--cg-acento', c.acento);
      el.style.setProperty('--cg-acento-texto', contrasteSobre(c.acento));
    }
    if (estilo.fuente) el.style.setProperty('--cg-fuente', FUENTES[estilo.fuente]);
    if (estilo.esquinas) el.style.setProperty('--cg-radio', ESQUINAS[estilo.esquinas]);
  }

  /* Blanco o casi negro, el que se lea mejor sobre un color. */
  function contrasteSobre(hex) {
    var n = parseInt(hex.slice(1), 16);
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    var l = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    return l > 0.6 ? '#111111' : '#ffffff';
  }

  /* El tema claro u oscuro solo tiene sentido con el estilo de serie y sin colores propios. */
  function estiloAdaptable(estilo) {
    return estilo.base === 'claro' && !Object.keys(estilo.colores).length;
  }

  /* ======================================================================
   * Escala de tiempo: marcas «redondas» para el intervalo visible.
   * ==================================================================== */
  function pasoRedondo(min) {
    var p = Math.pow(10, Math.floor(Math.log10(min)));
    var m = min / p;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
  }

  function marcasEscala(t0, t1, aniosPorPx, T, husoEje) {
    var minimo = aniosPorPx * 90; // separación mínima entre etiquetas, en años
    var marcas = [];
    var hoy = hoyDecimal();
    var limite = 400; // seguridad
    var t, i;

    if (t0 < -100000) {
      // Tiempo profundo: se rotula la antigüedad (hace X Ma / ka).
      var paso = pasoRedondo(minimo);
      var edad0 = hoy - t1, edad1 = hoy - t0;
      var e = Math.ceil(edad0 / paso) * paso;
      for (i = 0; e <= edad1 && i < limite; e += paso, i++) {
        var et;
        if (e === 0) et = T.hoy;
        else if (paso >= 1e5 || e >= 1e6) et = cifraGeologica(e / 1e6, T) + ' Ma';
        else et = cifraGeologica(e / 1e3, T) + ' ka';
        marcas.push({ t: hoy - e, texto: et, profundo: true });
      }
      return marcas;
    }

    if (minimo >= 1) {
      var pasoA = pasoRedondo(minimo);
      // Se recorre en años históricos para que las marcas antes de Cristo
      // caigan en cifras redondas (100 a. C., no 101 a. C.).
      var hInicio = t0 < 1 ? -(1 - Math.floor(t0)) : Math.floor(t0);
      var k = Math.floor(hInicio / pasoA) * pasoA;
      for (i = 0; i < limite; k += pasoA, i++) {
        if (k === 0) continue;
        var astro = k < 0 ? k + 1 : k;
        if (astro > t1) break;
        if (astro < t0) continue;
        marcas.push({ t: astro, texto: textoAnio(astro, T) });
      }
      return marcas;
    }

    var fMes = formateador(T, { month: 'short' });
    var fDia = formateador(T, { day: 'numeric', month: 'short' });
    if (minimo >= 1 / 13) {
      var pasoM = minimo <= 1 / 12 ? 1 : minimo <= 2 / 12 ? 2 : minimo <= 3 / 12 ? 3 : 6;
      var d0 = deDecimal(t0);
      var a = d0.astro, m = d0.mes;
      for (i = 0; i < limite; i++) {
        t = aDecimal(a, m, 1);
        if (t > t1) break;
        if (t >= t0 && (m - 1) % pasoM === 0) {
          marcas.push({ t: t, texto: m === 1 ? textoAnio(a, T) : fMes.format(fechaUTC(a, m, 1)), fuerte: m === 1 });
        }
        m++; if (m > 12) { m = 1; a++; }
      }
      return marcas;
    }

    if (minimo < 1 / 365.25) {
      // Menos de un día entre etiquetas: horas, minutos o segundos, en el huso del eje.
      var segundos = minimo * 31556952;
      var PASOS = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 10800, 21600, 43200, 86400];
      var pasoS = PASOS[PASOS.length - 1];
      for (i = 0; i < PASOS.length; i++) if (PASOS[i] >= segundos) { pasoS = PASOS[i]; break; }
      var desfase = (husoEje || 0) * 60000, pasoMs = pasoS * 1000;
      var ms0 = decimalAMs(t0), ms1 = decimalAMs(t1);
      var k = Math.ceil((ms0 + desfase) / pasoMs) * pasoMs - desfase;
      var fDiaH = formateador(T, { day: 'numeric', month: 'short' });
      for (i = 0; k <= ms1 && i < limite; k += pasoMs, i++) {
        var local = new Date(k + desfase);
        var hh = local.getUTCHours(), mi = local.getUTCMinutes(), ss = local.getUTCSeconds();
        var medianoche = hh === 0 && mi === 0 && ss === 0;
        var texto = medianoche ? fDiaH.format(local) : hh + ':' + dosCifras(mi) + (pasoS < 60 ? ':' + dosCifras(ss) : '');
        marcas.push({ t: msADecimal(k), texto: texto, fuerte: medianoche, reloj: true });
      }
      return marcas;
    }

    var pasoD = minimo <= 1 / 365 ? 1 : minimo <= 2 / 365 ? 2 : minimo <= 7 / 365 ? 7 : 14;
    var dd = deDecimal(t0);
    var ad = dd.astro, md = dd.mes, di = dd.dia;
    for (i = 0; i < limite; i++) {
      t = aDecimal(ad, md, di);
      if (t > t1) break;
      var vale = pasoD === 1 || (pasoD === 2 && di % 2 === 1) ||
        (pasoD === 7 && (di === 1 || di === 8 || di === 15 || di === 22)) ||
        (pasoD === 14 && (di === 1 || di === 15));
      if (t >= t0 && vale) {
        var esEnero = md === 1 && di === 1;
        marcas.push({ t: t, texto: esEnero ? textoAnio(ad, T) : fDia.format(fechaUTC(ad, md, di)), fuerte: di === 1 });
      }
      di++;
      if (di > diasDelMes(ad, md)) { di = 1; md++; if (md > 12) { md = 1; ad++; } }
    }
    return marcas;
  }

  /* ======================================================================
   * Eje: la línea de tiempo con zoom y arrastre.
   * Funciona en horizontal y en vertical (móvil en vertical); todo se calcula
   * en «principal» (el eje del tiempo) y «transversal», y al final se
   * convierte a izquierda/arriba.
   * ==================================================================== */
  function Eje(contenedor, modelo, opciones) {
    this.modelo = modelo;
    this.T = modelo.T;
    this.op = opciones || {};
    this.compacto = !!this.op.compacto;
    this.seleccion = null;
    this.t0 = modelo.tMin;
    this.t1 = modelo.tMax;
    this.ancho = 0;
    this.alto = 0;
    this.vertical = false;
    this.cacheDisposicion = null;
    this.punteros = {};
    this.animacion = null;
    this.construir(contenedor);
  }

  Eje.prototype.construir = function (contenedor) {
    var self = this, T = this.T;
    var raiz = this.raiz = crear('div', 'cg-eje' + (this.compacto ? ' cg-eje-compacto' : ''));
    raiz.tabIndex = 0;
    raiz.setAttribute('role', 'region');
    raiz.setAttribute('aria-label', T.ejeAyuda);
    this.capaEras = crear('div', 'cg-capa cg-eras');
    this.capaRejilla = crear('div', 'cg-capa cg-rejilla');
    this.capaEscala = crear('div', 'cg-escala');
    this.capaCarriles = crear('div', 'cg-capa cg-carriles');
    this.capaPeriodos = crear('div', 'cg-capa cg-periodos');
    this.capaOcultos = crear('div', 'cg-capa cg-ocultos');
    this.capaHechos = crear('div', 'cg-capa cg-hechos');
    raiz.appendChild(this.capaEras);
    raiz.appendChild(this.capaRejilla);
    raiz.appendChild(this.capaCarriles);
    raiz.appendChild(this.capaPeriodos);
    raiz.appendChild(this.capaOcultos);
    raiz.appendChild(this.capaHechos);
    raiz.appendChild(this.capaEscala);

    // Una tarjeta por hecho, creada una vez; al moverse solo cambia su posición.
    this.tarjetas = {};
    this.barras = {};
    this.marcasOcultas = {};
    this.modelo.hechos.forEach(function (h) {
      var b = crear('button', 'cg-hecho');
      b.type = 'button';
      b.dataset.id = h.id;
      b.style.setProperty('--cg-color', h.carril.color);
      var fecha = textoFechasHecho(h, T);
      // En la tira compacta solo se ve el título: el nombre lo lleva delante, y luego la fecha.
      if (self.compacto) b.setAttribute('aria-label', h.titulo + ', ' + fecha + (h.video ? ', ' + T.conVideo : ''));
      b.title = fecha + ' · ' + h.titulo + (h.video ? ' · ' + T.conVideo : '');
      if (h.imagen && !self.compacto) {
        var marco = crear('span', 'cg-hecho-img');
        var img = document.createElement('img');
        img.src = h.imagen.src;
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.draggable = false;
        marco.appendChild(img);
        if (h.video) marco.appendChild(marcaVideo());
        b.appendChild(marco);
        b.classList.add('cg-con-img');
      }
      var txt = crear('span', 'cg-hecho-txt');
      var rotuloFecha = self.compacto ? null : crear('span', 'cg-hecho-fecha', textoFechaCorta(h, T));
      var rotuloTitulo = crear('span', 'cg-hecho-titulo', h.titulo);
      if (rotuloFecha) txt.appendChild(rotuloFecha);
      txt.appendChild(rotuloTitulo);
      if (h.video) {
        // Sin miniatura, el triángulo va delante de la fecha (en la tira, del título).
        if (self.compacto || !h.imagen) (rotuloFecha || rotuloTitulo).insertAdjacentHTML('afterbegin', icono('video'));
        if (!self.compacto) txt.appendChild(crear('span', 'cg-solo-lector', ', ' + T.conVideo));
      }
      b.appendChild(txt);
      b.addEventListener('click', function (ev) {
        if (self.arrastrado) { ev.preventDefault(); return; }
        if (self.op.alPulsar) self.op.alPulsar(h);
      });
      self.capaHechos.appendChild(b);
      self.tarjetas[h.id] = b;

      if (h.esPeriodo) {
        var barra = crear('div', 'cg-periodo');
        barra.style.setProperty('--cg-color', h.carril.color);
        self.capaPeriodos.appendChild(barra);
        self.barras[h.id] = barra;
      }
      var oculto = crear('button', 'cg-oculto');
      oculto.type = 'button';
      oculto.tabIndex = -1;
      oculto.style.setProperty('--cg-color', h.carril.color);
      oculto.title = T.ocultoPulsa(fecha + ' · ' + h.titulo);
      oculto.setAttribute('aria-hidden', 'true');
      oculto.addEventListener('click', function () {
        if (self.arrastrado) return;
        self.zoomEn(h.t, 1 / 4, true);
      });
      self.capaOcultos.appendChild(oculto);
      self.marcasOcultas[h.id] = oculto;
    });

    // Eras: bandas de fondo con su nombre.
    this.bandas = this.modelo.eras.map(function (e, i) {
      var banda = crear('div', 'cg-era');
      banda.style.setProperty('--cg-era', e.color);
      // Franja de color con el nombre, bajo la escala (a la izquierda en vertical).
      var franja = crear('div', 'cg-era-franja');
      var nombre = crear('span', 'cg-era-nombre', e.nombre);
      franja.appendChild(nombre);
      banda.title = e.nombre;
      banda.appendChild(franja);
      self.capaEras.appendChild(banda);
      return { era: e, el: banda, nombre: nombre };
    });

    // Rótulos de los carriles.
    this.rotulos = this.modelo.carriles.map(function (c) {
      var r = crear('div', 'cg-carril');
      var nombre = crear('span', 'cg-carril-nombre', c.nombre);
      nombre.style.setProperty('--cg-color', c.color);
      r.appendChild(nombre);
      self.capaCarriles.appendChild(r);
      return { carril: c, el: r, nombre: nombre };
    });
    this.leyenda = crear('div', 'cg-leyenda');
    this.modelo.carriles.forEach(function (c) {
      if (!c.nombre) return;
      var chip = crear('span', 'cg-chip', c.nombre);
      chip.style.setProperty('--cg-color', c.color);
      self.leyenda.appendChild(chip);
    });

    this.notaUnidad = crear('div', 'cg-nota-unidad', T.unidadMa);
    raiz.appendChild(this.notaUnidad);

    if (!this.compacto) {
      var mandos = crear('div', 'cg-mandos');
      [['acercar', T.acercar, function () { self.zoomEn(self.centro(), 1 / 2, true); }],
        ['alejar', T.alejar, function () { self.zoomEn(self.centro(), 2, true); }],
        ['verTodo', T.verTodo, function () { self.verTodo(true); }]].forEach(function (d) {
        var b = crear('button', 'cg-boton cg-boton-icono');
        b.type = 'button';
        b.innerHTML = icono(d[0]);
        b.title = d[1];
        b.setAttribute('aria-label', d[1]);
        b.addEventListener('click', d[2]);
        mandos.appendChild(b);
      });
      raiz.appendChild(mandos);
    }

    contenedor.appendChild(this.leyenda);
    contenedor.appendChild(raiz);

    if (!this.compacto) {
      this.minimapa = new Minimapa(contenedor, this);
    }

    this.escucharEntrada();
    // Se mide en el fotograma siguiente: dibujar puede cambiar el alto (la
    // leyenda) y hacerlo dentro del aviso de tamaño provoca un bucle.
    this.observador = typeof ResizeObserver === 'function' ? new ResizeObserver(function () {
      cancelAnimationFrame(self.medidaPendiente);
      self.medidaPendiente = requestAnimationFrame(function () { self.medir(); self.dibujar(); });
    }) : null;
    if (this.observador) this.observador.observe(raiz);
    else window.addEventListener('resize', function () { self.medir(); self.dibujar(); });
    this.medir();
  };

  Eje.prototype.medir = function () {
    var r = this.raiz.getBoundingClientRect();
    this.ancho = r.width;
    this.alto = r.height;
    var vertical = !this.compacto && r.width < 640 && r.height > r.width;
    if (vertical !== this.vertical) {
      this.vertical = vertical;
      this.raiz.classList.toggle('cg-vertical', vertical);
    }
    this.cacheDisposicion = null;
  };

  /* Medidas según orientación. */
  Eje.prototype.geometria = function () {
    if (this.vertical) {
      return { margenPrincipal: 0, inicioTransversal: 84, largo: this.alto, transversal: this.ancho - 84 - 6 };
    }
    var arriba = this.compacto ? 22 : 52;
    var abajo = this.compacto ? 4 : 8;
    return { margenPrincipal: 0, inicioTransversal: arriba, largo: this.ancho, transversal: this.alto - arriba - abajo };
  };

  Eje.prototype.escala = function () {
    var g = this.geometria();
    return g.largo / (this.t1 - this.t0);
  };
  Eje.prototype.pos = function (t) { return (t - this.t0) * this.escala(); };
  Eje.prototype.tiempo = function (p) { return this.t0 + p / this.escala(); };
  Eje.prototype.centro = function () { return (this.t0 + this.t1) / 2; };

  Eje.prototype.limitesSpan = function () {
    var g = this.geometria();
    // Como mucho, unos 140 px por día; si la línea tiene horas, hasta unos 30 px por segundo.
    var minimo = this.modelo.conHoras ? g.largo / (31556952 * 30) : Math.max(g.largo / (365 * 140), 1 / 365 * 3);
    var total = this.modelo.tMax - this.modelo.tMin;
    var maximo = Math.max(total * 3, 10);
    return { min: minimo, max: maximo };
  };

  Eje.prototype.fijar = function (t0, t1) {
    var lim = this.limitesSpan();
    var span = limitar(t1 - t0, lim.min, lim.max);
    var c = (t0 + t1) / 2;
    var total = this.modelo.tMax - this.modelo.tMin;
    var holgura = Math.max(span * 0.45, total * 0.05);
    c = limitar(c, this.modelo.tMin - holgura, this.modelo.tMax + holgura);
    var spanAnterior = this.t1 - this.t0;
    this.t0 = c - span / 2;
    this.t1 = c + span / 2;
    if (Math.abs(span - spanAnterior) > 1e-9 * span) this.cacheDisposicion = null;
    this.programarDibujo();
    if (this.op.alCambiarVista) this.op.alCambiarVista(this.t0, this.t1);
  };

  Eje.prototype.zoomEn = function (t, factor, animar) {
    var n0 = t - (t - this.t0) * factor;
    var n1 = t + (this.t1 - t) * factor;
    if (animar) this.animarA(n0, n1); else this.fijar(n0, n1);
  };

  /* Toda la línea, dejando a la derecha sitio para la tarjeta del último hecho. */
  Eje.prototype.encuadreTotal = function () {
    var span = this.modelo.tMax - this.modelo.tMin;
    var largo = this.geometria().largo || 1000;
    var reserva = this.vertical ? 90 : (this.compacto ? 160 : 240); // px de la última tarjeta y un margen
    var fraccion = Math.min(0.6, reserva / largo + 0.03);
    var izquierda = span * 0.04;
    var derecha = (span + izquierda) * fraccion / (1 - fraccion);
    return [this.modelo.tMin - izquierda, this.modelo.tMax + derecha];
  };

  Eje.prototype.verTodo = function (animar) {
    var e = this.encuadreTotal();
    if (animar) this.animarA(e[0], e[1]); else this.fijar(e[0], e[1]);
  };

  Eje.prototype.animarA = function (n0, n1, ms) {
    var self = this;
    if (this.animacion) cancelAnimationFrame(this.animacion);
    if (movimientoReducido) { this.fijar(n0, n1); return; }
    var a0 = this.t0, a1 = this.t1, dur = ms || 420, inicio = null;
    // Se interpola en escala logarítmica del ancho para que el zoom se perciba uniforme.
    var s0 = Math.log(a1 - a0), s1 = Math.log(n1 - n0);
    var c0 = (a0 + a1) / 2, c1 = (n0 + n1) / 2;
    function paso(ts) {
      if (inicio === null) inicio = ts;
      var k = Math.min(1, (ts - inicio) / dur);
      var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      var span = Math.exp(s0 + (s1 - s0) * e);
      var c = c0 + (c1 - c0) * e;
      self.fijar(c - span / 2, c + span / 2);
      if (k < 1) self.animacion = requestAnimationFrame(paso);
      else self.animacion = null;
    }
    this.animacion = requestAnimationFrame(paso);
  };

  /* Lleva un hecho a la vista sin cambiar el zoom (o acercando si hace falta). */
  Eje.prototype.mostrarHecho = function (h, opciones) {
    var span = this.t1 - this.t0;
    opciones = opciones || {};
    var dentro = h.t0 > this.t0 + span * 0.08 && h.t < this.t1 - span * (opciones.margenDerecho || 0.3);
    var oculto = this.cacheDisposicion && this.cacheDisposicion.ocultos[h.id];
    if (dentro && !opciones.centrar && !oculto) return;
    var c = h.esPeriodo ? Math.min(h.t0 + span * 0.3, (h.t0 + h.t1) / 2) : h.t;
    var desplazamiento = opciones.desplazamiento || 0; // fracción del ancho
    this.animarA(c - span / 2 + span * desplazamiento, c + span / 2 + span * desplazamiento);
  };

  Eje.prototype.seleccionar = function (id) {
    if (this.seleccion && this.tarjetas[this.seleccion]) this.tarjetas[this.seleccion].classList.remove('cg-activo');
    this.seleccion = id;
    if (id && this.tarjetas[id]) this.tarjetas[id].classList.add('cg-activo');
    this.cacheDisposicion = null;
    this.programarDibujo();
  };

  Eje.prototype.programarDibujo = function () {
    var self = this;
    if (this.dibujoPendiente) return;
    this.dibujoPendiente = requestAnimationFrame(function () {
      self.dibujoPendiente = null;
      self.dibujar();
    });
  };

  /*
   * Reparto de los hechos en filas (horizontal) o columnas (vertical).
   * Se coloca primero lo más importante; lo que no cabe queda oculto y se
   * marca con un punto que acerca al pulsarlo. El reparto depende solo del
   * zoom, no del desplazamiento, para que nada salte mientras se arrastra, ni
   * del hecho abierto, para que al pulsar uno no cambie de sitio (ADR 6).
   */
  Eje.prototype.disponer = function () {
    var g = this.geometria();
    var escala = this.escala();
    var clave = escala.toPrecision(10) + '|' + this.ancho + '|' + this.alto + '|' + this.vertical + '|' + this.seleccion;
    if (this.cacheDisposicion && this.cacheDisposicion.clave === clave) return this.cacheDisposicion;

    var compacto = this.compacto;
    var carriles = this.modelo.carriles;
    var fila = this.vertical ? 0 : (compacto ? 32 : 66);
    var largoTarjeta = this.vertical ? 84 : (compacto ? 150 : 220);
    var separacion = this.vertical ? 6 : 10;

    // ¿Caben los carriles por separado o se juntan en un solo grupo?
    var porGrupo = g.transversal / Math.max(1, carriles.length);
    var minimoGrupo = this.vertical ? 150 : fila + (compacto ? 2 : 22);
    var juntos = carriles.length <= 1 || porGrupo < minimoGrupo;
    var grupos = juntos ? [{ carriles: carriles, desde: 0, tam: g.transversal }] :
      carriles.map(function (c, i) { return { carriles: [c], desde: porGrupo * i, tam: porGrupo }; });

    grupos.forEach(function (gr) {
      var cabecera = (!juntos && !compacto && !this.vertical) ? 22 : (this.vertical && !juntos ? 26 : 0);
      gr.cabecera = cabecera;
      if (this.vertical) {
        gr.huecos = Math.max(1, Math.floor((gr.tam - 4) / 140));
        gr.tamHueco = (gr.tam - 4) / gr.huecos;
      } else {
        gr.huecos = Math.max(1, Math.floor((gr.tam - cabecera - 4) / fila));
        gr.tamHueco = fila;
      }
      gr.ocupado = [];
      for (var i = 0; i < gr.huecos; i++) gr.ocupado.push([]);
    }, this);

    function grupoDe(h) {
      if (juntos) return grupos[0];
      for (var i = 0; i < grupos.length; i++) if (grupos[i].carriles[0] === h.carril) return grupos[i];
      return grupos[0];
    }

    var orden = this.modelo.hechos.slice().sort(function (a, b) {
      return b.importancia - a.importancia || a.t0 - b.t0;
    });

    var colocados = {}, ocultos = {};
    function tramo(h) {
      var ini = (h.esPeriodo ? h.t0 : h.t) * escala;
      var finP = h.esPeriodo ? h.t1 * escala : ini;
      return [ini, Math.max(ini + largoTarjeta, finP) + separacion, h];
    }
    orden.forEach(function (h) {
      var gr = grupoDe(h);
      var t = tramo(h), ini = t[0], fin = t[1];
      for (var i = 0; i < gr.huecos; i++) {
        var libre = true, lista = gr.ocupado[i];
        for (var j = 0; j < lista.length; j++) {
          if (ini < lista[j][1] && fin > lista[j][0]) { libre = false; break; }
        }
        if (libre) {
          lista.push(t);
          colocados[h.id] = { grupo: gr, hueco: i };
          return;
        }
      }
      ocultos[h.id] = { grupo: gr };
    });

    // El hecho abierto se ve siempre: si no cabía, entra en la fila donde tapa
    // menos (menos hechos y, a igualdad, menos importantes) y solo esos se ocultan.
    var abierto = this.seleccion && ocultos[this.seleccion] && this.modelo.porId[this.seleccion];
    if (abierto) {
      var grupo = grupoDe(abierto), ta = tramo(abierto), mejor = null;
      grupo.ocupado.forEach(function (lista, i) {
        var tapados = lista.filter(function (o) { return ta[0] < o[1] && ta[1] > o[0]; });
        var peso = tapados.reduce(function (s, o) { return s + 100 + o[2].importancia; }, 0);
        if (!mejor || peso < mejor.peso) mejor = { hueco: i, peso: peso, tapados: tapados };
      });
      mejor.tapados.forEach(function (o) { delete colocados[o[2].id]; ocultos[o[2].id] = { grupo: grupo }; });
      delete ocultos[abierto.id];
      colocados[abierto.id] = { grupo: grupo, hueco: mejor.hueco };
    }

    this.cacheDisposicion = {
      clave: clave, grupos: grupos, juntos: juntos, colocados: colocados, ocultos: ocultos,
      largoTarjeta: largoTarjeta, fila: fila
    };
    return this.cacheDisposicion;
  };

  /* Convierte (principal, transversal) en estilo de posición. */
  Eje.prototype.situar = function (el, principal, transversal, largo, ancho) {
    var x, y, w, h;
    if (this.vertical) { y = principal; x = transversal; h = largo; w = ancho; }
    else { x = principal; y = transversal; w = largo; h = ancho; }
    el.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
    if (w != null) el.style.width = Math.max(0, Math.round(w)) + 'px';
    if (h != null) el.style.height = Math.max(0, Math.round(h)) + 'px';
  };

  Eje.prototype.dibujar = function () {
    if (!this.ancho || !this.alto) return;
    var self = this, g = this.geometria(), escala = this.escala();
    var disp = this.disponer();
    var desplaz = this.t0 * escala; // los repartos están en coordenadas absolutas
    var largo = g.largo;
    var it = g.inicioTransversal;

    // --- Escala y rejilla ---
    var marcas = marcasEscala(this.t0, this.t1, 1 / escala, this.T, this.modelo.husoEje);
    this.capaEscala.textContent = '';
    this.capaRejilla.textContent = '';
    var hayProfundo = false, hayReloj = false;
    marcas.forEach(function (m) {
      var p = (m.t - self.t0) * escala;
      if (self.vertical && p < 10) return;
      var et = crear('span', 'cg-marca' + (m.fuerte ? ' cg-marca-fuerte' : ''), m.texto);
      var linea = crear('span', 'cg-linea' + (m.fuerte ? ' cg-linea-fuerte' : ''));
      if (self.vertical) {
        et.style.transform = 'translateY(' + Math.round(p) + 'px)';
        linea.style.transform = 'translateY(' + Math.round(p) + 'px)';
      } else {
        et.style.transform = 'translateX(' + Math.round(p) + 'px)';
        linea.style.transform = 'translateX(' + Math.round(p) + 'px)';
      }
      if (m.profundo) hayProfundo = true;
      if (m.reloj) hayReloj = true;
      self.capaEscala.appendChild(et);
      self.capaRejilla.appendChild(linea);
    });
    // Nota que explica la escala: Ma y ka en tiempo profundo; el huso con horas.
    if (hayReloj && this.modelo.husoIndicado) this.notaUnidad.textContent = this.T.horaEje(textoHuso(this.modelo.husoEje));
    else if (hayProfundo) this.notaUnidad.textContent = this.T.unidadMa;
    this.notaUnidad.hidden = this.compacto || !(hayProfundo || (hayReloj && this.modelo.husoIndicado));

    // --- Eras ---
    this.bandas.forEach(function (b) {
      var a = (b.era.t0 - self.t0) * escala, z = (b.era.t1 - self.t0) * escala;
      if (z < 0 || a > largo) { b.el.style.display = 'none'; return; }
      b.el.style.display = '';
      var ia = Math.max(a, -2), iz = Math.min(z, largo + 2);
      if (self.vertical) {
        b.el.style.transform = 'translateY(' + Math.round(ia) + 'px)';
        b.el.style.height = Math.round(iz - ia) + 'px';
        b.el.style.width = '';
      } else {
        b.el.style.transform = 'translateX(' + Math.round(ia) + 'px)';
        b.el.style.width = Math.round(iz - ia) + 'px';
        b.el.style.height = '';
      }
      b.nombre.hidden = (iz - ia) < 50 || self.compacto;
    });

    // --- Carriles ---
    var leyendaVisible = disp.juntos && this.modelo.carriles.length > 1 && !this.compacto;
    if (this.leyenda.hidden === leyendaVisible) this.leyenda.hidden = !leyendaVisible; // cambia el alto: lo vuelve a medir el observador
    this.rotulos.forEach(function (r, i) {
      var gr = disp.juntos ? null : disp.grupos[i];
      if (!gr) { r.el.style.display = 'none'; return; }
      r.el.style.display = '';
      if (self.vertical) {
        r.el.style.transform = 'translateX(' + Math.round(it + gr.desde) + 'px)';
        r.el.style.width = Math.round(gr.tam) + 'px';
        r.el.style.height = '';
      } else {
        r.el.style.transform = 'translateY(' + Math.round(it + gr.desde) + 'px)';
        r.el.style.height = Math.round(gr.tam) + 'px';
        r.el.style.width = '';
      }
      r.nombre.hidden = self.compacto;
    });

    // --- Hechos ---
    var margen = 300;
    this.modelo.hechos.forEach(function (h) {
      var tarjeta = self.tarjetas[h.id];
      var barra = self.barras[h.id];
      var oculto = self.marcasOcultas[h.id];
      var c = disp.colocados[h.id];
      var ini = (h.esPeriodo ? h.t0 : h.t) * escala - desplaz;
      if (c) {
        oculto.style.display = 'none';
        var gr = c.grupo;
        var trans = it + gr.desde + gr.cabecera + c.hueco * gr.tamHueco;
        var fueraDeVista = ini > largo + margen || ini + disp.largoTarjeta < -margen;
        var finP = h.esPeriodo ? h.t1 * escala - desplaz : ini;
        if (fueraDeVista && (!h.esPeriodo || finP < -margen)) {
          tarjeta.style.display = 'none';
          if (barra) barra.style.display = 'none';
          return;
        }
        tarjeta.style.display = '';
        if (self.vertical) {
          self.situar(tarjeta, ini, trans + 2, disp.largoTarjeta - 6, gr.tamHueco - 6);
        } else {
          self.situar(tarjeta, ini, trans + 2, disp.largoTarjeta, gr.tamHueco - (self.compacto ? 4 : 10));
        }
        if (barra) {
          barra.style.display = '';
          var desde = Math.max(ini, -10), hasta = Math.min(finP, largo + 10);
          if (self.vertical) {
            self.situar(barra, desde, trans, hasta - desde, null);
            barra.style.width = '';
          } else {
            self.situar(barra, desde, trans + gr.tamHueco - (self.compacto ? 3 : 8), hasta - desde, null);
            barra.style.height = '';
          }
        }
      } else {
        tarjeta.style.display = 'none';
        if (barra) barra.style.display = 'none';
        var o = disp.ocultos[h.id];
        var p = h.t * escala - desplaz;
        if (!o || p < -10 || p > largo + 10) { oculto.style.display = 'none'; return; }
        oculto.style.display = '';
        var grO = o.grupo;
        var base = self.vertical ? it + grO.desde + 2 : it + grO.desde + grO.tam - 9;
        self.situar(oculto, p - 4, base, null, null);
      }
    });

    if (this.minimapa) this.minimapa.dibujar();
  };

  Eje.prototype.escucharEntrada = function () {
    var self = this, raiz = this.raiz;

    function principalDe(ev) {
      var r = raiz.getBoundingClientRect();
      return self.vertical ? ev.clientY - r.top : ev.clientX - r.left;
    }

    raiz.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      if (self.animacion) { cancelAnimationFrame(self.animacion); self.animacion = null; }
      var dx = ev.deltaX, dy = ev.deltaY;
      if (ev.deltaMode === 1) { dx *= 16; dy *= 16; }
      var zoom = self.vertical ? ev.ctrlKey : (ev.ctrlKey || (!ev.shiftKey && Math.abs(dy) >= Math.abs(dx)));
      if (zoom) {
        var t = self.tiempo(principalDe(ev));
        var factor = Math.exp(limitar(dy, -120, 120) * 0.0022);
        self.zoomEn(t, factor, false);
      } else {
        var d = self.vertical ? dy : (ev.shiftKey && !dx ? dy : dx);
        var e = self.escala();
        self.fijar(self.t0 + d / e, self.t1 + d / e);
      }
    }, { passive: false });

    raiz.addEventListener('pointerdown', function (ev) {
      if (ev.button !== 0 && ev.pointerType === 'mouse') return;
      if (ev.target.closest('.cg-mandos')) return;
      if (self.animacion) { cancelAnimationFrame(self.animacion); self.animacion = null; }
      self.punteros[ev.pointerId] = { x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY };
      self.arrastrado = false;
      self.pellizco = null;
    });

    raiz.addEventListener('pointermove', function (ev) {
      var p = self.punteros[ev.pointerId];
      if (!p) return;
      var ids = Object.keys(self.punteros);
      if (ids.length === 1) {
        var dx = ev.clientX - p.x, dy = ev.clientY - p.y;
        if (!self.arrastrado && Math.hypot(ev.clientX - p.x0, ev.clientY - p.y0) > 6) {
          self.arrastrado = true;
          try { raiz.setPointerCapture(ev.pointerId); } catch (e) { /* sin captura */ }
          raiz.classList.add('cg-arrastrando');
        }
        if (self.arrastrado) {
          var d = self.vertical ? dy : dx;
          var e = self.escala();
          self.fijar(self.t0 - d / e, self.t1 - d / e);
        }
        p.x = ev.clientX; p.y = ev.clientY;
      } else if (ids.length === 2) {
        p.x = ev.clientX; p.y = ev.clientY;
        var a = self.punteros[ids[0]], b = self.punteros[ids[1]];
        var dist = Math.hypot(a.x - b.x, a.y - b.y);
        var r = raiz.getBoundingClientRect();
        var medio = self.vertical ? (a.y + b.y) / 2 - r.top : (a.x + b.x) / 2 - r.left;
        if (self.pellizco) {
          var factor = self.pellizco.dist / dist;
          var t = self.tiempo(self.pellizco.medio);
          // Zoom alrededor del punto medio anterior y desplazamiento según se mueve.
          var n0 = t - (t - self.t0) * factor, n1 = t + (self.t1 - t) * factor;
          var e2 = (self.geometria().largo) / (n1 - n0);
          var corr = (medio - self.pellizco.medio) / e2;
          self.fijar(n0 - corr, n1 - corr);
        }
        self.arrastrado = true;
        self.pellizco = { dist: dist, medio: medio };
      }
    });

    function soltar(ev) {
      delete self.punteros[ev.pointerId];
      if (Object.keys(self.punteros).length < 2) self.pellizco = null;
      raiz.classList.remove('cg-arrastrando');
      if (self.arrastrado) {
        // El clic que sigue a un arrastre no debe abrir la tarjeta.
        setTimeout(function () { self.arrastrado = false; }, 0);
      }
    }
    raiz.addEventListener('pointerup', soltar);
    raiz.addEventListener('pointercancel', soltar);

    raiz.addEventListener('keydown', function (ev) {
      var span = self.t1 - self.t0;
      var paso = span * 0.15;
      var k = ev.key;
      if (k === 'ArrowLeft' || k === 'ArrowUp') { self.animarA(self.t0 - paso, self.t1 - paso, 200); }
      else if (k === 'ArrowRight' || k === 'ArrowDown') { self.animarA(self.t0 + paso, self.t1 + paso, 200); }
      else if (k === '+' || k === '=') { self.zoomEn(self.centro(), 0.6, true); }
      else if (k === '-' || k === '_') { self.zoomEn(self.centro(), 1 / 0.6, true); }
      else if (k === 'Home' || k === '0') { self.verTodo(true); }
      else return;
      ev.preventDefault();
    });
  };

  /* ======================================================================
   * Minimapa: toda la línea en una franja, con el trozo visible marcado.
   * ==================================================================== */
  function Minimapa(contenedor, eje) {
    var self = this;
    this.eje = eje;
    var raiz = this.raiz = crear('div', 'cg-minimapa');
    raiz.setAttribute('aria-hidden', 'true');
    this.capa = crear('div', 'cg-minimapa-capa');
    // Rectángulo de lo visible: se arrastra para moverse y se estira por los
    // lados para acercar o alejar dejando fijo el otro extremo.
    this.ventana = crear('div', 'cg-minimapa-ventana');
    this.asaIzquierda = crear('span', 'cg-mm-asa cg-mm-asa-izquierda');
    this.asaDerecha = crear('span', 'cg-mm-asa cg-mm-asa-derecha');
    this.ventana.appendChild(this.asaIzquierda);
    this.ventana.appendChild(this.asaDerecha);
    raiz.appendChild(this.capa);
    raiz.appendChild(this.ventana);
    contenedor.appendChild(raiz);
    this.pintado = false;

    var modo = null, desfase = 0;
    function tiempoEn(ev) {
      var r = raiz.getBoundingClientRect();
      var e = self.extension();
      return e[0] + limitar((ev.clientX - r.left) / r.width, 0, 1) * (e[1] - e[0]);
    }
    function aplicar(ev) {
      var t = tiempoEn(ev);
      var minimo = eje.limitesSpan().min;
      if (modo === 'izquierda') eje.fijar(Math.min(t, eje.t1 - minimo), eje.t1);
      else if (modo === 'derecha') eje.fijar(eje.t0, Math.max(t, eje.t0 + minimo));
      else {
        var span = eje.t1 - eje.t0;
        eje.fijar(t - desfase, t - desfase + span);
      }
    }
    raiz.addEventListener('pointerdown', function (ev) {
      if (eje.animacion) { cancelAnimationFrame(eje.animacion); eje.animacion = null; }
      var t = tiempoEn(ev);
      if (ev.target === self.asaIzquierda) modo = 'izquierda';
      else if (ev.target === self.asaDerecha) modo = 'derecha';
      else if (ev.target === self.ventana) { modo = 'mover'; desfase = t - eje.t0; }
      else {
        // Fuera del rectángulo: salta a ese punto y sigue arrastrando desde ahí.
        modo = 'mover';
        desfase = (eje.t1 - eje.t0) / 2;
        aplicar(ev);
      }
      raiz.classList.add('cg-mm-activo');
      try { raiz.setPointerCapture(ev.pointerId); } catch (e) { /* sin captura */ }
      ev.preventDefault();
    });
    raiz.addEventListener('pointermove', function (ev) { if (modo) aplicar(ev); });
    function soltar() { modo = null; raiz.classList.remove('cg-mm-activo'); }
    raiz.addEventListener('pointerup', soltar);
    raiz.addEventListener('pointercancel', soltar);
  }

  Minimapa.prototype.extension = function () {
    var m = this.eje.modelo;
    var span = m.tMax - m.tMin;
    return [m.tMin - span * 0.02, m.tMax + span * 0.02];
  };

  Minimapa.prototype.pintar = function () {
    var self = this, m = this.eje.modelo, e = this.extension();
    var total = e[1] - e[0];
    this.capa.textContent = '';
    m.eras.forEach(function (era, i) {
      var b = crear('span', 'cg-mini-era');
      b.style.setProperty('--cg-era', era.color);
      b.style.left = ((era.t0 - e[0]) / total * 100) + '%';
      b.style.width = ((Math.min(era.t1, e[1]) - era.t0) / total * 100) + '%';
      self.capa.appendChild(b);
    });
    var n = m.carriles.length || 1;
    m.hechos.forEach(function (h) {
      var punto = crear('span', 'cg-mini-hecho');
      var i = Math.max(0, m.carriles.indexOf(h.carril));
      punto.style.left = ((h.t0 - e[0]) / total * 100) + '%';
      punto.style.top = (15 + (i + 0.5) / n * 70) + '%';
      if (h.esPeriodo) punto.style.width = Math.max(0.4, (h.t1 - h.t0) / total * 100) + '%';
      punto.style.setProperty('--cg-color', h.carril.color);
      self.capa.appendChild(punto);
    });
    this.pintado = true;
  };

  Minimapa.prototype.dibujar = function () {
    if (!this.pintado) this.pintar();
    var e = this.extension(), total = e[1] - e[0];
    this.raiz.hidden = this.eje.vertical;
    var a = limitar((this.eje.t0 - e[0]) / total, 0, 1);
    var b = limitar((this.eje.t1 - e[0]) / total, 0, 1);
    this.ventana.style.left = (a * 100) + '%';
    this.ventana.style.width = Math.max(0.6, (b - a) * 100) + '%';
  };

  /* ======================================================================
   * Ficha de un hecho (la usan el panel lateral y la presentación).
   * ==================================================================== */
  function contenidoHecho(h, T, opciones) {
    opciones = opciones || {};
    var frag = document.createDocumentFragment();
    if (h.imagen && !opciones.sinImagen) frag.appendChild(figuraImagen(h, T));
    var cuerpo = crear('div', 'cg-ficha-cuerpo');
    var meta = crear('p', 'cg-ficha-fecha', textoFechasHecho(h, T));
    cuerpo.appendChild(meta);
    var titulo = crear(opciones.nivel || 'h2', 'cg-ficha-titulo', h.titulo);
    titulo.tabIndex = -1;
    cuerpo.appendChild(titulo);
    if (h.carril.nombre) {
      var chip = crear('span', 'cg-chip', h.carril.nombre);
      chip.style.setProperty('--cg-color', h.carril.color);
      cuerpo.appendChild(chip);
    }
    var texto = crear('div', 'cg-ficha-texto');
    texto.innerHTML = textoAHtml(h.texto);
    cuerpo.appendChild(texto);
    if (h.video) cuerpo.appendChild(bloqueVideo(h, T));
    if (h.fuentes.length) {
      var f = crear('div', 'cg-fuentes');
      f.appendChild(crear('p', 'cg-fuentes-titulo', T.fuentes));
      var ul = crear('ul');
      h.fuentes.forEach(function (fu) {
        var li = crear('li');
        var a = crear('a', null, fu.titulo);
        a.href = fu.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        li.appendChild(a);
        ul.appendChild(li);
      });
      f.appendChild(ul);
      cuerpo.appendChild(f);
    }
    frag.appendChild(cuerpo);
    return frag;
  }

  /*
   * Vídeo de un hecho (ADR 16). Si la web de origen deja incrustarlo, un recuadro
   * que carga su reproductor solo al pulsarlo: hasta entonces no se pide nada a esa
   * web. Debajo, o si no se puede incrustar, el enlace para verlo allí.
   */
  function videoIncrustado(url) {
    var m, t;
    if ((m = /^https?:\/\/(?:www\.|m\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/i.exec(url))) {
      t = /[?&#](?:t|start)=(\d+)s?(?:[&#]|$)/.exec(url);
      return { fuente: 'YouTube', src: 'https://www.youtube-nocookie.com/embed/' + m[1] + '?autoplay=1&rel=0' + (t ? '&start=' + t[1] : '') };
    }
    if ((m = /^https?:\/\/(?:www\.|player\.)?vimeo\.com\/(?:video\/)?(\d+)/i.exec(url))) {
      return { fuente: 'Vimeo', src: 'https://player.vimeo.com/video/' + m[1] + '?dnt=1&autoplay=1' };
    }
    if ((m = /^https?:\/\/(?:www\.)?archive\.org\/(?:details|embed)\/([^\/?#]+)/i.exec(url))) {
      return { fuente: 'Internet Archive', src: 'https://archive.org/embed/' + m[1] + '?autoplay=1' };
    }
    if ((m = /^https?:\/\/commons\.(?:m\.)?wikimedia\.org\/wiki\/(?:File|Archivo|Fitxer|Ficheiro|Fitxategi):([^?#]+\.(?:webm|ogv|ogg|mpe?g|mp4))(?:[?#]|$)/i.exec(url))) {
      return { fuente: 'Wikimedia Commons', src: 'https://commons.wikimedia.org/wiki/File:' + m[1] + '?embedplayer=yes' };
    }
    if ((m = /^https?:\/\/(?:www\.)?rtve\.es\/(?:(?:play|alacarta)\/videos\/(?:[^?#]*\/)?(\d{5,})\/?(?:[?#]|$)|v\/(\d{5,}))/i.exec(url))) {
      return { fuente: 'RTVE', src: 'https://www.rtve.es/drmn/embed/video/' + (m[1] || m[2]) + '/' };
    }
    return null;
  }

  /* Triángulo en la esquina de la miniatura de un hecho con vídeo. */
  function marcaVideo() {
    var s = crear('span', 'cg-con-video');
    s.innerHTML = icono('video');
    return s;
  }

  function nombreWeb(url) {
    var m = /^https?:\/\/(?:www\.)?([^\/?#:]+)/i.exec(url);
    return m ? m[1] : url;
  }

  function bloqueVideo(h, T) {
    var inc = videoIncrustado(h.video);
    var web = inc ? inc.fuente : '';
    // YouTube no deja incrustar en una página abierta desde el disco (error 153): allí, solo el enlace.
    if (inc && inc.fuente === 'YouTube' && location.protocol === 'file:') inc = null;
    var caja = crear('div', 'cg-video');
    var enlace = crear('a', 'cg-enlace-video');
    enlace.href = h.video; enlace.target = '_blank'; enlace.rel = 'noopener noreferrer';
    enlace.innerHTML = icono('video') + '<span></span>';
    enlace.lastChild.textContent = web ? T.verEn + ' ' + web : T.verVideo;
    if (!inc) { caja.appendChild(enlace); return caja; }
    var portada = crear('button', 'cg-video-portada');
    portada.type = 'button';
    portada.innerHTML = '<span class="cg-video-boton">' + icono('video') + '</span><span class="cg-video-texto"></span>';
    var etiqueta = portada.lastChild;
    etiqueta.appendChild(crear('strong', null, h.videoTitulo || T.verVideo));
    etiqueta.appendChild(crear('span', null, T.videoAlPulsar(inc.fuente)));
    portada.setAttribute('aria-label', T.verVideo + ': ' + (h.videoTitulo || h.titulo) + ' (' + inc.fuente + ')');
    portada.addEventListener('click', function () {
      var marco = document.createElement('iframe');
      marco.className = 'cg-video-marco';
      marco.src = inc.src;
      marco.title = (h.videoTitulo || h.titulo) + ' · ' + inc.fuente;
      marco.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
      marco.setAttribute('allowfullscreen', '');
      marco.referrerPolicy = 'strict-origin-when-cross-origin';
      caja.replaceChild(marco, portada);
      marco.focus();
    });
    caja.appendChild(portada);
    caja.appendChild(enlace);
    return caja;
  }

  function figuraImagen(h, T) {
    var fig = crear('figure', 'cg-figura');
    var img = document.createElement('img');
    img.src = h.imagen.src;
    img.alt = h.imagen.alt || h.titulo;
    img.decoding = 'async';
    // Al pulsarla se ve más grande (Visor.ampliarImagen, por delegación en la raíz).
    var boton = crear('button', 'cg-ampliar');
    boton.type = 'button';
    boton.title = T.ampliarImagen;
    boton.setAttribute('aria-label', T.ampliarImagen + ': ' + img.alt);
    boton.appendChild(img);
    fig.appendChild(boton);
    var partes = [h.imagen.autor, h.imagen.licencia].filter(Boolean);
    if (partes.length || h.imagen.fuente) {
      var pie = crear('figcaption', 'cg-credito');
      pie.textContent = partes.join(' · ');
      if (h.imagen.fuente) {
        if (partes.length) pie.appendChild(document.createTextNode(' · '));
        var a = crear('a', null, /commons\.wikimedia\.org/.test(h.imagen.fuente) ? 'Wikimedia Commons' : T.imagen);
        a.href = h.imagen.fuente; a.target = '_blank'; a.rel = 'noopener noreferrer';
        pie.appendChild(a);
      }
      fig.appendChild(pie);
    }
    return fig;
  }

  /* ======================================================================
   * Aplicación del visor: cabecera, vistas y paneles.
   * ==================================================================== */
  /*
   * Opciones (todas voluntarias):
   *   base            carpeta de las imágenes relativas (media/…)
   *   resolverMedia   función src → dirección, para imágenes guardadas en el navegador
   *   enDireccion     false: no lee ni escribe el estado en la dirección (la app)
   *   estado          estado inicial cuando enDireccion es false: { vista, ver, h }
   *   alCambiarEstado función(estado) llamada cuando cambia vista, zona o hecho
   *   alAbrirHecho    función(id) llamada al abrir la ficha de un hecho
   *   botones         [{ texto, titulo, alPulsar }] botones de texto en la cabecera
   */
  function Visor(elemento, datos, opciones) {
    this.el = elemento;
    this.op = opciones || {};
    this.enDireccion = this.op.enDireccion !== false;
    this.datos = datos;
    try {
      this.modelo = preparar(datos, opciones);
    } catch (e) {
      var T0 = textosPara(datos && datos.idioma);
      elemento.textContent = '';
      elemento.appendChild(crear('p', 'cg-error', T0.datosNoValidos));
      return;
    }
    this.T = this.modelo.T;
    this.vista = null;
    this.seleccion = null;
    this.indice = -1; // diapositiva actual (−1: portada)
    this.construir();
    this.leerEstado();
  }

  Visor.prototype.construir = function () {
    var self = this, T = this.T, m = this.modelo;
    var el = this.el;
    el.textContent = '';
    el.classList.add('cg-raiz');
    el.setAttribute('lang', m.idioma);
    aplicarEstilo(el, m.estilo);
    this.aplicarTema(estiloAdaptable(m.estilo) ? leerPreferencia('tema') : null);
    if (m.titulo && this.enDireccion) document.title = m.titulo;

    // Cabecera
    var cab = crear('header', 'cg-cabecera');
    var bloqueTitulo = crear('div', 'cg-titulo-bloque');
    var h1 = crear('h1', 'cg-titulo', m.titulo);
    bloqueTitulo.appendChild(h1);
    cab.appendChild(bloqueTitulo);

    var vistas = crear('div', 'cg-vistas');
    vistas.setAttribute('role', 'tablist');
    vistas.setAttribute('aria-label', T.eje + ' / ' + T.presentacion + ' / ' + T.lista);
    this.botonesVista = {};
    [['eje', T.eje], ['presentacion', T.presentacion], ['lista', T.lista]].forEach(function (d) {
      var b = crear('button', 'cg-vista-boton');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.innerHTML = icono(d[0]) + '<span class="cg-vista-rotulo"></span>';
      b.lastChild.textContent = d[1];
      b.title = d[1];
      b.addEventListener('click', function () { self.cambiarVista(d[0]); });
      vistas.appendChild(b);
      self.botonesVista[d[0]] = b;
    });
    cab.appendChild(vistas);

    var acciones = crear('div', 'cg-acciones');
    this.botonTema = crear('button', 'cg-boton cg-boton-icono');
    this.botonTema.type = 'button';
    this.botonTema.addEventListener('click', function () {
      var oscuro = self.temaEfectivo() === 'oscuro';
      self.aplicarTema(oscuro ? 'claro' : 'oscuro');
      guardarPreferencia('tema', oscuro ? 'claro' : 'oscuro');
    });
    acciones.appendChild(this.botonTema);
    this.botonTema.hidden = !estiloAdaptable(m.estilo);
    // Pantalla completa: solo donde el navegador la permite para una página (no en el iPhone).
    var el0 = this.el;
    if (el0.requestFullscreen || el0.webkitRequestFullscreen) {
      this.botonPantalla = crear('button', 'cg-boton cg-boton-icono');
      this.botonPantalla.type = 'button';
      this.botonPantalla.addEventListener('click', function () { self.alternarPantalla(); });
      acciones.appendChild(this.botonPantalla);
      if (!this.escuchaPantalla) {
        this.escuchaPantalla = true;
        ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (n) {
          document.addEventListener(n, function () { self.actualizarBotonPantalla(); });
        });
      }
      this.actualizarBotonPantalla();
    }
    // Botones que añade quien monta el visor (la página de los enlaces: «Editar una copia»;
    // la aplicación: volver a la lista y «Editar»). Con «icono» y sin «texto», solo el
    // icono; con «alPrincipio», delante del título.
    (this.op.botones || []).forEach(function (d) {
      var b;
      if (d.icono && !d.texto) b = self.botonIcono(d.icono, d.titulo || '', d.alPulsar);
      else {
        b = crear('button', 'cg-boton cg-boton-texto', d.texto);
        b.type = 'button';
        if (d.icono) b.insertAdjacentHTML('afterbegin', icono(d.icono));
        if (d.titulo) b.title = d.titulo;
        b.addEventListener('click', d.alPulsar);
      }
      if (d.menu) { b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false'); }
      if (d.alPrincipio) cab.insertBefore(b, bloqueTitulo);
      else acciones.appendChild(b);
    });
    if (this.enDireccion) {
      // «Editar una copia» donde hay una aplicación a la que llevarla: la página de
      // los enlaces y el ejemplo (lo dice <meta name="cronografia-app">).
      var meta = document.querySelector('meta[name="cronografia-app"]');
      if (meta && /^https?:/.test(location.protocol)) {
        this.urlApp = new URL(meta.content, location.href).href;
        var editar = crear('button', 'cg-boton cg-boton-texto', T.editarCopia);
        editar.type = 'button';
        editar.title = T.editarCopiaAyuda;
        editar.addEventListener('click', function () { self.editarCopia(); });
        acciones.appendChild(editar);
      }
      this.botonGuardar = this.botonIcono('compartir', T.guardarCompartir, function (ev) { ev.stopPropagation(); self.alternarMenuGuardar(); });
      this.botonGuardar.setAttribute('aria-haspopup', 'menu');
      acciones.appendChild(this.botonGuardar);
    }
    var info = crear('button', 'cg-boton cg-boton-icono');
    info.type = 'button';
    info.innerHTML = icono('info');
    info.title = T.informacion;
    info.setAttribute('aria-label', T.informacion);
    info.addEventListener('click', function () { self.abrirInformacion(); });
    acciones.appendChild(info);
    cab.appendChild(acciones);
    el.appendChild(cab);
    this.actualizarBotonTema();

    // Cuerpo
    this.cuerpo = crear(this.enDireccion ? 'main' : 'div', 'cg-cuerpo');
    el.appendChild(this.cuerpo);

    // Panel lateral (ficha o información)
    this.panel = crear(this.enDireccion ? 'aside' : 'div', 'cg-panel');
    this.panel.hidden = true;
    this.panel.setAttribute('aria-live', 'polite');
    var barraPanel = crear('div', 'cg-panel-barra');
    this.panelAnterior = this.botonIcono('anterior', T.anterior, function () { self.pasoFicha(-1); });
    this.panelSiguiente = this.botonIcono('siguiente', T.siguiente, function () { self.pasoFicha(1); });
    var cerrar = this.botonIcono('cerrar', T.cerrar, function () { self.cerrarPanel(); });
    barraPanel.appendChild(this.panelAnterior);
    barraPanel.appendChild(this.panelSiguiente);
    barraPanel.appendChild(crear('span', 'cg-hueco'));
    barraPanel.appendChild(cerrar);
    this.panel.appendChild(barraPanel);
    this.panelContenido = crear('div', 'cg-panel-contenido');
    this.panel.appendChild(this.panelContenido);
    el.appendChild(this.panel);

    // La imagen de un hecho (panel o presentación) se amplía al pulsarla.
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('.cg-ampliar');
      if (b && el.contains(b)) { ev.preventDefault(); self.ampliarImagen(b); }
    });
    el.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Escape') return;
      if (!self.panel.hidden) { self.cerrarPanel(); ev.preventDefault(); }
      else if (self.vista === 'presentacion') { self.salirPresentacion(); ev.preventDefault(); ev.stopPropagation(); }
    });
    // En la página del visor, Escape funciona aunque el foco no esté dentro.
    // Ctrl+P (o el menú del navegador) imprime la hoja preparada, no la pantalla.
    if (!this.escuchaImpresion) {
      this.escuchaImpresion = true;
      window.addEventListener('beforeprint', function () { self.prepararImpresion(); });
    }
    if (this.enDireccion && !this.escuchaEscape) {
      this.escuchaEscape = true;
      document.addEventListener('keydown', function (ev) {
        if (ev.key !== 'Escape' || ev.defaultPrevented || self.el.contains(ev.target)) return;
        if (!self.panel.hidden) self.cerrarPanel();
        else if (self.vista === 'presentacion') self.salirPresentacion();
      });
    }

    if (!m.hechos.length) {
      this.cuerpo.appendChild(crear('p', 'cg-vacio', T.datosVacios));
    }

    if (typeof window.matchMedia === 'function') {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
        self.actualizarBotonTema();
      });
    }
    if (this.enDireccion && !this.escuchaDireccion) {
      this.escuchaDireccion = true;
      window.addEventListener('hashchange', function () {
        if (self.escribiendoEstado) return;
        self.leerEstado();
      });
    }
  };

  Visor.prototype.botonIcono = function (nombre, rotulo, accion) {
    var b = crear('button', 'cg-boton cg-boton-icono');
    b.type = 'button';
    b.innerHTML = icono(nombre);
    b.title = rotulo;
    b.setAttribute('aria-label', rotulo);
    b.addEventListener('click', accion);
    return b;
  };

  /* --- Pantalla completa --- */
  function elementoEnPantalla() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  Visor.prototype.alternarPantalla = function () {
    var el = this.el;
    if (elementoEnPantalla()) {
      (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    } else {
      var pedir = el.requestFullscreen || el.webkitRequestFullscreen;
      var r = pedir.call(el);
      if (r && r.catch) r.catch(function () { /* el navegador la ha negado */ });
    }
  };
  Visor.prototype.actualizarBotonPantalla = function () {
    var dentro = elementoEnPantalla() === this.el;
    var rotulo = dentro ? this.T.salirPantalla : this.T.pantalla;
    [this.botonPantalla, this.botonPantallaPres].forEach(function (b) {
      if (!b) return;
      b.innerHTML = icono(dentro ? 'salirPantalla' : 'pantalla');
      b.title = rotulo;
      b.setAttribute('aria-label', rotulo);
    });
  };

  /* --- Tema claro u oscuro: de serie, el del sistema --- */
  Visor.prototype.temaEfectivo = function () {
    var t = this.el.dataset.tema;
    if (t === 'claro' || t === 'oscuro') return t;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro';
  };
  Visor.prototype.aplicarTema = function (tema) {
    if (tema === 'claro' || tema === 'oscuro') this.el.dataset.tema = tema;
    else delete this.el.dataset.tema;
    this.actualizarBotonTema();
  };
  Visor.prototype.actualizarBotonTema = function () {
    if (!this.botonTema) return;
    var oscuro = this.temaEfectivo() === 'oscuro';
    var rotulo = oscuro ? this.T.temaClaro : this.T.temaOscuro;
    this.botonTema.innerHTML = icono(oscuro ? 'sol' : 'luna');
    this.botonTema.title = rotulo;
    this.botonTema.setAttribute('aria-label', rotulo);
  };

  /* --- Estado en la dirección: vista, zona visible y hecho abierto --- */
  Visor.prototype.leerEstado = function () {
    var p = {};
    if (this.enDireccion) {
      String(location.hash || '').replace(/^#/, '').split('&').forEach(function (par) {
        var i = par.indexOf('=');
        if (i > 0) p[decodeURIComponent(par.slice(0, i))] = decodeURIComponent(par.slice(i + 1));
      });
    } else {
      var e = this.op.estado || {};
      p = { vista: e.vista, ver: e.ver ? e.ver.join(',') : '', h: e.h };
    }
    var vista = { eje: 1, presentacion: 1, lista: 1 }[p.vista] ? p.vista :
      ((this.enDireccion && leerPreferencia('vista')) || 'eje');
    if (!{ eje: 1, presentacion: 1, lista: 1 }[vista]) vista = 'eje';
    var ver = null;
    if (p.ver) {
      var partes = p.ver.split(',').map(Number);
      if (partes.length === 2 && isFinite(partes[0]) && isFinite(partes[1]) && partes[1] > partes[0]) ver = partes;
    }
    var hecho = p.h && this.modelo.porId[p.h] ? this.modelo.porId[p.h] : null;
    this.cambiarVista(vista, { ver: ver, hecho: hecho, desdeEstado: true, resaltar: !!hecho && this.enDireccion });
  };

  Visor.prototype.estado = function () {
    return {
      vista: this.vista,
      ver: this.eje && this.vista !== 'lista' ? [this.eje.t0, this.eje.t1] : null,
      h: this.seleccion && (this.vista === 'presentacion' || !this.panel.hidden) ? this.seleccion : null
    };
  };

  Visor.prototype.escribirEstado = function () {
    if (this.op.alCambiarEstado) this.op.alCambiarEstado(this.estado());
    if (!this.enDireccion) return;
    // Se conserva lo que no es del visor (por ejemplo, «d=», el contenido de un enlace).
    var partes = String(location.hash || '').replace(/^#/, '').split('&').filter(function (par) {
      return par && !/^(vista|ver|h)=/.test(par);
    });
    partes.push('vista=' + this.vista);
    if (this.eje && this.vista !== 'lista') {
      partes.push('ver=' + this.eje.t0.toFixed(4) + ',' + this.eje.t1.toFixed(4));
    }
    if (this.seleccion) partes.push('h=' + encodeURIComponent(this.seleccion));
    var hash = '#' + partes.join('&');
    if (hash !== location.hash) {
      this.escribiendoEstado = true;
      try { history.replaceState(null, '', hash); } catch (e) { /* file:// en algunos navegadores */ }
      var self = this;
      setTimeout(function () { self.escribiendoEstado = false; }, 0);
    }
  };

  Visor.prototype.programarEstado = function () {
    var self = this;
    clearTimeout(this.temporizadorEstado);
    this.temporizadorEstado = setTimeout(function () { self.escribirEstado(); }, 350);
  };

  /* --- Vistas --- */
  Visor.prototype.cambiarVista = function (vista, opciones) {
    opciones = opciones || {};
    var self = this, m = this.modelo;
    Object.keys(this.botonesVista).forEach(function (k) {
      var activo = k === vista;
      self.botonesVista[k].classList.toggle('cg-activo', activo);
      self.botonesVista[k].setAttribute('aria-selected', activo ? 'true' : 'false');
    });
    var verAnterior = this.eje ? [this.eje.t0, this.eje.t1] : null;
    if (vista === 'presentacion' && this.vista && this.vista !== 'presentacion') this.vistaAntes = this.vista;
    this.vista = vista;
    // La presentación ocupa todo: sin la barra de arriba (ADR 8).
    this.el.classList.toggle('cg-inmersivo', vista === 'presentacion');
    if (this.enDireccion) guardarPreferencia('vista', vista);
    this.cuerpo.textContent = '';
    this.cuerpo.className = 'cg-cuerpo cg-cuerpo-' + vista;
    this.eje = null;
    if (!opciones.desdeEstado && vista !== 'eje') this.cerrarPanel(true);
    if (!m.hechos.length) { this.cuerpo.appendChild(crear('p', 'cg-vacio', this.T.datosVacios)); return; }

    var ver = opciones.ver || verAnterior;
    if (vista === 'eje') this.montarEje(ver, opciones);
    else if (vista === 'presentacion') this.montarPresentacion(ver, opciones);
    else this.montarLista(opciones);
    this.escribirEstado();
  };

  Visor.prototype.montarEje = function (ver, opciones) {
    var self = this, m = this.modelo;
    var caja = crear('div', 'cg-eje-caja');
    this.cuerpo.appendChild(caja);
    this.eje = new Eje(caja, m, {
      alPulsar: function (h) { self.abrirFicha(h); },
      alCambiarVista: function () { self.programarEstado(); }
    });
    if (ver) this.eje.fijar(ver[0], ver[1]);
    else if (m.vistaInicial) this.eje.fijar(m.vistaInicial.t0, m.vistaInicial.t1);
    else this.eje.verTodo(false);
    if (opciones.hecho) {
      this.abrirFicha(opciones.hecho, { sinMover: !!ver, resaltar: opciones.resaltar });
    } else if (this.seleccion && !this.panel.hidden && m.porId[this.seleccion]) {
      this.eje.seleccionar(this.seleccion);
    }
    this.eje.dibujar();
  };

  Visor.prototype.montarLista = function (opciones) {
    var self = this, m = this.modelo, T = this.T;
    var lista = crear('ol', 'cg-lista');
    var eraActual = null;
    m.hechos.forEach(function (h) {
      var era = null;
      m.eras.forEach(function (e) { if (h.t0 >= e.t0 && h.t0 < e.t1) era = e; });
      if (era && era !== eraActual) {
        eraActual = era;
        var cab = crear('li', 'cg-lista-era');
        cab.appendChild(crear('h2', null, era.nombre));
        lista.appendChild(cab);
      }
      var li = crear('li', 'cg-lista-item');
      var b = crear('button', 'cg-lista-boton');
      b.type = 'button';
      b.style.setProperty('--cg-color', h.carril.color);
      b.dataset.id = h.id;
      if (h.imagen) {
        var img = document.createElement('img');
        img.src = h.imagen.src; img.alt = ''; img.loading = 'lazy'; img.className = 'cg-lista-img';
        var marco = crear('span', 'cg-lista-marco');
        marco.appendChild(img);
        if (h.video) marco.appendChild(marcaVideo());
        b.appendChild(marco);
      }
      var txt = crear('span', 'cg-lista-txt');
      var rotuloFecha = crear('span', 'cg-lista-fecha', textoFechasHecho(h, T));
      if (h.video && !h.imagen) rotuloFecha.insertAdjacentHTML('afterbegin', icono('video'));
      txt.appendChild(rotuloFecha);
      txt.appendChild(crear('span', 'cg-lista-titulo', h.titulo));
      if (h.carril.nombre) txt.appendChild(crear('span', 'cg-lista-carril', h.carril.nombre));
      if (h.video) { txt.appendChild(crear('span', 'cg-solo-lector', ', ' + T.conVideo)); b.title = T.conVideo; }
      b.appendChild(txt);
      b.addEventListener('click', function () { self.abrirFicha(h); });
      li.appendChild(b);
      lista.appendChild(li);
    });
    this.cuerpo.appendChild(lista);
    if (opciones.hecho) this.abrirFicha(opciones.hecho, { resaltar: opciones.resaltar });
  };

  /* --- Panel lateral con la ficha del hecho --- */
  Visor.prototype.abrirFicha = function (h, opciones) {
    opciones = opciones || {};
    var self = this;
    this.seleccion = h.id;
    this.panel.hidden = false;
    this.panel.classList.remove('cg-panel-info');
    this.panelAnterior.hidden = false;
    this.panelSiguiente.hidden = false;
    this.panelAnterior.disabled = h.orden === 0;
    this.panelSiguiente.disabled = h.orden === this.modelo.hechos.length - 1;
    this.panelContenido.textContent = '';
    this.panelContenido.appendChild(contenidoHecho(h, this.T));
    this.panelContenido.scrollTop = 0;
    this.el.classList.add('cg-con-panel');
    if (this.eje) {
      this.eje.seleccionar(h.id);
      if (!opciones.sinMover) {
        var estrecho = this.el.clientWidth < 760;
        // Con el panel abierto a la derecha, el hecho se lleva a la parte visible.
        this.eje.mostrarHecho(h, estrecho ? { margenDerecho: 0.1 } : { margenDerecho: 0.45, desplazamiento: 0.18 });
      }
      if (opciones.resaltar) this.resaltar(this.eje.tarjetas[h.id]);
    }
    if (this.vista === 'lista') {
      var b = this.cuerpo.querySelector('[data-id="' + cssEscape(h.id) + '"]');
      if (b) {
        this.cuerpo.querySelectorAll('.cg-lista-boton.cg-activo').forEach(function (x) { x.classList.remove('cg-activo'); });
        b.classList.add('cg-activo');
        if (opciones.resaltar) { b.scrollIntoView({ block: 'center' }); this.resaltar(b); }
      }
    }
    if (!opciones.resaltar) {
      var t = this.panelContenido.querySelector('.cg-ficha-titulo');
      if (t && !opciones.sinFoco) setTimeout(function () { t.focus({ preventScroll: true }); }, 30);
    }
    if (this.op.alAbrirHecho && !opciones.silencioso) this.op.alAbrirHecho(h.id);
    this.escribirEstado();
    void self;
  };

  Visor.prototype.pasoFicha = function (d) {
    var h = this.modelo.porId[this.seleccion];
    if (!h) return;
    var otro = this.modelo.hechos[h.orden + d];
    if (otro) this.abrirFicha(otro, { sinFoco: true });
  };

  Visor.prototype.cerrarPanel = function (silencioso) {
    if (this.panel.hidden) return;
    var id = this.seleccion;
    this.panel.hidden = true;
    this.el.classList.remove('cg-con-panel');
    if (this.vista !== 'presentacion') this.seleccion = null;
    if (this.eje && this.vista === 'eje') {
      this.eje.seleccionar(null);
      if (id && this.eje.tarjetas[id] && !silencioso) this.eje.tarjetas[id].focus({ preventScroll: true });
    }
    if (!silencioso) this.escribirEstado();
  };

  /* Efecto breve al llegar desde un enlace, cuando la página ya está quieta. */
  Visor.prototype.resaltar = function (el) {
    if (!el) return;
    setTimeout(function () {
      el.classList.remove('cg-resalte');
      void el.offsetWidth;
      el.classList.add('cg-resalte');
      setTimeout(function () { el.classList.remove('cg-resalte'); }, 1800);
    }, movimientoReducido ? 0 : 650);
  };

  /* --- Para la aplicación: datos nuevos sin perder vista, zona ni hecho --- */
  Visor.prototype.actualizar = function (datos) {
    var antes = this.modelo ? this.estado() : { vista: 'eje' };
    var panelAbierto = this.panel && !this.panel.hidden && !this.panel.classList.contains('cg-panel-info');
    try {
      this.modelo = preparar(datos, this.op);
    } catch (e) {
      return;
    }
    this.datos = datos;
    this.T = this.modelo.T;
    var sel = this.seleccion;
    this.eje = null;
    this.construir();
    var hecho = sel && this.modelo.porId[sel] ? this.modelo.porId[sel] : null;
    this.seleccion = hecho && (panelAbierto || antes.vista === 'presentacion') ? hecho.id : null;
    this.cambiarVista(antes.vista || 'eje', { ver: antes.ver, desdeEstado: true });
    if (this.seleccion && antes.vista !== 'presentacion') this.abrirFicha(hecho, { sinMover: true, sinFoco: true, silencioso: true });
  };

  /* Abre un hecho desde fuera (el editor): ficha en el eje y la lista, diapositiva en la presentación. */
  Visor.prototype.mostrar = function (id) {
    var h = this.modelo && this.modelo.porId[id];
    if (!h) return;
    if (this.vista === 'presentacion') this.irA(h.orden);
    else this.abrirFicha(h, { sinFoco: true, silencioso: true });
  };

  /* --- Información y créditos --- */
  Visor.prototype.abrirInformacion = function () {
    var self = this, m = this.modelo, T = this.T;
    this.panel.hidden = false;
    this.panel.classList.add('cg-panel-info');
    this.panelAnterior.hidden = true;
    this.panelSiguiente.hidden = true;
    this.el.classList.add('cg-con-panel');
    var c = this.panelContenido;
    c.textContent = '';
    var cuerpo = crear('div', 'cg-ficha-cuerpo');
    var t = crear('h2', 'cg-ficha-titulo', m.titulo);
    t.tabIndex = -1;
    cuerpo.appendChild(t);
    if (m.descripcion) cuerpo.appendChild(crear('p', 'cg-info-descripcion', m.descripcion));
    var dl = crear('dl', 'cg-info-datos');
    function fila(nombre, valor) {
      if (!valor) return;
      dl.appendChild(crear('dt', null, nombre));
      var dd = crear('dd');
      if (valor.nodeType) dd.appendChild(valor); else dd.textContent = valor;
      dl.appendChild(dd);
    }
    fila(T.autoria, m.autoria);
    fila(T.licencia, enlaceLicencia(m.licencia));
    fila(T.carriles, m.carriles.map(function (x) { return x.nombre; }).filter(Boolean).join(' · '));
    var primero = m.hechos[0], ultimo = m.hechos[m.hechos.length - 1];
    if (primero) fila('', T.hechos(m.hechos.length) + ' · ' + textoFecha(primero.fechaInicio, T) + ' – ' +
      textoFecha(ultimo.fechaFin || ultimo.fechaInicio, T));
    cuerpo.appendChild(dl);

    var conImagen = m.hechos.filter(function (h) { return h.imagen; });
    if (conImagen.length) {
      cuerpo.appendChild(crear('h3', 'cg-info-subtitulo', T.creditosImagenes));
      var ul = crear('ul', 'cg-info-creditos');
      conImagen.forEach(function (h) {
        var li = crear('li');
        li.appendChild(crear('strong', null, h.titulo));
        var partes = [h.imagen.autor, h.imagen.licencia].filter(Boolean).join(' · ');
        if (partes) li.appendChild(document.createTextNode(': ' + partes));
        if (h.imagen.fuente) {
          li.appendChild(document.createTextNode(' · '));
          var a = crear('a', null, /commons\.wikimedia/.test(h.imagen.fuente) ? 'Wikimedia Commons' : T.imagen);
          a.href = h.imagen.fuente; a.target = '_blank'; a.rel = 'noopener noreferrer';
          li.appendChild(a);
        }
        ul.appendChild(li);
      });
      cuerpo.appendChild(ul);
    }

    var pie = crear('div', 'cg-info-pie');
    var p1 = crear('p');
    p1.appendChild(document.createTextNode(T.hechoCon + ' '));
    var a1 = crear('a', null, 'Cronografía ' + VERSION);
    a1.href = WEB; a1.target = '_blank'; a1.rel = 'noopener';
    p1.appendChild(a1);
    p1.appendChild(document.createTextNode(', ' + T.programaDe + ' '));
    var a2 = crear('a', null, 'Juan José de Haro');
    a2.href = 'https://jjdeharo.github.io/'; a2.target = '_blank'; a2.rel = 'noopener';
    p1.appendChild(a2);
    p1.appendChild(document.createTextNode('. ' + T.codigo + ': AGPL-3.0. ' + T.iconos + ': Lucide (ISC).'));
    pie.appendChild(p1);
    pie.appendChild(crear('p', null, T.avisoIA));
    cuerpo.appendChild(pie);
    c.appendChild(cuerpo);
    setTimeout(function () { t.focus({ preventScroll: true }); }, 30);
    void self;
  };

  function enlaceLicencia(lic) {
    if (!lic) return '';
    var m = /^CC (BY(?:-NC)?(?:-SA|-ND)?) (\d\.\d)$/i.exec(lic.trim());
    if (m) {
      var a = crear('a', null, lic);
      a.href = 'https://creativecommons.org/licenses/' + m[1].toLowerCase() + '/' + m[2] + '/deed.es';
      a.target = '_blank'; a.rel = 'noopener noreferrer';
      return a;
    }
    if (/^CC0/i.test(lic)) {
      var b = crear('a', null, lic);
      b.href = 'https://creativecommons.org/publicdomain/zero/1.0/deed.es';
      b.target = '_blank'; b.rel = 'noopener noreferrer';
      return b;
    }
    return lic;
  }

  /* ======================================================================
   * Presentación: un hecho por pantalla y la tira del tiempo debajo.
   * ==================================================================== */
  Visor.prototype.montarPresentacion = function (ver, opciones) {
    var self = this, m = this.modelo, T = this.T;
    this.cerrarPanel(true);
    var escena = crear('div', 'cg-escena');
    this.botonAnterior = crear('button', 'cg-nav cg-nav-anterior');
    this.botonSiguiente = crear('button', 'cg-nav cg-nav-siguiente');
    [this.botonAnterior, this.botonSiguiente].forEach(function (b, i) {
      b.type = 'button';
      b.innerHTML = icono(i ? 'siguiente' : 'anterior') + '<span class="cg-solo-lector"></span><span class="cg-nav-txt"><span class="cg-nav-fecha"></span><span class="cg-nav-titulo"></span></span>';
      b.addEventListener('click', function () { self.irA(self.indice + (i ? 1 : -1)); });
    });
    // Las diapositivas van una encima de otra en su caja, para poder pasar de una a
    // otra con una transición (la que sale y la que entra se ven a la vez).
    this.diapos = crear('div', 'cg-diapos');
    this.diapo = null;
    escena.appendChild(this.botonAnterior);
    escena.appendChild(this.diapos);
    escena.appendChild(this.botonSiguiente);
    var salida = crear('div', 'cg-salida');
    if (this.el.requestFullscreen || this.el.webkitRequestFullscreen) {
      this.botonPantallaPres = crear('button', 'cg-boton cg-boton-icono');
      this.botonPantallaPres.type = 'button';
      this.botonPantallaPres.addEventListener('click', function () { self.alternarPantalla(); });
      salida.appendChild(this.botonPantallaPres);
      this.actualizarBotonPantalla();
    }
    salida.appendChild(this.botonIcono('cerrar', T.salirPresentacion, function () { self.salirPresentacion(); }));
    escena.appendChild(salida);
    if (this.enDireccion) escena.appendChild(crear('h1', 'cg-solo-lector', m.titulo));
    this.cuerpo.appendChild(escena);

    var tira = crear('div', 'cg-tira');
    this.cuerpo.appendChild(tira);
    this.eje = new Eje(tira, m, {
      compacto: true,
      alPulsar: function (h) { self.irA(h.orden); },
      alCambiarVista: function () { self.programarEstado(); }
    });

    // Deslizar con el dedo para pasar.
    var inicio = null;
    escena.addEventListener('pointerdown', function (ev) {
      if (ev.pointerType === 'mouse') return;
      inicio = { x: ev.clientX, y: ev.clientY };
    });
    escena.addEventListener('pointerup', function (ev) {
      if (!inicio) return;
      var dx = ev.clientX - inicio.x, dy = ev.clientY - inicio.y;
      inicio = null;
      if (Math.abs(dx) > 60 && Math.abs(dy) < Math.abs(dx) * 0.6) self.irA(self.indice + (dx < 0 ? 1 : -1));
    });
    escena.addEventListener('pointercancel', function () { inicio = null; });

    this.cuerpo.tabIndex = -1;
    this.cuerpo.addEventListener('keydown', function (ev) {
      if (ev.target.closest && ev.target.closest('.cg-eje')) return;
      if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { self.irA(self.indice + 1); ev.preventDefault(); }
      if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { self.irA(self.indice - 1); ev.preventDefault(); }
    });

    var span = m.vistaInicial ? m.vistaInicial.t1 - m.vistaInicial.t0 : (m.tMax - m.tMin) / 3;
    if (ver) this.eje.fijar(ver[0], ver[1]);
    else this.eje.fijar(m.tMin - span * 0.1, m.tMin + span * 0.9);
    var indice = opciones.hecho ? opciones.hecho.orden : (this.seleccion && m.porId[this.seleccion] ? m.porId[this.seleccion].orden : -1);
    this.irA(indice, { sinAnimar: true, sinMover: !!ver });
    this.eje.dibujar();
  };

  /* ======================================================================
   * Imagen ampliada: crece desde su sitio hasta ocupar la pantalla y vuelve
   * al cerrarla (Escape, la ×, o un clic fuera de la imagen). Va dentro de la
   * raíz, para que se vea también en pantalla completa (ADR 17).
   * ==================================================================== */
  Visor.prototype.ampliarImagen = function (boton) {
    var self = this, T = this.T;
    var mini = boton.querySelector('img');
    if (!mini || this.lupa) return;
    var lupa = crear('div', 'cg-lupa');
    lupa.setAttribute('role', 'dialog');
    lupa.setAttribute('aria-modal', 'true');
    lupa.setAttribute('aria-label', mini.alt || T.imagen);
    var velo = crear('div', 'cg-lupa-velo');
    var img = document.createElement('img');
    img.className = 'cg-lupa-img';
    img.src = mini.currentSrc || mini.src;
    img.alt = mini.alt;
    var cerrar = crear('button', 'cg-lupa-cerrar');
    cerrar.type = 'button';
    cerrar.title = T.cerrar;
    cerrar.setAttribute('aria-label', T.cerrar);
    cerrar.innerHTML = icono('cerrar');
    lupa.appendChild(velo);
    lupa.appendChild(img);
    lupa.appendChild(cerrar);
    this.el.appendChild(lupa);
    this.lupa = { el: lupa, img: img, origen: boton };

    function caja(r) {
      img.style.left = r.left + 'px'; img.style.top = r.top + 'px';
      img.style.width = r.width + 'px'; img.style.height = r.height + 'px';
    }
    function rectMini() {
      var r = mini.getBoundingClientRect();
      return { left: r.left, top: r.top, width: r.width, height: r.height };
    }
    function grande() {
      var ancho = img.naturalWidth || mini.naturalWidth || 4, alto = img.naturalHeight || mini.naturalHeight || 3;
      var margen = window.innerWidth < 600 ? 10 : 28;
      var maxW = window.innerWidth - margen * 2, maxH = window.innerHeight - margen * 2 - 44;
      var escala = Math.min(maxW / ancho, maxH / alto);
      // No se estira más del doble de su tamaño real, para que no se vea borrosa.
      escala = Math.min(escala, Math.max(2, mini.getBoundingClientRect().width / ancho));
      var w = ancho * escala, h = alto * escala;
      return { left: (window.innerWidth - w) / 2, top: (window.innerHeight - h) / 2 + 10, width: w, height: h };
    }
    this.lupa.colocar = function () { caja(grande()); };
    this.lupa.alRedimensionar = function () { if (self.lupa) self.lupa.colocar(); };
    this.lupa.alTecla = function (ev) {
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); self.cerrarLupa(); }
      else if (ev.key === 'Tab') { ev.preventDefault(); cerrar.focus(); }
    };
    lupa.addEventListener('click', function (ev) { if (ev.target !== img) self.cerrarLupa(); });
    window.addEventListener('resize', this.lupa.alRedimensionar);
    document.addEventListener('keydown', this.lupa.alTecla, true);

    caja(rectMini());
    lupa.getBoundingClientRect(); // fija la posición de partida antes de animar
    lupa.classList.add('cg-lupa-abierta');
    if (img.complete && img.naturalWidth) this.lupa.colocar();
    else img.addEventListener('load', function () { if (self.lupa && self.lupa.img === img) self.lupa.colocar(); });
    requestAnimationFrame(function () { if (self.lupa && self.lupa.img === img) self.lupa.colocar(); });
    cerrar.focus({ preventScroll: true });
  };

  Visor.prototype.cerrarLupa = function () {
    var l = this.lupa;
    if (!l) return;
    this.lupa = null;
    window.removeEventListener('resize', l.alRedimensionar);
    document.removeEventListener('keydown', l.alTecla, true);
    var mini = l.origen.querySelector('img');
    var visible = mini && l.origen.isConnected && mini.getBoundingClientRect().width > 0;
    l.el.classList.remove('cg-lupa-abierta');
    if (visible && !movimientoReducido) {
      var r = mini.getBoundingClientRect();
      l.img.style.left = r.left + 'px'; l.img.style.top = r.top + 'px';
      l.img.style.width = r.width + 'px'; l.img.style.height = r.height + 'px';
    }
    setTimeout(function () { l.el.remove(); }, movimientoReducido ? 0 : 320);
    if (visible) l.origen.focus({ preventScroll: true });
  };

  Visor.prototype.salirPresentacion = function () {
    this.cambiarVista(this.vistaAntes && this.vistaAntes !== 'presentacion' ? this.vistaAntes : 'eje');
  };

  Visor.prototype.irA = function (indice, opciones) {
    opciones = opciones || {};
    var m = this.modelo, T = this.T, self = this;
    indice = limitar(indice, -1, m.hechos.length - 1);
    if (this.op.alAbrirHecho && m.hechos[indice] && indice !== this.indice && !opciones.sinAnimar) this.op.alAbrirHecho(m.hechos[indice].id);
    var adelante = indice > this.indice;
    this.indice = indice;
    var h = m.hechos[indice] || null;
    this.seleccion = h ? h.id : null;
    var viejo = this.diapo;
    var d = crear('article', 'cg-diapo' + (h ? '' : ' cg-diapo-portada') + (h && h.imagen ? ' cg-con-img' : ''));
    d.setAttribute('aria-live', 'polite');
    this.diapos.appendChild(d);
    this.diapo = d;
    if (viejo) {
      if (opciones.sinAnimar || movimientoReducido || m.estilo.transicion === 'ninguna' || !d.animate) viejo.remove();
      else transicionDiapositiva(viejo, d, adelante, m.estilo.transicion);
    }
    if (h) {
      d.style.setProperty('--cg-color', h.carril.color);
      if (h.imagen) {
        var medio = crear('div', 'cg-diapo-medio');
        medio.appendChild(figuraImagen(h, T));
        d.appendChild(medio);
      }
      var texto = crear('div', 'cg-diapo-texto');
      texto.appendChild(contenidoHecho(h, T, { sinImagen: true }));
      d.appendChild(texto);
    } else {
      var p = crear('div', 'cg-portada');
      p.appendChild(crear('h2', 'cg-portada-titulo', m.titulo));
      if (m.descripcion) p.appendChild(crear('p', 'cg-portada-descripcion', m.descripcion));
      var primero = m.hechos[0], ultimo = m.hechos[m.hechos.length - 1];
      p.appendChild(crear('p', 'cg-portada-meta', T.hechos(m.hechos.length) + ' · ' +
        textoFecha(primero.fechaInicio, T) + ' – ' + textoFecha(ultimo.fechaFin || ultimo.fechaInicio, T)));
      if (m.autoria) p.appendChild(crear('p', 'cg-portada-meta', m.autoria));
      var empezar = crear('button', 'cg-boton cg-boton-principal', T.empezar);
      empezar.type = 'button';
      empezar.addEventListener('click', function () { self.irA(0); });
      p.appendChild(empezar);
      d.appendChild(p);
    }
    this.rotularNav(this.botonAnterior, m.hechos[indice - 1], indice - 1 === -1, indice <= -1);
    this.rotularNav(this.botonSiguiente, m.hechos[indice + 1], false, indice >= m.hechos.length - 1);
    if (this.eje) {
      this.eje.seleccionar(h ? h.id : null);
      if (h && !opciones.sinMover) this.eje.mostrarHecho(h, { centrar: true });
    }
    this.escribirEstado();
  };

  /* La diapositiva que sale y la que entra, a la vez (ADR 8). */
  function transicionDiapositiva(viejo, nuevo, adelante, tipo) {
    var duracion = 480, curva = 'cubic-bezier(0.4, 0, 0.2, 1)', d = adelante ? 1 : -1;
    viejo.classList.add('cg-diapo-saliendo');
    viejo.removeAttribute('aria-live');
    viejo.setAttribute('aria-hidden', 'true');
    var sale, entra;
    if (tipo === 'fundido') {
      duracion = 420;
      sale = [{ opacity: 1 }, { opacity: 0 }];
      entra = [{ opacity: 0 }, { opacity: 1 }];
    } else if (tipo === 'acercar') {
      sale = [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.06)' }];
      entra = [{ opacity: 0, transform: 'scale(0.94)' }, { opacity: 1, transform: 'scale(1)' }];
    } else {
      sale = [{ transform: 'translateX(0)' }, { transform: 'translateX(' + (-100 * d) + '%)' }];
      entra = [{ transform: 'translateX(' + (100 * d) + '%)' }, { transform: 'translateX(0)' }];
    }
    var animacion = viejo.animate(sale, { duration: duracion, easing: curva, fill: 'forwards' });
    nuevo.animate(entra, { duration: duracion, easing: curva });
    var quitar = function () { if (viejo.parentNode) viejo.remove(); };
    animacion.onfinish = quitar;
    setTimeout(quitar, duracion + 200);
  }

  Visor.prototype.rotularNav = function (boton, h, esPortada, desactivado) {
    var T = this.T;
    boton.disabled = desactivado;
    boton.querySelector('.cg-nav-fecha').textContent = h ? textoFechasHecho(h, T) : '';
    boton.querySelector('.cg-nav-titulo').textContent = h ? h.titulo : (esPortada ? T.portada : '');
    var direccion = boton.classList.contains('cg-nav-anterior') ? T.anterior : T.siguiente;
    boton.querySelector('.cg-solo-lector').textContent = direccion + (h || esPortada ? ': ' : '') + (!h && esPortada ? T.portada : '');
    boton.title = direccion + (h ? ': ' + h.titulo : (esPortada ? ': ' + T.portada : ''));
  };

  /* ======================================================================
   * Guardar o imprimir (ADR 12)
   * ==================================================================== */
  Visor.prototype.alternarMenuGuardar = function () {
    var self = this, T = this.T;
    if (this.menuGuardar) { this.cerrarMenuGuardar(); return; }
    var menu = crear('div', 'cg-menu');
    menu.setAttribute('role', 'menu');
    function opcion(ic, rotulo, ayuda, accion, aviso) {
      var b = crear('button', 'cg-menu-opcion');
      b.type = 'button';
      b.setAttribute('role', 'menuitem');
      b.innerHTML = icono(ic) + '<span><strong></strong><small></small></span>';
      b.querySelector('strong').textContent = rotulo;
      b.querySelector('small').textContent = ayuda;
      if (aviso) b.lastChild.appendChild(crear('small', 'cg-menu-aviso', aviso));
      b.addEventListener('click', function () { self.cerrarMenuGuardar(); accion(); });
      menu.appendChild(b);
    }
    if (/^https?:/.test(location.protocol)) opcion('descargar', T.guardarDisco, T.guardarDiscoAyuda, function () { self.guardarPaquete(); });
    var fuera = datosParaEnlace(this.datos, location.href).sinImagen;
    opcion('cadena', T.copiarEnlace, T.copiarEnlaceAyuda, function () { self.copiarEnlace(); }, fuera ? T.fotosFuera(fuera) : null);
    if (navigator.share) opcion('enviar', T.enviar, T.enviarAyuda, function () { self.enviarEnlace(); });
    opcion('codigo', T.incrustar, T.incrustarAyuda, function () { self.copiarIncrustar(); });
    opcion('imagenIcono', T.imagenPNG, T.imagenPNGAyuda, function () { self.guardarImagen(); });
    opcion('imprimir', T.imprimir, T.imprimirAyuda, function () { self.imprimir(); });
    this.el.appendChild(menu);
    this.menuGuardar = menu;
    menu.querySelector('button').focus();
    this.alCerrarMenuGuardar = function (ev) {
      if (ev.type === 'keydown' && ev.key !== 'Escape') return;
      if (ev.type === 'click' && menu.contains(ev.target)) return;
      self.cerrarMenuGuardar();
    };
    setTimeout(function () {
      document.addEventListener('click', self.alCerrarMenuGuardar);
      document.addEventListener('keydown', self.alCerrarMenuGuardar);
    }, 0);
  };
  Visor.prototype.cerrarMenuGuardar = function () {
    if (!this.menuGuardar) return;
    this.menuGuardar.remove();
    this.menuGuardar = null;
    document.removeEventListener('click', this.alCerrarMenuGuardar);
    document.removeEventListener('keydown', this.alCerrarMenuGuardar);
  };

  /* --- Guardar en el disco: el paquete, hecho desde la propia página --- */
  Visor.prototype.guardarPaquete = function () {
    var self = this, T = this.T;
    this.avisar(T.preparandoPaquete);
    crearPaquete(this.datos, { base: location.href, traerExternas: true }).then(function (r) {
      descargarBytes(r.bytes, r.nombre, 'application/zip');
      self.avisar(T.paqueteListo(r.nombre) + ' ' + T.comoVerla + (r.fuera ? ' ' + T.imagenesFuera(r.fuera) : ''), null, true);
    }).catch(function (e) { self.avisar(String((e && e.message) || e)); });
  };

  /* --- Compartir desde el visor (ADR 11) --- */
  Visor.prototype.crearEnlace = function () {
    return crearEnlace(this.datos, this.op.baseEnlace || BASE_ENLACE, location.href);
  };
  Visor.prototype.copiarEnlace = function () {
    var self = this, T = this.T;
    this.crearEnlace().then(function (r) {
      return copiarTexto(r.enlace).then(function () {
        self.avisar(T.enlaceCopiado + (r.sinImagen ? ' ' + T.fotosFuera(r.sinImagen) : ''));
      });
    });
  };
  Visor.prototype.enviarEnlace = function () {
    var self = this;
    this.crearEnlace().then(function (r) {
      return navigator.share({ title: self.modelo.titulo, url: r.enlace });
    }).catch(function () { /* cancelado */ });
  };
  Visor.prototype.copiarIncrustar = function () {
    var self = this, T = this.T;
    this.crearEnlace().then(function (r) {
      return copiarTexto(codigoIncrustar(r.enlace, self.modelo.titulo)).then(function () {
        self.avisar(T.codigoCopiado + (r.sinImagen ? ' ' + T.fotosFuera(r.sinImagen) : ''));
      });
    });
  };
  /* Pasa la línea a la aplicación: las imágenes del paquete, con su dirección completa. */
  Visor.prototype.editarCopia = function () {
    var copia = JSON.parse(JSON.stringify(this.datos));
    (copia.hechos || []).forEach(function (h) {
      if (h.imagen && h.imagen.src && !/^https?:/i.test(h.imagen.src)) h.imagen.src = new URL(h.imagen.src, location.href).href;
    });
    var extra = this.op.importar || {};
    localStorage.setItem('cronografia-importar', JSON.stringify({ datos: copia, avisos: extra.avisos || [], buscar: extra.buscar || {} }));
    location.href = this.urlApp + '#/importar';
  };

  /* Aviso breve abajo, que se cierra al tocarlo. */
  /* fijo: se queda hasta que se toca (para lo que hay que leer con calma). */
  Visor.prototype.avisar = function (texto, accion, fijo) {
    var viejo = this.el.querySelector('.cg-aviso');
    if (viejo) viejo.remove();
    var a = crear('div', 'cg-aviso', texto);
    a.setAttribute('role', 'status');
    if (accion) {
      var b = crear('button', 'cg-aviso-accion', accion.rotulo);
      b.type = 'button';
      b.addEventListener('click', function (ev) { ev.stopPropagation(); a.remove(); accion.hacer(); });
      a.appendChild(b);
    }
    a.addEventListener('click', function () { a.remove(); });
    this.el.appendChild(a);
    if (!fijo) setTimeout(function () { if (a.parentNode) a.remove(); }, 8000);
    else a.classList.add('cg-aviso-fijo');
  };

  /* --- Hoja para imprimir: todos los hechos por eras, con imágenes y fuentes --- */
  Visor.prototype.prepararImpresion = function () {
    var m = this.modelo, T = this.T;
    if (!m) return;
    var viejo = this.el.querySelector('.cg-impresion');
    if (viejo) viejo.remove();
    var hoja = crear('div', 'cg-impresion');
    hoja.appendChild(crear('h1', null, m.titulo));
    if (m.descripcion) hoja.appendChild(crear('p', 'cg-imp-descripcion', m.descripcion));
    var primero = m.hechos[0], ultimo = m.hechos[m.hechos.length - 1];
    var meta = [];
    if (primero) meta.push(T.hechos(m.hechos.length) + ' · ' + textoFecha(primero.fechaInicio, T) + ' – ' + textoFecha(ultimo.fechaFin || ultimo.fechaInicio, T));
    if (m.autoria) meta.push(m.autoria);
    if (m.licencia) meta.push(m.licencia);
    hoja.appendChild(crear('p', 'cg-imp-meta', meta.join(' · ')));
    if (m.carriles.length > 1) {
      var ley = crear('p', 'cg-imp-leyenda');
      m.carriles.forEach(function (c) {
        if (!c.nombre) return;
        var chip = crear('span', 'cg-chip', c.nombre);
        chip.style.setProperty('--cg-color', c.color);
        ley.appendChild(chip);
      });
      hoja.appendChild(ley);
    }
    var eraActual = null;
    m.hechos.forEach(function (h) {
      var era = null;
      m.eras.forEach(function (e) { if (h.t0 >= e.t0 && h.t0 < e.t1) era = e; });
      if (era && era !== eraActual) { eraActual = era; hoja.appendChild(crear('h2', 'cg-imp-era', era.nombre)); }
      var art = crear('article', 'cg-imp-hecho');
      art.style.setProperty('--cg-color', h.carril.color);
      if (h.imagen) {
        var img = document.createElement('img');
        img.src = h.imagen.src; img.alt = h.imagen.alt || h.titulo;
        art.appendChild(img);
      }
      art.appendChild(crear('p', 'cg-imp-fecha', textoFechasHecho(h, T) + (h.carril.nombre && m.carriles.length > 1 ? ' · ' + h.carril.nombre : '')));
      art.appendChild(crear('h3', null, h.titulo));
      var tx = crear('div', 'cg-imp-texto');
      tx.innerHTML = textoAHtml(h.texto);
      art.appendChild(tx);
      if (h.fuentes.length) {
        var f = crear('p', 'cg-imp-fuentes');
        var legible = function (u) { try { return decodeURI(u); } catch (e) { return u; } };
        f.textContent = T.fuentes + ': ' + h.fuentes.map(function (x) { return x.titulo + (x.titulo !== x.url ? ' (' + legible(x.url) + ')' : ''); }).join(' · ');
        art.appendChild(f);
      }
      hoja.appendChild(art);
    });
    var conImagen = m.hechos.filter(function (h) { return h.imagen; });
    if (conImagen.length) {
      hoja.appendChild(crear('h2', 'cg-imp-era', T.creditosImpresion));
      var ul = crear('ul', 'cg-imp-creditos');
      conImagen.forEach(function (h) {
        ul.appendChild(crear('li', null, h.titulo + ': ' + [h.imagen.autor, h.imagen.licencia, h.imagen.fuente].filter(Boolean).join(' · ')));
      });
      hoja.appendChild(ul);
    }
    hoja.appendChild(crear('p', 'cg-imp-pie', T.hechaCon + ' · cronografia.github.io'));
    this.el.appendChild(hoja);
  };

  Visor.prototype.imprimir = function () {
    this.prepararImpresion();
    var hoja = this.el.querySelector('.cg-impresion');
    var imagenes = hoja ? [].slice.call(hoja.querySelectorAll('img')) : [];
    // Se espera a que carguen las imágenes (como mucho 4 s) antes de abrir el diálogo.
    var pendientes = imagenes.filter(function (i) { return !i.complete; }).map(function (i) {
      return new Promise(function (r) { i.onload = i.onerror = r; });
    });
    Promise.race([Promise.all(pendientes), new Promise(function (r) { setTimeout(r, 4000); })]).then(function () { window.print(); });
  };

  /* --- Imagen del eje (PNG), dibujada a partir de lo que hay en pantalla --- */
  Visor.prototype.guardarImagen = function () {
    var self = this, T = this.T;
    this.crearImagen().then(function (r) {
      var nombre = (self.modelo.titulo || 'linea-de-tiempo').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) + '.png';
      var url = URL.createObjectURL(r.blob);
      var a = crear('a');
      a.href = url; a.download = nombre;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
      var accion = window.ClipboardItem && navigator.clipboard && navigator.clipboard.write ? {
        rotulo: T.copiarImagen,
        hacer: function () {
          navigator.clipboard.write([new ClipboardItem({ 'image/png': r.blob })]).then(function () { self.avisar(T.imagenCopiada); });
        }
      } : null;
      self.avisar(r.sinFotos ? T.sinFotosPNG : nombre, accion);
    }).catch(function (e) { self.avisar(String((e && e.message) || e)); });
  };

  /*
   * Monta un eje aparte, fuera de la vista, con la misma zona que se está
   * viendo, y lo copia a un lienzo leyendo dónde ha quedado cada pieza.
   * Devuelve una promesa de { blob, sinFotos }.
   */
  Visor.prototype.crearImagen = function () {
    var self = this, m = this.modelo, T = this.T;
    var ANCHO = 1600, ALTO_EJE = Math.max(460, Math.min(900, 140 + m.carriles.length * 190)), CABEZA = 76, PIE = 46, ESCALA = 2;
    var ver = this.eje ? [this.eje.t0, this.eje.t1] : (m.vistaInicial ? [m.vistaInicial.t0, m.vistaInicial.t1] : null);
    var fuera = crear('div', 'cg-fuera');
    fuera.style.cssText = 'position:fixed;left:-20000px;top:0;width:' + ANCHO + 'px;height:' + ALTO_EJE + 'px;display:flex;flex-direction:column;';
    this.el.appendChild(fuera);
    var eje = new Eje(fuera, m, { compacto: false });
    eje.observador && eje.observador.disconnect();
    eje.medir();
    if (ver) eje.fijar(ver[0], ver[1]); else eje.verTodo(false);
    if (this.seleccion) eje.seleccionar(null);
    eje.dibujar();
    var estilo = getComputedStyle(this.el);
    var v = function (n) { return estilo.getPropertyValue(n).trim(); };
    var colores = { fondo: v('--cg-fondo'), superficie: v('--cg-superficie'), texto: v('--cg-texto'), suave: v('--cg-suave'), linea: v('--cg-linea'), lineaFuerte: v('--cg-linea-fuerte'), acento: v('--cg-acento') };
    var fuente = v('--cg-fuente') || 'sans-serif';
    var pctFondo = parseFloat(v('--cg-era-fondo')) || 11, pctFranja = parseFloat(v('--cg-era-franja')) || 42;

    function posicion(elm) {
      var tr = elm.style.transform || '';
      var t = /translate\((-?[\d.]+)px,\s*(-?[\d.]+)px\)/.exec(tr);
      if (t) return { x: parseFloat(t[1]), y: parseFloat(t[2]) };
      t = /translateX\((-?[\d.]+)px\)/.exec(tr);
      if (t) return { x: parseFloat(t[1]), y: 0 };
      t = /translateY\((-?[\d.]+)px\)/.exec(tr);
      return t ? { x: 0, y: parseFloat(t[1]) } : { x: 0, y: 0 };
    }
    function visible(elm) { return elm.style.display !== 'none' && !elm.hidden; }

    // Las miniaturas, cargadas de nuevo para poder dibujarlas en el lienzo.
    var sinFotos = false;
    var cargas = {};
    m.hechos.forEach(function (h) {
      var t = eje.tarjetas[h.id];
      if (!h.imagen || !visible(t)) return;
      cargas[h.id] = new Promise(function (resolver) {
        var img = new Image();
        if (/^https?:/i.test(h.imagen.src)) img.crossOrigin = 'anonymous';
        img.onload = function () { resolver(img); };
        img.onerror = function () { resolver(null); };
        img.src = h.imagen.src;
        setTimeout(function () { resolver(null); }, 6000);
      });
    });
    var ids = Object.keys(cargas);
    return Promise.all(ids.map(function (k) { return cargas[k]; })).then(function (imgs) {
      var miniaturas = {};
      ids.forEach(function (k, i) { if (imgs[i]) miniaturas[k] = imgs[i]; });

      function dibujar(conFotos) {
        var lienzo = document.createElement('canvas');
        lienzo.width = ANCHO * ESCALA; lienzo.height = (CABEZA + ALTO_EJE + PIE) * ESCALA;
        var c = lienzo.getContext('2d');
        c.scale(ESCALA, ESCALA);
        c.fillStyle = colores.fondo; c.fillRect(0, 0, ANCHO, CABEZA + ALTO_EJE + PIE);
        // Cabecera: título y descripción.
        c.fillStyle = colores.texto; c.font = '700 28px ' + fuente; c.textBaseline = 'alphabetic';
        c.fillText(recortar(c, m.titulo, ANCHO - 48), 24, 42);
        if (m.descripcion) { c.fillStyle = colores.suave; c.font = '400 16px ' + fuente; c.fillText(recortar(c, m.descripcion, ANCHO - 48), 24, 66); }
        c.save();
        c.translate(0, CABEZA);
        c.beginPath(); c.rect(0, 0, ANCHO, ALTO_EJE); c.clip();
        // Eras.
        eje.bandas.forEach(function (b) {
          if (!visible(b.el)) return;
          var p = posicion(b.el), w = parseFloat(b.el.style.width) || 0;
          c.fillStyle = mezclar(b.era.color, pctFondo / 100, colores.fondo); c.fillRect(p.x, 26, w, ALTO_EJE - 26);
          c.fillStyle = mezclar(b.era.color, pctFranja / 100, colores.superficie); c.fillRect(p.x, 26, w, 24);
          c.fillStyle = mezclar(b.era.color, 0.75, colores.fondo); c.fillRect(p.x, 26, 2, ALTO_EJE - 26);
          if (!b.nombre.hidden) { c.fillStyle = colores.texto; c.font = '700 11.5px ' + fuente; c.fillText(recortar(c, b.era.nombre.toUpperCase(), w - 16), p.x + 8, 42); }
        });
        // Rejilla y escala.
        c.fillStyle = colores.superficie; c.fillRect(0, 0, ANCHO, 26);
        c.fillStyle = colores.linea; c.fillRect(0, 25, ANCHO, 1);
        [].forEach.call(eje.capaEscala.children, function (et) {
          var x = posicion(et).x;
          c.fillStyle = colores.linea; c.fillRect(x, 26, 1, ALTO_EJE - 26);
          c.fillStyle = colores.lineaFuerte; c.fillRect(x, 15, 1, 11);
          var fuerte = et.classList.contains('cg-marca-fuerte');
          c.fillStyle = fuerte ? colores.texto : colores.suave; c.font = (fuerte ? '600' : '400') + ' 12px ' + fuente;
          c.fillText(et.textContent, x + 5, 17);
        });
        // Carriles.
        eje.rotulos.forEach(function (r) {
          if (!visible(r.el)) return;
          var y = posicion(r.el).y;
          c.fillStyle = colores.linea; c.fillRect(0, y, ANCHO, 1);
          c.fillStyle = r.carril.color; c.beginPath(); c.arc(16, y + 12, 4.5, 0, Math.PI * 2); c.fill();
          c.fillStyle = colores.suave; c.font = '600 12px ' + fuente; c.fillText(r.carril.nombre, 27, y + 16);
        });
        // Periodos y hechos ocultos.
        m.hechos.forEach(function (h) {
          var b = eje.barras[h.id];
          if (b && visible(b)) { var p = posicion(b); c.globalAlpha = 0.55; c.fillStyle = h.carril.color; redondo(c, p.x, p.y, parseFloat(b.style.width) || 0, 5, 3); c.fill(); c.globalAlpha = 1; }
          var o = eje.marcasOcultas[h.id];
          if (o && visible(o)) { var q = posicion(o); c.globalAlpha = 0.45; c.fillStyle = h.carril.color; c.beginPath(); c.arc(q.x + 4, q.y + 4, 4, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1; }
        });
        // Tarjetas.
        m.hechos.forEach(function (h) {
          var t = eje.tarjetas[h.id];
          if (!visible(t)) return;
          var p = posicion(t), w = parseFloat(t.style.width), al = parseFloat(t.style.height);
          c.save();
          c.shadowColor = 'rgba(0,0,0,0.12)'; c.shadowBlur = 6; c.shadowOffsetY = 1;
          c.fillStyle = colores.superficie; redondo(c, p.x, p.y, w, al, 8); c.fill();
          c.restore();
          c.strokeStyle = colores.linea; c.lineWidth = 1; redondo(c, p.x + 0.5, p.y + 0.5, w - 1, al - 1, 8); c.stroke();
          c.fillStyle = h.carril.color; c.fillRect(p.x, p.y, 4, al);
          var x = p.x + 4;
          var foto = conFotos && miniaturas[h.id];
          if (h.imagen) {
            if (foto) {
              var lado = Math.min(foto.naturalWidth, foto.naturalHeight * 54 / al);
              var alto = lado * al / 54;
              c.drawImage(foto, (foto.naturalWidth - lado) / 2, (foto.naturalHeight - alto) / 2, lado, alto, x, p.y, 54, al);
            } else { c.fillStyle = colores.linea; c.fillRect(x, p.y, 54, al); }
            x += 54;
          }
          var fecha = t.querySelector('.cg-hecho-fecha');
          c.fillStyle = colores.suave; c.font = '600 11px ' + fuente;
          c.fillText(recortar(c, fecha ? fecha.textContent : '', w - (x - p.x) - 16), x + 8, p.y + 15);
          c.fillStyle = colores.texto; c.font = '600 13.5px ' + fuente;
          lineas(c, h.titulo, w - (x - p.x) - 16, 2).forEach(function (l, i) { c.fillText(l, x + 8, p.y + 32 + i * 16.5); });
        });
        c.restore();
        // Pie: qué es, qué zona y dónde verla.
        var yPie = CABEZA + ALTO_EJE;
        c.fillStyle = colores.linea; c.fillRect(0, yPie, ANCHO, 1);
        c.fillStyle = colores.suave; c.font = '400 14px ' + fuente;
        var zona = textoAnio(Math.floor(eje.t0), T) + ' – ' + textoAnio(Math.floor(eje.t1), T);
        c.fillText(recortar(c, m.titulo + ' · ' + zona, ANCHO - 420), 24, yPie + 28);
        c.textAlign = 'right'; c.fillStyle = colores.acento; c.font = '600 14px ' + fuente;
        c.fillText(T.hechaCon + ' · cronografia.github.io', ANCHO - 24, yPie + 28);
        c.textAlign = 'left';
        return lienzo;
      }

      function aBlob(lienzo) {
        return new Promise(function (resolver, rechazar) {
          try { lienzo.toBlob(function (b) { b ? resolver(b) : rechazar(new Error('PNG')); }, 'image/png'); } catch (e) { rechazar(e); }
        });
      }
      return aBlob(dibujar(true)).catch(function () {
        // Lienzo «contaminado» (fotos desde el disco): se repite sin fotos.
        sinFotos = true;
        return aBlob(dibujar(false));
      }).then(function (blob) {
        fuera.remove();
        return { blob: blob, sinFotos: sinFotos };
      }, function (e) { fuera.remove(); throw e; });
    });
  };

  function recortar(c, texto, ancho) {
    texto = String(texto || '');
    if (c.measureText(texto).width <= ancho) return texto;
    while (texto.length > 1 && c.measureText(texto + '…').width > ancho) texto = texto.slice(0, -1);
    return texto + '…';
  }
  function lineas(c, texto, ancho, maximo) {
    var palabras = String(texto || '').split(/\s+/), res = [], linea = '';
    for (var i = 0; i < palabras.length; i++) {
      var prueba = linea ? linea + ' ' + palabras[i] : palabras[i];
      if (c.measureText(prueba).width > ancho && linea) {
        res.push(linea); linea = palabras[i];
        if (res.length === maximo) { res[maximo - 1] = recortar(c, res[maximo - 1] + ' ' + palabras.slice(i).join(' '), ancho); return res; }
      } else linea = prueba;
    }
    if (linea) res.push(res.length === maximo - 1 ? recortar(c, linea, ancho) : linea);
    return res.slice(0, maximo);
  }
  function redondo(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  /* Mezcla un color #rrggbb con otro (cualquier formato CSS) en la proporción dada. */
  function mezclar(hex, proporcion, base) {
    var a = aRgb(hex), b = aRgb(base) || [255, 255, 255];
    if (!a) return base;
    return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(a[i] * proporcion + b[i] * (1 - proporcion)); }).join(',') + ')';
  }
  function aRgb(col) {
    col = String(col || '').trim();
    var m = /^#([0-9a-f]{6})$/i.exec(col);
    if (m) { var n = parseInt(m[1], 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    m = /^#([0-9a-f]{3})$/i.exec(col);
    if (m) return m[1].split('').map(function (x) { return parseInt(x + x, 16); });
    m = /rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(col);
    return m ? [+m[1], +m[2], +m[3]] : null;
  }

  /* ======================================================================
   * El paquete (ADR 2): lo hace el visor, en sus páginas y para el editor.
   * ==================================================================== */
  var PLANTILLA = "<!doctype html>\n<html lang=\"{{IDIOMA}}\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n<meta name=\"generator\" content=\"Cronografía {{VERSION}}\">\n<title>{{TITULO}}</title>\n<link rel=\"icon\" type=\"image/svg+xml\" href=\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23f6f6f3'/%3E%3Crect x='1' y='14.5' width='30' height='3' rx='1.5' fill='%23a9a9a7'/%3E%3Crect x='3' y='3' width='17' height='8' rx='2.5' fill='%233b82f6'/%3E%3Crect x='12' y='21' width='17' height='8' rx='2.5' fill='%23e4572e'/%3E%3Ccircle cx='8' cy='16' r='4' fill='%2317a398'/%3E%3Ccircle cx='24' cy='16' r='4' fill='%233b82f6'/%3E%3C/svg%3E\">\n<link rel=\"stylesheet\" href=\"visor.css\">\n<link rel=\"stylesheet\" href=\"estilo.css\">\n<style>html, body { margin: 0; height: 100%; } #cronografia { height: 100%; }</style>\n</head>\n<body>\n<div id=\"cronografia\"></div>\n<noscript><p style=\"padding:20px;font-family:sans-serif\">Para ver esta línea de tiempo hay que activar JavaScript.</p></noscript>\n<script src=\"datos.js\"></script>\n<script src=\"visor.js\"></script>\n<script>Cronografia.montar(document.getElementById('cronografia'), window.CRONOGRAFIA);</script>\n</body>\n</html>\n";

  function escaparHtmlPlantilla(t) {
    return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  function rellenarPlantilla(datos) {
    return PLANTILLA.split('{{IDIOMA}}').join(escaparHtmlPlantilla(datos.idioma || 'es'))
      .split('{{VERSION}}').join(VERSION)
      .split('{{TITULO}}').join(escaparHtmlPlantilla(datos.titulo || 'Cronografía'));
  }
  function nombrePaquete(titulo) {
    return (String(titulo || 'linea-de-tiempo').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'linea-de-tiempo') + '.zip';
  }
  function traerTexto(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(url + ': ' + r.status); return r.text(); });
  }
  function traerBytes(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(url + ': ' + r.status); return r.arrayBuffer(); })
      .then(function (b) { return new Uint8Array(b); });
  }
  var EXTENSIONES = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/svg+xml': 'svg' };

  /*
   * Instrucciones que van dentro del zip, en el idioma del contenido: quien lo
   * recibe puede no conocer Cronografía.
   */
  var LEEME = {
    es: ['LEEME.txt', '{t}\n\nEsta carpeta es una línea de tiempo hecha con Cronografía (https://cronografia.github.io).\n\nCÓMO VERLA\n1. Descomprime el zip (en Windows: botón derecho y «Extraer todo»; en un Mac o en Linux, doble clic).\n2. Abre el archivo index.html de la carpeta, con doble clic. Se abre en el navegador y funciona sin internet.\n\nCÓMO PUBLICARLA\nSube la carpeta descomprimida a cualquier web o a un aula virtual, como cualquier página: no necesita nada más.\n\nCÓMO EDITARLA\nEntra en https://cronografia.github.io, pulsa «Abrir archivo» y elige este zip (sin descomprimir).\n'],
    ca: ['LLEGEIX-ME.txt', '{t}\n\nAquesta carpeta és una línia de temps feta amb Cronografía (https://cronografia.github.io).\n\nCOM VEURE-LA\n1. Descomprimeix el zip (al Windows: botó dret i «Extreu-ho tot»; en un Mac o al Linux, doble clic).\n2. Obre el fitxer index.html de la carpeta, amb doble clic. S\'obre al navegador i funciona sense internet.\n\nCOM PUBLICAR-LA\nPuja la carpeta descomprimida a qualsevol web o a una aula virtual, com qualsevol pàgina: no necessita res més.\n\nCOM EDITAR-LA\nEntra a https://cronografia.github.io, prem «Obrir fitxer» i tria aquest zip (sense descomprimir).\n'],
    gl: ['LEME.txt', '{t}\n\nEste cartafol é unha liña do tempo feita con Cronografía (https://cronografia.github.io).\n\nCOMO VELA\n1. Descomprime o zip (en Windows: botón dereito e «Extraer todo»; nun Mac ou en Linux, dobre clic).\n2. Abre o ficheiro index.html do cartafol, con dobre clic. Ábrese no navegador e funciona sen internet.\n\nCOMO PUBLICALA\nSobe o cartafol descomprimido a calquera web ou a unha aula virtual, como calquera páxina: non precisa nada máis.\n\nCOMO EDITALA\nEntra en https://cronografia.github.io, preme «Abrir ficheiro» e escolle este zip (sen descomprimir).\n'],
    eu: ['IRAKURRI.txt', '{t}\n\nKarpeta hau Cronografía-rekin egindako denbora-lerro bat da (https://cronografia.github.io).\n\nNOLA IKUSI\n1. Deskonprimatu zip-a (Windows-en: eskuineko botoia eta «Erauzi dena»; Mac batean edo Linux-en, klik bikoitza).\n2. Ireki karpetako index.html fitxategia, klik bikoitzarekin. Nabigatzailean irekitzen da eta internetik gabe dabil.\n\nNOLA ARGITARATU\nIgo deskonprimatutako karpeta edozein webgunetara edo ikasgela birtual batera, beste edozein orri bezala: ez du beste ezer behar.\n\nNOLA EDITATU\nSartu https://cronografia.github.io helbidean, sakatu «Ireki fitxategia» eta aukeratu zip hau (deskonprimatu gabe).\n'],
    en: ['README.txt', '{t}\n\nThis folder is a timeline made with Cronografía (https://cronografia.github.io).\n\nHOW TO VIEW IT\n1. Unzip it (on Windows: right-click and “Extract All”; on a Mac or Linux, double-click).\n2. Open the index.html file in the folder by double-clicking it. It opens in your browser and works offline.\n\nHOW TO PUBLISH IT\nUpload the unzipped folder to any website or virtual classroom, like any web page: it needs nothing else.\n\nHOW TO EDIT IT\nGo to https://cronografia.github.io, press “Open file” and choose this zip (without unzipping it).\n']
  };
  function leemePara(datos) {
    var l = LEEME[String(datos.idioma || '').toLowerCase().split('-')[0]] || LEEME.es;
    var titulo = String(datos.titulo || 'Cronografía');
    // Con la marca de UTF-8 delante, para que el Bloc de notas antiguo muestre bien las tildes.
    return [l[0], '\ufeff' + l[1].replace('{t}', titulo + '\n' + new Array(Math.min(titulo.length, 70) + 1).join('=')).replace(/\n/g, '\r\n')];
  }

  /*
   * opciones: medios (Map ruta → Blob, las imágenes guardadas en el navegador),
   * estiloCss (texto), base (dirección desde la que leer las imágenes relativas)
   * y traerExternas (descargar las de otras webs para que el paquete vaya
   * completo sin internet). Devuelve una promesa de { bytes, nombre }.
   */
  function crearPaquete(datos, opciones) {
    opciones = opciones || {};
    var carpeta = SCRIPT_VISOR ? SCRIPT_VISOR.replace(/[^/]*$/, '') : '';
    var copia = JSON.parse(JSON.stringify(datos || {}));
    delete copia.estiloCss;
    var archivos = [];
    var usadas = {};
    var fuera = 0; // imágenes de otras webs que no dejan descargarlas
    // Las de Wikimedia Commons llegan como Special:FilePath, que no deja descargarlas
    // desde otra web: se pide antes su dirección directa, todas en una consulta.
    var directas = opciones.traerExternas ? direccionesDeCommons(copia.hechos || []) : Promise.resolve({});
    return directas.then(function (directa) {
    var tareas = (copia.hechos || []).map(function (h, i) {
      var img = h.imagen;
      if (!img || !img.src) return Promise.resolve();
      var src = img.src;
      if (!/^https?:/i.test(src)) {
        if (usadas[src]) return Promise.resolve();
        usadas[src] = true;
        var blob = opciones.medios && opciones.medios.get(src);
        var bytes = blob ? blob.arrayBuffer().then(function (b) { return new Uint8Array(b); })
          : (opciones.base ? traerBytes(new URL(src, opciones.base).href) : Promise.reject(new Error('sin imagen')));
        return bytes.then(function (b) { archivos.push([src, b]); }, function () { /* se queda sin ella */ });
      }
      if (!opciones.traerExternas) return Promise.resolve();
      // Imagen de otra web: se trae para que el paquete funcione sin internet.
      return traerConLimite(directa[src] || src, 10000).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.blob();
      }).then(reducirImagen).then(function (blob) {
        var tipo = (blob.type || '').split(';')[0];
        return blob.arrayBuffer().then(function (b) {
          var ruta = 'media/' + (h.id || ('hecho-' + i)).replace(/[^\w-]+/g, '-') + '.' + (EXTENSIONES[tipo] || 'jpg');
          archivos.push([ruta, new Uint8Array(b)]);
          img.src = ruta;
        });
      }).catch(function () { fuera++; /* sin permiso de esa web o sin red: se queda con su dirección */ });
    });
    return Promise.all([
      traerTexto(carpeta + 'visor.js'),
      traerTexto(carpeta + 'visor.css'),
      opciones.estiloCss != null ? Promise.resolve(opciones.estiloCss) : traerTexto(carpeta + 'estilo.css').catch(function () { return ''; }),
      Promise.all(tareas)
    ]).then(function (r) {
      var todos = [
        ['index.html', rellenarPlantilla(copia)],
        ['visor.js', r[0]],
        ['visor.css', r[1]],
        ['estilo.css', r[2]],
        ['datos.js', 'window.CRONOGRAFIA = ' + JSON.stringify(copia, null, 2) + ';\n'],
        leemePara(copia)
      ].concat(archivos);
      return crearZip(todos).then(function (bytes) { return { bytes: bytes, nombre: nombrePaquete(copia.titulo), fuera: fuera }; });
    });
    });
  }

  /*
   * Como el editor al subir una imagen (ADR 9): como mucho 1200 px de lado, en
   * WebP (o JPEG si el navegador no sabe), para que el paquete pese poco.
   */
  function reducirImagen(blob) {
    if (typeof createImageBitmap !== 'function') return Promise.resolve(blob);
    return createImageBitmap(blob).then(function (mapa) {
      var escala = Math.min(1, 1200 / Math.max(mapa.width, mapa.height));
      var lienzo = document.createElement('canvas');
      lienzo.width = Math.round(mapa.width * escala);
      lienzo.height = Math.round(mapa.height * escala);
      var c = lienzo.getContext('2d');
      c.fillStyle = '#ffffff';
      c.fillRect(0, 0, lienzo.width, lienzo.height);
      c.drawImage(mapa, 0, 0, lienzo.width, lienzo.height);
      if (mapa.close) mapa.close();
      return new Promise(function (r) { lienzo.toBlob(r, 'image/webp', 0.82); }).then(function (b) {
        if (b && b.type === 'image/webp') return b;
        return new Promise(function (r) { lienzo.toBlob(r, 'image/jpeg', 0.82); });
      }).then(function (b) { return b && b.size < blob.size ? b : blob; });
    }, function () { return blob; });
  }

  /* Una web que no contesta no puede dejar el guardado esperando: como mucho, «ms». */
  function traerConLimite(url, ms) {
    var control = typeof AbortController === 'function' ? new AbortController() : null;
    var reloj = setTimeout(function () { if (control) control.abort(); }, ms);
    return fetch(url, control ? { signal: control.signal } : undefined).then(function (r) {
      clearTimeout(reloj);
      return r;
    }, function (e) { clearTimeout(reloj); throw e; });
  }

  /* Special:FilePath/<archivo> → dirección directa, con la API de Commons. */
  function direccionesDeCommons(hechos) {
    var porNombre = {};
    hechos.forEach(function (h) {
      var m = h.imagen && /^https:\/\/commons\.wikimedia\.org\/wiki\/Special:FilePath\/([^?]+)/.exec(h.imagen.src || '');
      if (m) porNombre['File:' + decodeURIComponent(m[1]).replace(/_/g, ' ')] = h.imagen.src;
    });
    var titulos = Object.keys(porNombre), resultado = {};
    if (!titulos.length) return Promise.resolve(resultado);
    var tandas = [];
    for (var i = 0; i < titulos.length; i += 40) tandas.push(titulos.slice(i, i + 40));
    return Promise.all(tandas.map(function (tanda) {
      var url = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&prop=imageinfo&iiprop=url&iiurlwidth=1280&titles=' +
        encodeURIComponent(tanda.join('|'));
      return traerConLimite(url, 10000).then(function (r) { return r.json(); }).then(function (d) {
        var normalizados = {};
        ((d.query && d.query.normalized) || []).forEach(function (n) { normalizados[n.to] = n.from; });
        ((d.query && d.query.pages) || []).forEach(function (pg) {
          var ii = pg.imageinfo && pg.imageinfo[0];
          var original = porNombre[pg.title] || porNombre[normalizados[pg.title]];
          if (ii && original) resultado[original] = ii.thumburl || ii.url;
        });
      }).catch(function () { /* sin red: se quedan con su dirección */ });
    })).then(function () { return resultado; });
  }

  function descargarBytes(bytes, nombre, tipo) {
    var url = URL.createObjectURL(new Blob([bytes], { type: tipo }));
    var a = crear('a');
    a.href = url; a.download = nombre;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
  }

  /*
   * Escritor de zip mínimo, tomado de EdiMarkdown (zip-writer.js, mismo autor y
   * licencia, commit 5dd1d0b): comprime cada entrada si sale a cuenta y guarda
   * los nombres en UTF-8. archivos: [[nombre, Uint8Array | texto], …].
   */
  var CRC_TABLA = (function () {
    var t = new Uint32Array(256);
    for (var i = 0; i < 256; i++) { var c = i; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[i] = c >>> 0; }
    return t;
  })();
  function crc32(b) {
    var crc = 0xffffffff;
    for (var i = 0; i < b.length; i++) crc = CRC_TABLA[(crc ^ b[i]) & 0xff] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }
  function deflar(bytes) {
    if (typeof CompressionStream !== 'function' || !bytes.length) return Promise.resolve(null);
    var flujo = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return new Response(flujo).arrayBuffer().then(function (b) {
      var c = new Uint8Array(b);
      return c.length < bytes.length ? c : null;
    }, function () { return null; });
  }
  function crearZip(archivos) {
    var codificar = new TextEncoder();
    var entradas = archivos.map(function (a) { return [a[0], typeof a[1] === 'string' ? codificar.encode(a[1]) : a[1]]; });
    return Promise.all(entradas.map(function (e) { return deflar(e[1]); })).then(function (comprimidos) {
      var locales = [], centrales = [], desplazamiento = 0;
      entradas.forEach(function (e, i) {
        var nombre = codificar.encode(e[0]), datos = e[1], crc = crc32(datos);
        var carga = comprimidos[i] || datos, metodo = comprimidos[i] ? 8 : 0;
        var local = new Uint8Array(30 + nombre.length + carga.length), vl = new DataView(local.buffer);
        vl.setUint32(0, 0x04034b50, true); vl.setUint16(4, 20, true); vl.setUint16(6, 0x0800, true); vl.setUint16(8, metodo, true);
        vl.setUint32(14, crc, true); vl.setUint32(18, carga.length, true); vl.setUint32(22, datos.length, true); vl.setUint16(26, nombre.length, true);
        local.set(nombre, 30); local.set(carga, 30 + nombre.length);
        locales.push(local);
        var central = new Uint8Array(46 + nombre.length), vc = new DataView(central.buffer);
        vc.setUint32(0, 0x02014b50, true); vc.setUint16(6, 20, true); vc.setUint16(8, 0x0800, true); vc.setUint16(10, metodo, true);
        vc.setUint32(16, crc, true); vc.setUint32(20, carga.length, true); vc.setUint32(24, datos.length, true); vc.setUint16(28, nombre.length, true);
        vc.setUint32(42, desplazamiento, true);
        central.set(nombre, 46);
        centrales.push(central);
        desplazamiento += local.length;
      });
      var tamCentral = centrales.reduce(function (s, c) { return s + c.length; }, 0);
      var fin = new Uint8Array(22), vf = new DataView(fin.buffer);
      vf.setUint32(0, 0x06054b50, true); vf.setUint16(8, centrales.length, true); vf.setUint16(10, centrales.length, true);
      vf.setUint32(12, tamCentral, true); vf.setUint32(16, desplazamiento, true);
      var total = new Uint8Array(desplazamiento + tamCentral + 22), cursor = 0;
      locales.concat(centrales, [fin]).forEach(function (parte) { total.set(parte, cursor); cursor += parte.length; });
      return total;
    });
  }

  /* ======================================================================
   * El enlace con la línea dentro (ADR 11): deflate sin cabeceras y base64
   * de URL detrás de «#d=», que nunca llega a ningún servidor.
   * ==================================================================== */
  var BASE_ENLACE = 'https://cronografia.github.io/ver/';

  /*
   * Lo que viaja en el enlace: los datos sin las imágenes guardadas aparte. Las
   * de Wikimedia Commons pasan a su dirección pública; las relativas de una
   * página publicada, a su dirección completa; las subidas desde un equipo no
   * caben. Devuelve { datos, sinImagen }.
   */
  function datosParaEnlace(datos, dondeEstoy) {
    var copia = JSON.parse(JSON.stringify(datos || {}));
    delete copia.estiloCss;
    var sinImagen = 0;
    var publicada = /^https?:/.test(String(dondeEstoy || ''));
    (copia.hechos || []).forEach(function (h) {
      var img = h.imagen;
      if (!img || !img.src || /^https?:/i.test(img.src)) return;
      var m = /^https:\/\/commons\.wikimedia\.org\/wiki\/(?:File|Archivo):(.+)$/i.exec(img.fuente || '');
      if (m) img.src = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + m[1] + '?width=1280';
      else if (publicada && dondeEstoy && /^media\//.test(img.src) && !/^blob:/.test(dondeEstoy) && !/#\/editar\//.test(dondeEstoy)) img.src = new URL(img.src, dondeEstoy).href;
      else { delete h.imagen; sinImagen++; }
    });
    return { datos: copia, sinImagen: sinImagen };
  }

  function comprimir(texto) {
    var flujo = new Blob([texto]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return new Response(flujo).arrayBuffer().then(function (b) {
      var bytes = new Uint8Array(b), binario = '';
      for (var i = 0; i < bytes.length; i += 0x8000) binario += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      return btoa(binario).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    });
  }

  /* Devuelve una promesa de { enlace, sinImagen, largo }. */
  function crearEnlace(datos, base, dondeEstoy) {
    var r = datosParaEnlace(datos, dondeEstoy);
    return comprimir(JSON.stringify(r.datos)).then(function (codigo) {
      return { enlace: (base || BASE_ENLACE) + '#d=' + codigo, sinImagen: r.sinImagen, largo: codigo.length };
    });
  }

  function codigoIncrustar(enlace, titulo) {
    var t = String(titulo || 'Cronografía').replace(/"/g, '&quot;');
    return '<iframe src="' + enlace + '" title="' + t + '" width="100%" height="620" style="border:0;border-radius:12px" allow="fullscreen" allowfullscreen loading="lazy"></iframe>';
  }

  function copiarTexto(texto) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(texto).catch(function () { copiarConSeleccion(texto); });
    }
    copiarConSeleccion(texto);
    return Promise.resolve();
  }
  function copiarConSeleccion(texto) {
    var a = crear('textarea');
    a.value = texto;
    a.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(a);
    a.select();
    try { document.execCommand('copy'); } catch (e) { /* sin portapapeles */ }
    a.remove();
  }

  /* ======================================================================
   * Preferencias del lector (tema y última vista), en su navegador.
   * ==================================================================== */
  function leerPreferencia(clave) {
    try { return localStorage.getItem('cronografia-' + clave); } catch (e) { return null; }
  }
  function guardarPreferencia(clave, valor) {
    try { localStorage.setItem('cronografia-' + clave, valor); } catch (e) { /* sin almacenamiento */ }
  }
  function cssEscape(s) {
    return window.CSS && CSS.escape ? CSS.escape(s) : String(s).replace(/["\\]/g, '\\$&');
  }

  /* ======================================================================
   * API pública
   * ==================================================================== */
  window.Cronografia = {
    version: VERSION,
    /* opciones.base: carpeta de la que cuelgan las imágenes relativas (media/…). */
    montar: function (elemento, datos, opciones) { return new Visor(elemento, datos, opciones); },
    // Para la aplicación y las pruebas:
    _interno: {
      leerFecha: leerFecha, textoFecha: textoFecha, textosPara: textosPara, preparar: preparar,
      marcasEscala: marcasEscala, aDecimal: aDecimal, deDecimal: deDecimal, textoAHtml: textoAHtml,
      leerHuso: leerHuso, textoHuso: textoHuso, textoFechasHecho: textoFechasHecho,
      datosParaEnlace: datosParaEnlace, crearEnlace: crearEnlace, codigoIncrustar: codigoIncrustar,
      crearPaquete: crearPaquete, rellenarPlantilla: rellenarPlantilla
    }
  };
})();
