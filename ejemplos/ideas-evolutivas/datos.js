window.CRONOGRAFIA = {
  "formato": "cronografia",
  "version": 1,
  "idioma": "es",
  "titulo": "Las ideas evolutivas",
  "descripcion": "De la escala de los seres de Aristóteles a la genómica: cómo se ha llegado a entender que las especies cambian y por qué.",
  "autoria": "Cronografía (ejemplo)",
  "licencia": "CC BY-SA 4.0",
  "vistaInicial": { "desde": "1700", "hasta": "2030" },
  "carriles": [
    { "id": "ideas", "nombre": "Ideas y teorías", "color": "#3b82f6" },
    { "id": "pruebas", "nombre": "Observaciones y pruebas", "color": "#e4572e" },
    { "id": "herencia", "nombre": "Herencia y genética", "color": "#17a398" }
  ],
  "eras": [
    { "id": "antes", "nombre": "Antes de Darwin", "inicio": "-400", "fin": "1859-11-24" },
    { "id": "darwinismo", "nombre": "Darwinismo y eclipse", "inicio": "1859-11-24", "fin": "1918" },
    { "id": "sintesis", "nombre": "Síntesis moderna", "inicio": "1918", "fin": "1953-04-25" },
    { "id": "molecular", "nombre": "Biología molecular", "inicio": "1953-04-25" }
  ],
  "hechos": [
    {
      "id": "aristoteles",
      "titulo": "Aristóteles ordena a los seres vivos",
      "inicio": "-350", "aprox": true,
      "carril": "ideas", "importancia": 2,
      "texto": "En la *Historia de los animales* y otras obras, Aristóteles clasifica a los seres vivos y los ordena por grados de perfección, de las plantas al ser humano. La idea, conocida después como *scala naturae* o gran cadena del ser, presenta las especies como fijas y dominará el pensamiento occidental durante siglos.",
      "imagen": {"src": "media/aristoteles.webp", "alt": "Busto de mármol de Aristóteles", "autor": "Copia romana según Lisipo", "licencia": "Dominio público", "fuente": "https://commons.wikimedia.org/wiki/File:Aristotle_Altemps_Inv8575.jpg"},
      "fuentes": [{ "titulo": "Scala naturae (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Scala_naturae" }]
    },
    {
      "id": "linneo",
      "titulo": "Linneo publica el Systema Naturae",
      "inicio": "1735",
      "carril": "ideas", "importancia": 2,
      "texto": "Carl von Linné propone un sistema jerárquico para clasificar los seres vivos. En *Species plantarum* (1753) y en la 10.ª edición del *Systema naturae* (1758) generaliza la **nomenclatura binomial** (género y especie), que se sigue usando hoy. Linneo partía de especies creadas y fijas, aunque con los años admitió que podían surgir otras por hibridación.",
      "imagen": {"src": "media/linneo.webp", "alt": "Retrato de Carl von Linné pintado por Alexander Roslin", "autor": "Alexander Roslin", "licencia": "Dominio público", "fuente": "https://commons.wikimedia.org/wiki/File:Carl_von_Linn%C3%A9.jpg"},
      "fuentes": [{ "titulo": "Systema naturae (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Systema_natur%C3%A6" }]
    },
    {
      "id": "buffon",
      "titulo": "Buffon, la Historia natural",
      "inicio": "1749", "fin": "1788",
      "carril": "ideas", "importancia": 1,
      "texto": "Georges-Louis Leclerc, conde de Buffon, publica los volúmenes de su *Historia natural*. Sugiere que las especies pueden modificarse con el ambiente y que la Tierra es mucho más antigua de lo que se creía, dos ideas que abrirán camino al transformismo.",
      "imagen": {"src": "media/buffon.webp", "alt": "Grabado del conde de Buffon", "autor": "Grabado anónimo", "licencia": "Dominio público", "fuente": "https://commons.wikimedia.org/wiki/File:Georges-Louis_Leclerc,_Comte_de_Buffon.jpg"},
      "fuentes": [{ "titulo": "Georges-Louis Leclerc de Buffon (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Georges-Louis_Leclerc_de_Buffon" }]
    },
    {
      "id": "cuvier",
      "titulo": "Cuvier demuestra la extinción",
      "inicio": "1796",
      "carril": "pruebas", "importancia": 2,
      "texto": "Georges Cuvier compara los huesos de mamuts con los de los elefantes actuales y concluye que son especies distintas y desaparecidas. La **extinción** queda probada. Cuvier la explicó con catástrofes sucesivas y rechazó que las especies se transformaran.",
      "imagen": {"src": "media/cuvier.webp", "alt": "Grabado de Georges Cuvier", "autor": "Wellcome Collection", "licencia": "CC BY 4.0", "fuente": "https://commons.wikimedia.org/wiki/File:Portrait_of_Georges_Cuvier_Wellcome_M0011660.jpg"},
      "fuentes": [{ "titulo": "Georges Cuvier (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Georges_Cuvier" }]
    },
    {
      "id": "malthus",
      "titulo": "Malthus y la lucha por la existencia",
      "inicio": "1798",
      "carril": "ideas", "importancia": 2,
      "texto": "Thomas Malthus sostiene en su *Ensayo sobre el principio de la población* que la población humana tiende a crecer más deprisa que los alimentos. Darwin lo leyó en 1838 y Wallace en 1844; a los dos les dio, al aplicarlo a todos los seres vivos, la clave de la competencia que hace posible la selección natural.",
      "imagen": {"src": "media/malthus.webp", "alt": "Retrato de Thomas Malthus sentado", "autor": "John Linnell", "licencia": "CC BY 4.0", "fuente": "https://commons.wikimedia.org/wiki/File:Thomas_Robert_Malthus_Wellcome_L0069037_-crop.jpg"},
      "fuentes": [{ "titulo": "Thomas Malthus (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Thomas_Malthus" }]
    },
    {
      "id": "lamarck",
      "titulo": "Lamarck publica la Filosofía zoológica",
      "inicio": "1809",
      "carril": "ideas", "importancia": 3,
      "texto": "Jean-Baptiste Lamarck presenta la primera teoría completa de la evolución: las especies se transforman a lo largo del tiempo y tienden a hacerse más complejas. Para explicar la adaptación recurre al uso y desuso de los órganos y a la **herencia de los caracteres adquiridos**, una creencia muy extendida en su época.",
      "imagen": {"src": "media/lamarck.webp", "alt": "Retrato de Jean-Baptiste Lamarck", "autor": "Charles Thévenin", "licencia": "Dominio público", "fuente": "https://commons.wikimedia.org/wiki/File:Jean-Baptiste_de_Lamarck.jpg"},
      "fuentes": [{ "titulo": "Lamarckismo (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Lamarckismo" }]
    },
    {
      "id": "lyell",
      "titulo": "Lyell, los Principios de geología",
      "inicio": "1830", "fin": "1833",
      "carril": "ideas", "importancia": 2,
      "texto": "Charles Lyell defiende que la Tierra se ha formado por procesos lentos que todavía actúan (uniformismo) y que eso exige un tiempo inmenso. Darwin se llevó el primer volumen en el *Beagle*: el tiempo profundo de Lyell es el que necesita la selección natural.",
      "imagen": {"src": "media/lyell.webp", "alt": "Grabado de Charles Lyell", "autor": "Grabado publicado en Biographies of Scientific Men", "licencia": "Dominio público", "fuente": "https://commons.wikimedia.org/wiki/File:Sir_Charles_Lyell,_Bart.jpg"},
      "fuentes": [{ "titulo": "Principios de geología (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Principios_de_geolog%C3%ADa" }]
    },
    {
      "id": "beagle",
      "titulo": "El viaje del Beagle",
      "inicio": "1831-12-27", "fin": "1836-10-02",
      "carril": "pruebas", "importancia": 3,
      "texto": "Charles Darwin da la vuelta al mundo como naturalista a bordo del HMS *Beagle*. Recoge fósiles en Sudamérica, observa la distribución de las especies y vive un terremoto en Chile. A la vuelta, ese material le llevará a convencerse de que las especies cambian.",
      "imagen": {"src": "media/beagle.webp", "alt": "Acuarela del HMS Beagle anclado en la Tierra del Fuego", "autor": "Conrad Martens", "licencia": "Dominio público", "fuente": "https://commons.wikimedia.org/wiki/File:HMS_Beagle_by_Conrad_Martens.jpg"},
      "fuentes": [{ "titulo": "Segundo viaje del HMS Beagle (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Segundo_viaje_del_HMS_Beagle" }]
    },
    {
      "id": "galapagos",
      "titulo": "Darwin en las Galápagos",
      "inicio": "1835-09-15", "fin": "1835-10-20",
      "carril": "pruebas", "importancia": 2,
      "texto": "Durante cinco semanas, Darwin recorre las islas Galápagos. Ya allí nota que los sinsontes y las tortugas cambian de una isla a otra. Los famosos pinzones, que ni siquiera etiquetó por islas, cobraron importancia en 1837, cuando el ornitólogo John Gould los identificó como un grupo de especies emparentadas.",
      "imagen": {"src": "media/galapagos.webp", "alt": "Cuatro cabezas de pinzones de las Galápagos con picos de distinta forma", "autor": "John Gould", "licencia": "Dominio público", "fuente": "https://commons.wikimedia.org/wiki/File:Darwin%27s_finches_by_Gould.jpg"},
      "video": "https://commons.wikimedia.org/wiki/File:Woodpecker_finch_uses_a_tool_to_extract_invertebrates.webm", "videoTitulo": "Uno de los pinzones de Darwin, el carpintero, usa una herramienta para sacar su comida (Andrew Katsis, CC BY 4.0)",
      "fuentes": [{ "titulo": "Islas Galápagos (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Islas_Gal%C3%A1pagos" }, { "titulo": "Sulloway (1982), Darwin and his finches: the evolution of a legend", "url": "https://darwin-online.org.uk/converted/Ancillary/1982_SullowayFinches_A86.html" }]
    },
    {
      "id": "arbol-1837",
      "titulo": "Darwin dibuja su primer árbol",
      "inicio": "1837-07",
      "carril": "ideas", "importancia": 1,
      "texto": "En su cuaderno B, Darwin escribe «I think» y dibuja un árbol ramificado: las especies actuales son las puntas de las ramas de un mismo tronco. Es su primer esbozo de la evolución como un árbol de parentesco (Lamarck había publicado en 1809 un esquema ramificado).",
      "imagen": {"src": "media/arbol-1837.webp", "alt": "Página del cuaderno de Darwin con el árbol ramificado y las palabras «I think»", "autor": "Charles Darwin", "licencia": "Dominio público", "fuente": "https://commons.wikimedia.org/wiki/File:Darwin_Tree_1837.png"},
      "fuentes": [{ "titulo": "Darwin Correspondence Project: «I think»", "url": "https://darwinproject.ac.uk/darwin-s-species-notebooks-i-think" }]
    },
    {
      "id": "wallace-malasia",
      "titulo": "Wallace en el archipiélago malayo",
      "inicio": "1854", "fin": "1862",
      "carril": "pruebas", "importancia": 1,
      "texto": "Alfred Russel Wallace recorre durante ocho años las islas entre Asia y Australia recogiendo más de cien mil ejemplares. Allí observa la frontera entre dos faunas que hoy se llama **línea de Wallace**.",
      "imagen": {"src": "media/wallace-malasia.webp", "alt": "Fotografía de Alfred Russel Wallace de pie junto a una silla", "autor": "Autor desconocido", "licencia": "Dominio público", "fuente": "https://commons.wikimedia.org/wiki/File:Alfred_Russel_Wallace_1862_-_Project_Gutenberg_eText_15997.png"},
      "fuentes": [{ "titulo": "Línea de Wallace (Wikipedia)", "url": "https://es.wikipedia.org/wiki/L%C3%ADnea_de_Wallace" }]
    },
    {
      "id": "ternate",
      "titulo": "El ensayo de Ternate",
      "inicio": "1858-02", "aprox": true,
      "carril": "ideas", "importancia": 2,
      "texto": "Desde las Molucas (fechado en Ternate, aunque probablemente lo escribió en la isla de Gilolo), Wallace envía a Darwin un ensayo en el que explica, de forma independiente, la misma idea en la que Darwin trabajaba desde hacía veinte años: la selección natural.",
      "imagen": {"src": "media/ternate.webp", "alt": "Litografía del siglo XIX de la isla de Ternate, un volcán humeante junto al mar", "autor": "Josias Cornelis Rappard (Wereldmuseum Amsterdam)", "licencia": "CC BY-SA 3.0", "fuente": "https://commons.wikimedia.org/wiki/File:COLLECTIE_TROPENMUSEUM_Uitzicht_op_Ternate_TMnr_3728-865.jpg"},
      "fuentes": [{ "titulo": "Alfred Russel Wallace (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Alfred_Russel_Wallace" }]
    },
    {
      "id": "linnean-1858",
      "titulo": "Darwin y Wallace en la Sociedad Linneana",
      "inicio": "1858-07-01",
      "carril": "ideas", "importancia": 2,
      "texto": "Charles Lyell y Joseph Hooker organizan la lectura conjunta de los textos de Darwin y de Wallace en la Sociedad Linneana de Londres. Es la primera presentación pública de la teoría de la selección natural, y pasa casi desapercibida.",
      "imagen": {"src": "media/linnean-1858.webp", "alt": "Primera página del artículo conjunto de Darwin y Wallace, leído el 1 de julio de 1858", "autor": "Charles Darwin y Alfred Russel Wallace", "licencia": "Dominio público", "fuente": "https://commons.wikimedia.org/wiki/File:1858-Darwin-Species.jpg"},
      "fuentes": [{ "titulo": "Alfred Russel Wallace (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Alfred_Russel_Wallace" }]
    },
    {
      "id": "origen",
      "titulo": "El origen de las especies",
      "inicio": "1859-11-24",
      "carril": "ideas", "importancia": 3,
      "texto": "Darwin publica *El origen de las especies*. Reúne una enorme cantidad de pruebas de que todas las especies descienden con modificaciones de antepasados comunes y propone la **selección natural** como mecanismo principal. Las librerías se reparten toda la primera tirada, unos 1250 ejemplares, en la venta a libreros, dos días antes de la publicación.",
      "imagen": {"src": "media/origen.webp", "alt": "Portada de la primera edición de El origen de las especies", "autor": "John Murray, Publisher", "licencia": "Dominio público", "fuente": "https://commons.wikimedia.org/wiki/File:Origin_of_Species_title_page.jpg"},
      "fuentes": [{ "titulo": "El origen de las especies (Wikipedia)", "url": "https://es.wikipedia.org/wiki/El_origen_de_las_especies" }]
    },
    {
      "id": "archaeopteryx",
      "titulo": "Aparece Archaeopteryx",
      "inicio": "1861",
      "carril": "pruebas", "importancia": 2,
      "texto": "En las calizas de Solnhofen (Alemania) se encuentra el esqueleto de un animal con plumas, dientes y cola larga, con rasgos de dinosaurio y de ave. Llega dos años después de *El origen* y se convierte en el ejemplo clásico de forma de transición.",
      "imagen": {"src": "media/archaeopteryx.webp", "alt": "Fósil de Archaeopteryx del Museo de Historia Natural de Berlín", "autor": "H. Raab", "licencia": "CC BY-SA 3.0", "fuente": "https://commons.wikimedia.org/wiki/File:Archaeopteryx_lithographica_(Berlin_specimen).jpg"},
      "fuentes": [{ "titulo": "Archaeopteryx (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Archaeopteryx" }]
    },
    {
      "id": "mendel",
      "titulo": "Mendel presenta sus experimentos con guisantes",
      "inicio": "1865-02-08",
      "carril": "herencia", "importancia": 3,
      "texto": "Gregor Mendel expone en Brno los resultados de ocho años de cruces de guisantes, publicados en 1866. Demuestra que los caracteres se heredan como **factores** que no se mezclan y que se reparten según proporciones fijas. Casi nadie le presta atención durante 35 años.",
      "imagen": {"src": "media/mendel.webp", "alt": "Fotografía de Gregor Mendel", "autor": "Autor desconocido", "licencia": "Dominio público", "fuente": "https://commons.wikimedia.org/wiki/File:Gregor_Mendel_2.jpg"},
      "fuentes": [{ "titulo": "Leyes de Mendel (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Leyes_de_Mendel" }]
    },
    {
      "id": "descendencia",
      "titulo": "El origen del hombre",
      "inicio": "1871-02-24",
      "carril": "ideas", "importancia": 1,
      "texto": "Darwin aplica la teoría a nuestra especie en *El origen del hombre* y desarrolla la **selección sexual** para explicar caracteres como la cola del pavo real.",
      "imagen": {"src": "media/descendencia.webp", "alt": "Fotografía de Charles Darwin anciano, con barba blanca", "autor": "Julia Margaret Cameron", "licencia": "Dominio público", "fuente": "https://commons.wikimedia.org/wiki/File:Charles_Darwin_01.jpg"},
      "fuentes": [{ "titulo": "El origen del hombre (Wikipedia)", "url": "https://es.wikipedia.org/wiki/El_origen_del_hombre" }]
    },
    {
      "id": "weismann",
      "titulo": "Weismann y el plasma germinal",
      "inicio": "1892",
      "carril": "herencia", "importancia": 1,
      "texto": "August Weismann sostiene que la herencia pasa solo por las células reproductoras, separadas del resto del cuerpo. Lo que el cuerpo adquiere en vida no se transmite. Con ello rechaza la herencia de los caracteres adquiridos, aunque esa idea conservó defensores hasta bien entrado el siglo XX.",
      "imagen": {"src": "media/weismann.webp", "alt": "Esquema de la teoría de Weismann: el germoplasma pasa de una generación a otra y de él se desarrolla cada vez el resto del cuerpo, el soma", "autor": "Ian Alexander; traducción de Senda1234", "licencia": "CC BY-SA 4.0", "fuente": "https://commons.wikimedia.org/wiki/File:Weismann%27s_Germ_Plasm-es.svg"},
      "fuentes": [{ "titulo": "August Weismann (Wikipedia)", "url": "https://es.wikipedia.org/wiki/August_Weismann" }]
    },
    {
      "id": "redescubrimiento",
      "titulo": "Redescubrimiento de Mendel",
      "inicio": "1900",
      "carril": "herencia", "importancia": 2,
      "texto": "Hugo de Vries, Carl Correns y Erich von Tschermak publican en 1900 cruces que confirman los resultados de Mendel y dan a conocer su trabajo. Nace la genética.",
      "imagen": {"src": "media/redescubrimiento.webp", "alt": "Retrato de Hugo de Vries", "autor": "Autor desconocido", "licencia": "Dominio público", "fuente": "https://commons.wikimedia.org/wiki/File:Portrait_of_Hugo_de_Vries.jpg"},
      "fuentes": [{ "titulo": "Gregor Mendel (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Gregor_Mendel" }]
    },
    {
      "id": "hardy-weinberg",
      "titulo": "La ley de Hardy-Weinberg",
      "inicio": "1908",
      "carril": "herencia", "importancia": 1,
      "texto": "Godfrey Hardy y Wilhelm Weinberg demuestran, por separado, que en una población grande sin selección, mutación ni migración las frecuencias de los alelos se mantienen de una generación a otra. Esa referencia de equilibrio permite medir cuándo una población está evolucionando y es la base de la genética de poblaciones.",
      "imagen": {"src": "media/hardy-weinberg.webp", "alt": "Gráfico de la ley de Hardy-Weinberg: frecuencia de los genotipos AA, Aa y aa según la de los alelos", "autor": "Johnuniq", "licencia": "CC BY-SA 3.0", "fuente": "https://commons.wikimedia.org/wiki/File:Hardy-Weinberg.svg"},
      "fuentes": [{ "titulo": "Ley de Hardy-Weinberg (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Ley_de_Hardy-Weinberg" }]
    },
    {
      "id": "morgan",
      "titulo": "Morgan y la mosca del vinagre",
      "inicio": "1910",
      "carril": "herencia", "importancia": 2,
      "texto": "Thomas Hunt Morgan encuentra un macho de *Drosophila* con los ojos blancos y estudia cómo se hereda. Aporta la primera prueba experimental de que un gen concreto está en un **cromosoma**, el X, y de que hay caracteres ligados al sexo.",
      "imagen": {"src": "media/morgan.webp", "alt": "Fotografía de Thomas Hunt Morgan", "autor": "Autor desconocido", "licencia": "Dominio público", "fuente": "https://commons.wikimedia.org/wiki/File:Thomas_Hunt_Morgan.jpg"},
      "fuentes": [{ "titulo": "Thomas Hunt Morgan (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Thomas_Hunt_Morgan" }]
    },
    {
      "id": "fisher",
      "titulo": "Fisher une Mendel y Darwin",
      "inicio": "1930",
      "carril": "herencia", "importancia": 1,
      "texto": "En *La teoría genética de la selección natural*, Ronald Fisher demuestra con matemáticas que la herencia mendeliana y la selección natural son compatibles. Junto con J. B. S. Haldane y Sewall Wright funda la genética de poblaciones.",
      "imagen": {"src": "media/fisher.webp", "alt": "Fotografía de Ronald Fisher en 1952", "autor": "Barry Eagel", "licencia": "CC BY-SA 4.0", "fuente": "https://commons.wikimedia.org/wiki/File:Ronald_Aylmer_Fisher_1952.jpg"},
      "fuentes": [{ "titulo": "Genética de poblaciones (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Gen%C3%A9tica_de_poblaciones" }]
    },
    {
      "id": "dobzhansky-1937",
      "titulo": "Genética y el origen de las especies",
      "inicio": "1937",
      "carril": "ideas", "importancia": 2,
      "texto": "Theodosius Dobzhansky lleva la genética de poblaciones a las poblaciones naturales y explica cómo surgen especies nuevas. El libro abre la **síntesis moderna** de la evolución.",
      "imagen": {"src": "media/dobzhansky-1937.webp", "alt": "Fotografía de Theodosius Dobzhansky en Brasil, en 1943", "autor": "Autor desconocido", "licencia": "Dominio público", "fuente": "https://commons.wikimedia.org/wiki/File:Dobzhansky_no_Brasil_em_1943.jpg"},
      "fuentes": [{ "titulo": "Theodosius Dobzhansky (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Theodosius_Dobzhansky" }]
    },
    {
      "id": "sintesis-1942",
      "titulo": "La síntesis moderna",
      "inicio": "1942",
      "carril": "ideas", "importancia": 2,
      "texto": "Julian Huxley le pone nombre con *Evolución: la síntesis moderna*, y Ernst Mayr define la especie como un grupo de poblaciones que pueden cruzarse entre sí y están aisladas reproductivamente de otros grupos. Con George G. Simpson (1944) se suma la paleontología, y genética, paleontología y sistemática quedan unidas en una sola teoría.",
      "imagen": {"src": "media/sintesis-1942.webp", "alt": "Fotografía de Julian Huxley en 1964", "autor": "Autor desconocido; Anefo (Archivo Nacional de los Países Bajos)", "licencia": "CC BY-SA 3.0 nl", "fuente": "https://commons.wikimedia.org/wiki/File:Julian_Huxley_1964.jpg"},
      "fuentes": [{ "titulo": "Síntesis evolutiva moderna (Wikipedia)", "url": "https://es.wikipedia.org/wiki/S%C3%ADntesis_evolutiva_moderna" }]
    },
    {
      "id": "adn",
      "titulo": "La doble hélice del ADN",
      "inicio": "1953-04-25",
      "carril": "herencia", "importancia": 3,
      "texto": "James Watson y Francis Crick publican en *Nature* la estructura del ADN, apoyándose en las imágenes de difracción de rayos X de Rosalind Franklin y Maurice Wilkins. La doble hélice explica cómo se copia la información hereditaria y cómo pueden aparecer mutaciones. En 1958, Matthew Meselson y Franklin Stahl comprobaron que cada copia conserva una de las dos cadenas originales.",
      "imagen": {"src": "media/adn.webp", "alt": "Esquema de la doble hélice del ADN con sus pares de bases", "autor": "Michael Ströck", "licencia": "CC BY-SA 3.0", "fuente": "https://commons.wikimedia.org/wiki/File:DNA_Overview.png"},
      "video": "https://www.youtube.com/watch?v=u-X6CdHvT-Q", "videoTitulo": "El método científico, con el experimento de Meselson y Stahl",
      "fuentes": [{ "titulo": "Watson y Crick (1953), Nature 171: 737-738", "url": "https://doi.org/10.1038/171737a0" }]
    },
    {
      "id": "margulis",
      "titulo": "Margulis y la endosimbiosis",
      "inicio": "1967",
      "carril": "ideas", "importancia": 2,
      "texto": "Lynn Margulis recupera y fundamenta una idea de Konstantín Merezhkovski (1905): las mitocondrias y los cloroplastos fueron bacterias que vivían dentro de otras células. Rechazada al principio, la **endosimbiosis** se confirma en los años setenta y ochenta al comparar el ADN y el ARN ribosómico de esos orgánulos con los de bacterias.",
      "imagen": {"src": "media/margulis.webp", "alt": "Lynn Margulis durante una conferencia en 2005", "autor": "Javier Pedreira", "licencia": "CC BY 2.0", "fuente": "https://commons.wikimedia.org/wiki/File:Lynn_Margulis_2005.jpg"},
      "video": "https://www.youtube.com/watch?v=nE2NX9SwNj4", "videoTitulo": "La teoría endosimbiótica: el origen de las mitocondrias y los cloroplastos",
      "fuentes": [{ "titulo": "Endosimbiosis seriada (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Endosimbiosis_seriada" }]
    },
    {
      "id": "kimura",
      "titulo": "La teoría neutralista",
      "inicio": "1968",
      "carril": "herencia", "importancia": 1,
      "texto": "Motoo Kimura propone que la mayoría de los cambios que se fijan en el ADN y las proteínas no son ni buenos ni malos y se extienden por azar (**deriva genética**). La selección natural no es el único motor de la evolución molecular.",
      "imagen": {"src": "media/kimura.webp", "alt": "Fotografía de Motoo Kimura en 1986", "autor": "Autor desconocido; en Kumar y Gojobori (2023)", "licencia": "CC BY 4.0", "fuente": "https://commons.wikimedia.org/wiki/File:Motoo_Kimura_(1986)_(cropped).png"},
      "fuentes": [{ "titulo": "Teoría neutralista de la evolución molecular (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Teor%C3%ADa_neutralista_de_la_evoluci%C3%B3n_molecular" }]
    },
    {
      "id": "equilibrio-puntuado",
      "titulo": "El equilibrio puntuado",
      "inicio": "1972",
      "carril": "ideas", "importancia": 1,
      "texto": "Niles Eldredge y Stephen Jay Gould proponen que muchas especies permanecen casi sin cambios durante largos periodos y cambian en intervalos relativamente breves, lo que explicaría por qué el registro fósil muestra pocas formas intermedias.",
      "imagen": {"src": "media/equilibrio-puntuado.webp", "alt": "Dos árboles comparados: en el gradualismo las ramas se separan poco a poco; en el equilibrio puntuado o interrumpido, de golpe, y después apenas cambian", "autor": "Miguel Chavez, wooptoo y PePeEfe", "licencia": "Dominio público", "fuente": "https://commons.wikimedia.org/wiki/File:Equilibrio_interrumpido.svg"},
      "fuentes": [{ "titulo": "Equilibrio puntuado (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Equilibrio_puntuado" }]
    },
    {
      "id": "nada-tiene-sentido",
      "titulo": "«Nada tiene sentido en biología…»",
      "inicio": "1973",
      "carril": "ideas", "importancia": 1,
      "texto": "Dobzhansky publica un ensayo cuyo título resume el papel de la evolución en las ciencias de la vida: *Nada tiene sentido en biología si no es a la luz de la evolución*.",
      "imagen": {"src": "media/nada-tiene-sentido.webp", "alt": "Mosaico de la Universidad de Notre Dame con una doble hélice y la frase de Dobzhansky en inglés", "autor": "SteveMcCluskey", "licencia": "CC BY-SA 3.0", "fuente": "https://commons.wikimedia.org/wiki/File:Dobzhansky_Evolution_Notre_Dame.jpg"},
      "fuentes": [{ "titulo": "Theodosius Dobzhansky (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Theodosius_Dobzhansky" }]
    },
    {
      "id": "lucy",
      "titulo": "Lucy",
      "inicio": "1974-11-24",
      "carril": "pruebas", "importancia": 2,
      "texto": "En Hadar (Etiopía), una expedición dirigida por Donald Johanson, Yves Coppens y Maurice Taieb encuentra el esqueleto parcial de una hembra de *Australopithecus afarensis* de unos 3,2 millones de años. Caminaba erguida, pero tenía un cerebro del tamaño del de un chimpancé.",
      "imagen": {"src": "media/lucy.webp", "alt": "Huesos del esqueleto de Lucy sobre fondo negro", "autor": "120 (Wikimedia Commons)", "licencia": "CC BY 2.5", "fuente": "https://commons.wikimedia.org/wiki/File:Lucy_blackbg.jpg"},
      "fuentes": [{ "titulo": "Lucy (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Lucy" }]
    },
    {
      "id": "grant-daphne",
      "titulo": "La selección natural, en directo",
      "inicio": "1977",
      "carril": "pruebas", "importancia": 2,
      "texto": "Una sequía en la isla Daphne Major (Galápagos) deja casi solo semillas grandes y duras. Peter y Rosemary Grant, que miden a todos los pinzones de la isla, comprueban que sobreviven sobre todo los de pico más grande y que la generación siguiente nace con el pico más grande: la selección natural, medida en un solo año.",
      "imagen": {"src": "media/grant-daphne.webp", "alt": "La isla Daphne Major, un pequeño volcán rodeado de mar, vista desde el aire", "autor": "Sam L.", "licencia": "CC BY-SA 2.0", "fuente": "https://commons.wikimedia.org/wiki/File:Daphne_Major_-_L.jpg"},
      "fuentes": [{ "titulo": "Boag y Grant (1981), Science 214: 82-85", "url": "https://doi.org/10.1126/science.214.4516.82" }]
    },
    {
      "id": "arqueas",
      "titulo": "Woese identifica las arqueas",
      "inicio": "1977",
      "carril": "pruebas", "importancia": 1,
      "texto": "Comparando el ARN ribosómico, Carl Woese y George Fox descubren que algunos microbios que parecían bacterias forman un linaje propio, al que llamaron arqueobacterias (**arqueas** desde 1990). El árbol de la vida pasa a tener tres grandes ramas, los dominios.",
      "imagen": {"src": "media/arqueas.webp", "alt": "Fotografía de Carl Woese en 2004", "autor": "Don Hamerman", "licencia": "CC BY 3.0", "fuente": "https://commons.wikimedia.org/wiki/File:Carl_Woese.jpg"},
      "fuentes": [{ "titulo": "Archaea (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Archaea" }]
    },
    {
      "id": "hox",
      "titulo": "Los genes del plan corporal",
      "inicio": "1984",
      "carril": "herencia", "importancia": 1,
      "texto": "Se descubre la **homeobox**, una secuencia compartida por los genes que organizan el cuerpo de moscas, ratones y personas. Es el gran impulso de la biología evolutiva del desarrollo (evo-devo): animales muy distintos usan las mismas herramientas genéticas.",
      "imagen": {"src": "media/hox.webp", "alt": "Esquema de una mosca del vinagre: cada parte del cuerpo, del color del gen Hox que la organiza", "autor": "PhiLiP", "licencia": "Dominio público", "fuente": "https://commons.wikimedia.org/wiki/File:Hoxgenesoffruitfly.svg"},
      "fuentes": [{ "titulo": "Homeobox (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Homeobox" }]
    },
    {
      "id": "genoma",
      "titulo": "Proyecto Genoma Humano",
      "inicio": "1990-10", "fin": "2003-04",
      "carril": "herencia", "importancia": 2,
      "texto": "Un consorcio internacional lee casi todas las aproximadamente 3000 millones de letras del ADN humano (la secuencia completa, sin huecos, llegó en 2022). Comparar genomas completos se convierte en la forma más precisa de reconstruir el parentesco entre especies.",
      "imagen": {"src": "media/genoma.webp", "alt": "Estantería llena de volúmenes con el genoma humano impreso, en la Wellcome Collection de Londres", "autor": "Russ London", "licencia": "CC BY-SA 3.0", "fuente": "https://commons.wikimedia.org/wiki/File:Wellcome_genome_bookcase.png"},
      "fuentes": [{ "titulo": "Proyecto Genoma Humano (Wikipedia)", "url": "https://es.wikipedia.org/wiki/Proyecto_Genoma_Humano" }]
    },
    {
      "id": "tiktaalik",
      "titulo": "Tiktaalik, del agua a la tierra",
      "inicio": "2006-04-06",
      "carril": "pruebas", "importancia": 2,
      "texto": "Se publica el hallazgo, en el Ártico canadiense, de un pez de 375 millones de años con cuello y aletas con huesos parecidos a los de una pata. Lo encontraron buscando en rocas de la edad y el ambiente que predecía la teoría.",
      "imagen": {"src": "media/tiktaalik.webp", "alt": "Reconstrucción de Tiktaalik, un pez con aletas robustas", "autor": "Nobu Tamura", "licencia": "CC BY 2.5", "fuente": "https://commons.wikimedia.org/wiki/File:Tiktaalik_BW.jpg"},
      "fuentes": [{ "titulo": "Daeschler, Shubin y Jenkins (2006), Nature 440: 757-763", "url": "https://doi.org/10.1038/nature04639" }]
    },
    {
      "id": "neandertal",
      "titulo": "El genoma neandertal",
      "inicio": "2010-05-07",
      "carril": "pruebas", "importancia": 2,
      "texto": "El equipo de Svante Pääbo publica el borrador del genoma neandertal y descubre que las poblaciones humanas actuales de fuera de África conservan una pequeña parte de ADN neandertal. Pääbo recibió el Premio Nobel en 2022.",
      "imagen": {"src": "media/neandertal.webp", "alt": "Cráneos enfrentados de un humano moderno, a la izquierda, y de un neandertal, a la derecha", "autor": "Matt Celesky; traducción de Lourdes Sada", "licencia": "CC BY-SA 2.0", "fuente": "https://commons.wikimedia.org/wiki/File:Sapiens_neanderthal_comparison_ES.png"},
      "fuentes": [{ "titulo": "Green y otros (2010), Science 328: 710-722", "url": "https://doi.org/10.1126/science.1188021" }]
    }
  ]
};
