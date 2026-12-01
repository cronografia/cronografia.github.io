// SPDX-License-Identifier: AGPL-3.0-or-later
// De qué web es cada vídeo (ADR 16).
import test from 'node:test';
import assert from 'node:assert/strict';
import { webDelVideo } from '../../app/videos.js';

test('reconoce las direcciones de las cinco webs que se ven dentro', () => {
  const casos = {
    'https://www.youtube.com/watch?v=aqz-KE-bpKQ': ['youtube', 'aqz-KE-bpKQ'],
    'https://www.youtube.com/watch?feature=share&v=aqz-KE-bpKQ&t=30': ['youtube', 'aqz-KE-bpKQ'],
    'https://youtu.be/aqz-KE-bpKQ?t=12': ['youtube', 'aqz-KE-bpKQ'],
    'https://m.youtube.com/shorts/aqz-KE-bpKQ': ['youtube', 'aqz-KE-bpKQ'],
    'https://vimeo.com/76979871': ['vimeo', '76979871'],
    'https://archive.org/details/pgctvmd-CTV_News_7_16_19': ['archive', 'pgctvmd-CTV_News_7_16_19'],
    'https://commons.wikimedia.org/wiki/File:Apollo_11_Landing_-_first_steps_on_the_moon.ogv': ['commons', 'Apollo_11_Landing_-_first_steps_on_the_moon.ogv'],
    'https://www.rtve.es/play/videos/el-perro-andaluz-by-manu-sanchez/jueves-nuevo-programa/17339032/': ['rtve', '17339032'],
    'https://www.rtve.es/v/17339032/': ['rtve', '17339032']
  };
  for (const [url, [web, id]] of Object.entries(casos)) assert.deepEqual(webDelVideo(url), { web, id }, url);
});

test('lo demás no es de ninguna web conocida', () => {
  for (const url of ['https://www.youtube.com/channel/UC123', 'https://commons.wikimedia.org/wiki/File:Foto.jpg',
    'https://www.rtve.es/noticias/20240101/algo/123456.shtml', 'https://example.org/video.mp4', '']) {
    assert.equal(webDelVideo(url), null, url);
  }
});
