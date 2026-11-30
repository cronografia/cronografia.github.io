# Cronografía

Aplicación web libre para hacer líneas de tiempo, a mano o con ayuda de una IA,
y compartirlas sin depender de ningún servidor.

> Estado: en desarrollo (paso 1 de 5: formato y visor). Lo publicado en https://cronografia.github.io es, por ahora, el visor con un ejemplo.

## Qué ofrece

- **Visor con tres vistas.** El **eje** tiene zoom real, de millones de años a días,
  con carriles por tema, periodos, eras y hechos que se ocultan por importancia al
  alejarse. La **presentación** enseña un hecho por pantalla con la tira del tiempo
  debajo. La **lista** es accesible y ordenada por eras.
- **Paquete zip que se abre solo.** Al descomprimirlo, `index.html` enseña la línea de
  tiempo sin conexión ni programas. La aplicación abre ese mismo zip para editarlo.
- **Sin servidor y sin recoger datos.** La línea viaja en el enlace o en el paquete.
- **En cinco idiomas:** castellano, catalán, gallego, euskera e inglés.

## Organización

| Ruta | Qué es |
|---|---|
| `visor/visor.js` | El visor. Va dentro de cada paquete; script clásico para que funcione desde el disco. |
| `visor/visor.css` | Su aspecto, con todos los colores y medidas en variables `--cg-…`. |
| `visor/plantilla.html` | El `index.html` de cada paquete. |
| `ejemplos/` | Paquetes de ejemplo, ya descomprimidos (se abren con doble clic). |
| `herramientas/actualizar-ejemplos.mjs` | Copia el visor actual a cada ejemplo y rehace su `index.html`. |
| `docs/formato.md` | Especificación del formato de los datos. |
| `docs/adr/` | Registro de decisiones. |
| `index.html` | Por ahora, el visor con el ejemplo; en el paso 2 será la aplicación. |

## Probarlo en local

```bash
python3 -m http.server 8766
# http://localhost:8766/
```

O abrir `ejemplos/ideas-evolutivas/index.html` con doble clic.

## Licencias

- Código: [GNU AGPL v3 o posterior](LICENSE).
- Contenido de los ejemplos y documentación: [CC BY-SA 4.0](LICENSE-contenido.md).
- Iconos: [Lucide](https://lucide.dev) (ISC).
- Imágenes de los ejemplos: cada una con su autoría y licencia en `datos.js` y en
  el panel de información del visor.

## Autoría

Juan José de Haro ([bilateria.org](https://bilateria.org)). Programado en diálogo
con asistentes de IA (nivel 4 del MIAE).
