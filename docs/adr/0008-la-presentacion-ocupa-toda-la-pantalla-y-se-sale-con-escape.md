# 8. La presentación ocupa toda la pantalla y se sale con Escape

Fecha: 2026-11-30 · Estado: aceptado

## Contexto

Juanjo pidió un modo de pantalla completa y, en la presentación, quitar la
barra superior y poder salir con Escape.

## Decisión

- El visor tiene un botón de pantalla completa (API Fullscreen del navegador),
  solo donde el navegador la permite para una página: no aparece en el iPhone.
- En la vista de presentación no hay barra superior. En la esquina quedan dos
  botones discretos, pantalla completa y salir, porque en el móvil no hay
  Escape. Escape sale de la presentación y vuelve a la vista de antes; en
  pantalla completa, el primer Escape lo usa el navegador para salir de ella.

- **Transiciones (01-12-2026):** Juanjo pidió que las diapositivas no se
  reemplazaran sin más y dejó la forma al agente. La que sale y la que entra se
  ven a la vez y se mueven en el sentido en que se avanza (deslizar, como la tira
  del tiempo); quien crea la línea puede elegir en «Estilo» fundido, acercar o
  ninguna (`estilo.transicion`). Con «reducir movimiento» en el sistema, no hay
  animación.

## Validación

Pruebas automáticas del 30-11-2026 en Chromium, Firefox y WebKit, escritorio y
móvil: la barra no se ve en la presentación, Escape y el botón vuelven al eje, y
la pantalla completa se activa en todos salvo en el iPhone (WebKit móvil), donde
el botón no aparece.
