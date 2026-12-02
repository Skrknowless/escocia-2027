/* Música de fondo: "Scottish Warrior" (sounovamusic, Pixabay; licencia libre, sin atribución obligatoria).
   El MP3 está en el repositorio: audio/scottish-warrior.mp3. Suena en bucle con un <audio> normal (sin YouTube).
   Control pequeño en la esquina inferior izquierda del mapa: ✕ la para y lo quita; el botón 🎵 la vuelve a poner.
   Los navegadores no dejan sonar una página hasta que se toca: arranca con el primer toque, clic o tecla.
   Se carga desde index.html con: <script src="musica.js"></script> justo antes de </body>. */
(function () {
  var SRC = 'audio/scottish-warrior.mp3?v=758cec39';   // ?v= cambia con cada MP3 nuevo para que móviles y PC no usen una copia vieja guardada

  var audio = new Audio(SRC);
  audio.loop = true;
  audio.preload = 'auto';   // se descarga ya, para que suene en cuanto el navegador dé permiso
  audio.volume = 0.6;

  var css = document.createElement('style');
  css.textContent =
    '.musica{font-family:inherit}' +
    '.musica button{cursor:pointer;font-family:inherit;box-shadow:0 1px 5px rgba(0,0,0,.3)}' +
    '.musica-pill{display:flex;align-items:center;gap:6px;height:34px;padding:0 4px 0 11px;border-radius:999px;' +
      'background:#fff;border:2px solid rgba(0,0,0,.2);box-shadow:0 1px 5px rgba(0,0,0,.3);font-size:15px;color:#1b2430}' +
    '.musica-eq{display:inline-flex;align-items:flex-end;gap:2px;height:13px}' +
    '.musica-eq i{display:block;width:3px;height:4px;background:#1f4e3d;border-radius:1px}' +
    '.musica.sonando .musica-eq i{animation:musica-eq .9s ease-in-out infinite}' +
    '.musica.sonando .musica-eq i:nth-child(2){animation-delay:.3s}' +
    '.musica.sonando .musica-eq i:nth-child(3){animation-delay:.6s}' +
    '@keyframes musica-eq{0%,100%{height:4px}50%{height:13px}}' +
    '.musica-x{width:24px;height:24px;padding:0;border:0;border-radius:50%;background:#1b2430;color:#fff;font-size:11px;line-height:24px;box-shadow:none!important}' +
    '.musica-on{width:36px;height:36px;padding:0;border:2px solid rgba(0,0,0,.2);border-radius:50%;background:#fff;font-size:17px;line-height:32px;text-align:center}' +
    '.musica.cerrada .musica-pill{display:none}' +
    '.musica:not(.cerrada) .musica-on{display:none}' +
    '.musica-suelta{position:fixed;left:10px;bottom:10px;z-index:10000}';
  document.head.appendChild(css);

  var root = document.createElement('div');
  root.className = 'musica';
  root.innerHTML =
    '<div class="musica-pill" title="Música de fondo"><span aria-hidden="true">🎵</span>' +
      '<span class="musica-eq" aria-hidden="true"><i></i><i></i><i></i></span>' +
      '<button type="button" class="musica-x" title="Quitar la música" aria-label="Quitar la música">✕</button></div>' +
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

  var closed = false, started = false;

  function play() {
    if (closed) return;
    var p = audio.play();
    if (p && p.catch) p.catch(function () { /* sin permiso todavía: se reintenta en el siguiente toque */ });
  }

  audio.addEventListener('playing', function () { started = true; root.classList.add('sonando'); });
  audio.addEventListener('pause', function () { root.classList.remove('sonando'); });

  // Se intenta en todos los gestos: con ratón el permiso llega al pulsar; en pantallas táctiles,
  // al levantar el dedo (tras un toque, una pulsación larga o un arrastre del mapa). El scroll de
  // la página no da permiso en ningún navegador. Si un intento no vale, falla en silencio y se
  // reintenta en el siguiente gesto.
  function firstGesture(e) {
    if (started || (e.target && root.contains(e.target))) return;
    play();
  }
  ['pointerdown', 'mousedown', 'touchstart', 'pointerup', 'mouseup', 'touchend', 'click', 'keydown'].forEach(function (t) {
    document.addEventListener(t, firstGesture, { capture: true, passive: true });
  });

  root.querySelector('.musica-x').addEventListener('click', function () {
    closed = true;
    audio.pause();
    root.classList.add('cerrada');
  });
  root.querySelector('.musica-on').addEventListener('click', function () {
    closed = false;
    root.classList.remove('cerrada');
    play();
  });
})();
