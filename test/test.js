var val = require('../libs/unalib');
var assert = require('assert');

describe('unalib', function(){

  // --- Teléfono ---
  describe('funcion is_valid_phone', function(){
    it('deberia devolver true para 8297-8547', function(){
      assert.equal(val.is_valid_phone('8297-8547'), true);
    });
    it('deberia devolver false para 8297p-8547', function(){
      assert.equal(val.is_valid_phone('8297p-8547'), false);
    });
  });

  // --- Imágenes ---
  describe('funcion is_valid_url_image', function(){
    it('deberia devolver true para http://image.com/image.jpg', function(){
      assert.equal(val.is_valid_url_image('http://image.com/image.jpg'), true);
    });
    it('deberia devolver true para http://image.com/image.gif', function(){
      assert.equal(val.is_valid_url_image('http://image.com/image.gif'), true);
    });
    it('deberia devolver false para http://video.com/clip.mp4', function(){
      assert.equal(val.is_valid_url_image('http://video.com/clip.mp4'), false);
    });
  });

  // --- YouTube ---
  describe('funcion is_valid_yt_video', function(){
    it('deberia devolver true para un video de YouTube', function(){
      assert.equal(val.is_valid_yt_video('https://www.youtube.com/watch?v=qYwlqx-JLok'), true);
    });
  });

  // --- Validación integral: bloquea XSS y permite media ---
  describe('validateMessage', function () {
    it('bloquea XSS y lo deja como texto escapado', function () {
      const payload = { nombre: 'U', mensaje: '<img src=x onerror=alert(1)>' };
      const out = JSON.parse(val.validateMessage(JSON.stringify(payload)));
      // Debe renderizar texto, no ejecutar
      assert.ok(out.mensaje.includes('&lt;img'));
    });

    it('renderiza IMAGEN con <img>', function () {
      const payload = { nombre: 'U', mensaje: 'https://site.com/foto.png' };
      const out = JSON.parse(val.validateMessage(JSON.stringify(payload)));
      assert.ok(out.mensaje.startsWith('<img '));
    });

    it('renderiza VIDEO YouTube con <iframe>', function () {
      const payload = { nombre: 'U', mensaje: 'https://youtu.be/dQw4w9WgXcQ' };
      const out = JSON.parse(val.validateMessage(JSON.stringify(payload)));
      assert.ok(out.mensaje.includes('youtube.com/embed/'));
    });

    it('renderiza VIDEO archivo con <video>', function () {
      const payload = { nombre: 'U', mensaje: 'https://cdn.example.com/clip.webm' };
      const out = JSON.parse(val.validateMessage(JSON.stringify(payload)));
      assert.ok(out.mensaje.startsWith('<video '));
    });
  });

});
