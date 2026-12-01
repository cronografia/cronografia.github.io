#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Numera las capturas de la ayuda (salida de capturas-ayuda.cjs) y las guarda en
ayuda/<idioma>/ (o en ayuda/ para el castellano). Uso:
    numerar-capturas.py CARPETA_CON_LAS_CAPTURAS DESTINO"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

origen, destino = Path(sys.argv[1]), Path(sys.argv[2])
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
R = 15

def circulo(d, cx, cy, num):
    d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=(214, 40, 57), outline=(255, 255, 255), width=3)
    d.text((cx - d.textlength(num, font=f) / 2, cy - 10.5), num, fill=(255, 255, 255), font=f)

# El eje
p = json.load(open(origen / 'eje.json'))
im = Image.open(origen / 'eje.png').convert('RGB'); d = ImageDraw.Draw(im)
for num, k, lado in [('1', 'vistas', 'derecha'), ('2', 'escala', 'derecha'), ('3', 'era', 'dentro-derecha'), ('4', 'tema', 'derecha'),
                     ('5', 'hecho', 'izquierda'), ('6', 'periodo', 'abajo'), ('7', 'oculto', 'arriba'), ('8', 'minimapa', 'arriba-izq'),
                     ('9', 'zoom', 'izquierda'), ('10', 'compartir', 'abajo-izq')]:
    b = p[k]; x, y, w, h = b['x'], b['y'], b['w'], b['h']
    cx, cy = {'derecha': (x + w + R + 3, y + h / 2), 'izquierda': (x - R - 4, y + h / 2), 'abajo': (x + min(w, 60) / 2, y + h + R + 4),
              'arriba': (x + w / 2, y - R - 4), 'arriba-izq': (x + 60, y - R - 4), 'dentro-derecha': (x + w - R - 6, y + h / 2),
              'abajo-izq': (x - R + 6, y + h + R + 2)}[lado]
    circulo(d, cx, cy, num)
im.save(destino / 'partes-del-eje.webp', 'WEBP', quality=84, method=6)

# El editor
p = json.load(open(origen / 'editor.json'))
im = Image.open(origen / 'editor.png').convert('RGB'); d = ImageDraw.Draw(im)
c = lambda k: (p[k]['x'], p[k]['y'], p[k]['w'], p[k]['h'])
Y = 46
x, y, w, h = c('volver'); circulo(d, x + w / 2, Y, '1')
x, y, w, h = c('titulo'); circulo(d, x + 150, Y, '2')
x, y, w, h = c('deshacer'); circulo(d, x + w + 1, Y, '3')
x, y, w, h = c('ayuda'); circulo(d, x + w / 2, Y, '4')
x, y, w, h = c('compartir'); circulo(d, x + w / 2, Y + 2, '5')
x, y, w, h = c('pestanas'); circulo(d, x + w - R - 2, y + h / 2, '6')
x, y, w, h = c('anadir'); circulo(d, x + w - 6, y + 4, '7')
x, y, w, h = c('ia'); circulo(d, x + w - 4, y + 4, '8')
x, y, w, h = c('buscar'); circulo(d, x + w - R - 8, y + h / 2, '9')
x, y, w, h = c('fila'); circulo(d, x + w - 25, y + h / 2, '10')
x, y, w, h = c('aviso'); circulo(d, x - R - 10, y + h / 2, '11')
x, y, w, h = c('previa'); circulo(d, x + w / 2 + 30, y + 12 + R, '12')
im.save(destino / 'editor.webp', 'WEBP', quality=84, method=6)

# La ficha de un hecho
q = json.load(open(origen / 'ficha.json'))
im = Image.open(origen / 'ficha.png').convert('RGB')
y0 = int(q['titulo']['y'] + q['titulo']['h']) + 1; y1 = int(q['final']['y'] + q['final']['h']) + 14
im = im.crop((0, y0, 500, y1)); d = ImageDraw.Draw(im)
for num, k in [('1', 'titulo'), ('2', 'fecha'), ('3', 'marcas'), ('4', 'fin'), ('5', 'tema'), ('6', 'importancia'), ('7', 'texto'),
               ('8', 'imagen'), ('9', 'video'), ('10', 'fuentes'), ('11', 'final')]:
    b = q[k]; yy = b['y'] - y0 + b['h'] / 2
    if k == 'titulo': yy = b['y'] - y0 + b['h'] + 20
    d.line([(416, yy), (465 - R, yy)], fill=(214, 40, 57), width=2)
    circulo(d, 465, yy, num)
im.save(destino / 'ficha-hecho.webp', 'WEBP', quality=84, method=6)
print(f'{destino}: partes-del-eje.webp, editor.webp, ficha-hecho.webp ({im.size[0]}×{im.size[1]})')
