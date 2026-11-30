# 3. Las fechas se escriben como los historiadores y se calculan en años astronómicos

Fecha: 2026-11-30 · Estado: aceptado

## Contexto

Una línea de tiempo puede ir de miles de millones de años a días concretos, y
tiene que admitir fechas antes de Cristo, aproximadas y periodos. Las fechas las
escribirán personas y, sobre todo, IA.

## Decisión

- En los datos, texto con la precisión que se conoce: `"1859"`, `"1859-11"`,
  `"1859-11-24"`. Los años antes de Cristo, en negativo como los escriben los
  historiadores (`"-350"` es el 350 a. C., sin año 0). El tiempo profundo, en
  años: `"-65000000"`.
- Por dentro, cada instante es un número decimal de años astronómicos (el 1 a. C.
  es el 0) con la fracción del año transcurrida, en calendario gregoriano
  proléptico. Un hecho ocupa toda su precisión y se dibuja en su centro.
- Las marcas de la escala antes de Cristo caen en cifras redondas (100 a. C.,
  no 101 a. C.). Con el tiempo profundo a la vista (antes de hace 100 000 años),
  la escala rotula la antigüedad en Ma y ka, con una nota que lo explica.
- No hay horas.

## Alternativas descartadas

- **Objetos `Date` de JavaScript**: no llegan al tiempo geológico y el año 0 se
  presta a errores.
- **Años astronómicos en los datos**: más cómodos para calcular, pero las IA y
  las personas escriben `-350` pensando en el 350 a. C.

## Consecuencias

- Las fechas julianas anteriores a 1582 se tratan como gregorianas: un desfase de
  días que solo se nota con precisión de día. Pendiente de decidir si hace falta.
