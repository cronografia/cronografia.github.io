# Capturas de la ayuda

Las tres capturas numeradas de la ayuda (el eje, el editor y la ficha de un hecho)
se rehacen en cada idioma cuando cambia la interfaz:

```bash
python3 -m http.server 8766 &                     # desde la raíz del repositorio
for l in es ca gl eu en; do
  probar-web "http://localhost:8766/" -n chromium -d escritorio -l cronografia-idioma=$l \
    -s herramientas/capturas-ayuda.cjs -o /tmp/capturas-$l --sin-capturas
  d=ayuda/$l; [ $l = es ] && d=ayuda
  python3 herramientas/numerar-capturas.py /tmp/capturas-$l $d
done
node herramientas/actualizar-sw.mjs
```

Los números de cada imagen se explican en la ayuda, en el mismo orden.
