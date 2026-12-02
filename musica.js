/* Música de fondo: "For The Love Of A Princess" (James Horner, Braveheart), Danish National Symphony Orchestra en directo (canal oficial DR Koncerthuset).
   El vídeo oficial de James Horner (HSW9UPQbeVQ) no se puede poner: su dueño bloquea la reproducción fuera de YouTube (error 150).
   Mini reproductor (200x113, no menos: por debajo de 200 px de ancho YouTube abre el vídeo en otra pestaña en vez de reproducirlo aquí)
   en la esquina inferior izquierda del mapa, en bucle.
   ✕ lo cierra y pausa; el botón 🎵 lo vuelve a abrir y lo reanuda.
   Se carga desde index.html con: <script src="musica.js"></script> justo antes de </body>. */
(function () {
  var ID = '6Z8kqvNOjGg';

  var css = document.createElement('style');
  css.textContent =
    '.musica{position:relative;font-family:inherit}' +
    '.musica-box{width:200px;height:113px;border-radius:8px;overflow:hidden;background:#000;box-shadow:0 1px 5px rgba(0,0,0,.4)}' +
    '.musica-box iframe{display:block;width:200px;height:113px;border:0}' +
    '.musica-x{position:absolute;top:-9px;right:-9px;width:22px;height:22px;padding:0;border:2px solid #fff;border-radius:50%;' +
      'background:#1b2430;color:#fff;font-size:11px;line-height:18px;text-align:center;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.4)}' +
    '.musica-on{width:36px;height:36px;padding:0;border:2px solid rgba(0,0,0,.2);border-radius:50%;background:#fff;' +
      'font-size:17px;line-height:32px;text-align:center;cursor:pointer;box-shadow:0 1px 5px rgba(0,0,0,.3)}' +
    '.musica.cerrada .musica-box,.musica.cerrada .musica-x{display:none}' +
    '.musica:not(.cerrada) .musica-on{display:none}' +
    '.musica-suelta{position:fixed;left:10px;bottom:10px;z-index:10000}';
  document.head.appendChild(css);

  var root = document.createElement('div');
  root.className = 'musica';
  root.innerHTML =
    '<div class="musica-box"><div id="musica-yt"></div></div>' +
    '<button type="button" class="musica-x" title="Quitar la música" aria-label="Quitar la música">✕</button>' +
    '<button type="button" class="musica-on" title="Poner la música" aria-label="Poner la música">🎵</button>';

  // Dentro del mapa (abajo a la izquierda) si existe; si no, flotando en la esquina de la pantalla.
  if (typeof L !== 'undefined' && typeof map !== 'undefined' && map && map.addControl) {
    var Ctl = L.Control.extend({
      options: { position: 'bottomleft' },
      onAdd: function () {
        L.DomEvent.disableClickPropagation(root);
        L.DomEvent.disableScrollPropagation(root);
        return root;
      }
    });
    map.addControl(new Ctl());
  } else {
    root.classList.add('musica-suelta');
    document.body.appendChild(root);
  }

  var player = null, ready = false, started = false, closed = false, pending = false;

  function play() {
    if (closed) return;
    if (ready) player.playVideo(); else pending = true;
  }

  // Los navegadores no dejan sonar una página hasta que el usuario la toca:
  // arranca con el primer toque, clic o tecla en cualquier sitio.
  function firstGesture(e) {
    if (started || (e.target && root.contains(e.target))) return;
    play();
  }
  // (en pantallas táctiles el permiso llega al levantar el dedo, no al apoyarlo)
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(function (t) {
    document.addEventListener(t, firstGesture, true);
  });

  root.querySelector('.musica-x').addEventListener('click', function () {
    closed = true; pending = false;
    root.classList.add('cerrada');
    if (ready) player.pauseVideo();
  });
  root.querySelector('.musica-on').addEventListener('click', function () {
    closed = false;
    root.classList.remove('cerrada');
    play();
  });

  var prev = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = function () {
    if (typeof prev === 'function') prev();
    player = window.musicaPlayer = new YT.Player('musica-yt', {
      width: 200, height: 113, videoId: ID,
      playerVars: { autoplay: 1, loop: 1, playlist: ID, playsinline: 1, rel: 0 },
      events: {
        onReady: function () { ready = true; if (pending && !closed) player.playVideo(); },
        onStateChange: function (ev) {
          if (ev.data === YT.PlayerState.PLAYING) {
            started = true;
            if (closed) player.pauseVideo();
          }
          if (ev.data === YT.PlayerState.ENDED && !closed) { player.seekTo(0); player.playVideo(); }
        }
      }
    });
  };
  var s = document.createElement('script');
  s.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(s);
})();
