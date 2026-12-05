(function () {
  var FIESTA = new Date("2026-12-08T15:30:00-04:00");
  var VIDEO_ID = "OXXoI2MF-Gs";

  var dias = document.getElementById("dias");
  var horas = document.getElementById("horas");
  var minutos = document.getElementById("minutos");
  var segundos = document.getElementById("segundos");
  var cifras = document.getElementById("cuenta-cifras");
  var titulo = document.getElementById("cuenta-titulo");
  var listo = document.getElementById("cuenta-listo");

  function dos(n) {
    return String(n).padStart(2, "0");
  }

  function actualizarCuenta() {
    var resta = FIESTA.getTime() - Date.now();
    if (resta <= 0) {
      cifras.hidden = true;
      titulo.hidden = true;
      listo.hidden = false;
      return;
    }
    var total = Math.floor(resta / 1000);
    dias.textContent = dos(Math.floor(total / 86400));
    horas.textContent = dos(Math.floor((total % 86400) / 3600));
    minutos.textContent = dos(Math.floor((total % 3600) / 60));
    segundos.textContent = dos(total % 60);
  }

  actualizarCuenta();
  setInterval(actualizarCuenta, 1000);

  document.getElementById("bajar").addEventListener("click", function () {
    document.getElementById("bienvenida").scrollIntoView({ behavior: "smooth" });
  });

  var reproductor = null;
  var listoPlayer = false;
  var reloj = 0;
  var boton = document.getElementById("play");
  var estado = document.getElementById("player-estado");
  var ayuda = document.getElementById("player-ayuda");
  var barra = document.getElementById("barra");
  var lleno = document.getElementById("barra-lleno");
  var actual = document.getElementById("tiempo-actual");
  var total = document.getElementById("tiempo-total");

  function formato(segundosAudio) {
    var s = Math.max(0, Math.floor(segundosAudio || 0));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }

  function pintarProgreso() {
    if (!reproductor || !reproductor.getDuration) return;
    var duracion = reproductor.getDuration() || 0;
    var va = reproductor.getCurrentTime() || 0;
    var pct = duracion ? Math.min(100, (va / duracion) * 100) : 0;
    lleno.style.width = pct + "%";
    barra.setAttribute("aria-valuenow", String(Math.round(pct)));
    actual.textContent = formato(va);
    total.textContent = formato(duracion);
  }

  function seguir() {
    window.cancelAnimationFrame(reloj);
    var paso = function () {
      pintarProgreso();
      reloj = window.requestAnimationFrame(paso);
    };
    reloj = window.requestAnimationFrame(paso);
  }

  function pararSeguimiento() {
    window.cancelAnimationFrame(reloj);
    pintarProgreso();
  }

  function mostrarEnlace() {
    boton.hidden = true;
    ayuda.hidden = false;
    estado.textContent = "Escuchar el audio";
  }

  window.onYouTubeIframeAPIReady = function () {
    reproductor = new YT.Player("yt", {
      videoId: VIDEO_ID,
      width: "240",
      height: "80",
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        modestbranding: 1,
        rel: 0,
        playsinline: 1
      },
      events: {
        onReady: function () {
          listoPlayer = true;
          boton.disabled = false;
          estado.textContent = "Iniciar misión";
          pintarProgreso();
        },
        onStateChange: function (evento) {
          var suena = evento.data === YT.PlayerState.PLAYING;
          boton.classList.toggle("is-playing", suena);
          boton.setAttribute("aria-label", suena ? "Pausar el audio" : "Iniciar la misión");
          estado.textContent = suena ? "Misión en curso" : "Iniciar misión";
          if (suena) seguir();
          else pararSeguimiento();
        },
        onError: mostrarEnlace
      }
    });
  };

  boton.addEventListener("click", function () {
    if (!listoPlayer || !reproductor) return;
    var estadoActual = reproductor.getPlayerState();
    if (estadoActual === YT.PlayerState.PLAYING) reproductor.pauseVideo();
    else reproductor.playVideo();
  });

  function buscar(clientX) {
    if (!listoPlayer || !reproductor) return;
    var rect = barra.getBoundingClientRect();
    var ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    reproductor.seekTo(ratio * (reproductor.getDuration() || 0), true);
    pintarProgreso();
  }

  barra.addEventListener("click", function (evento) {
    buscar(evento.clientX);
  });

  barra.addEventListener("keydown", function (evento) {
    if (!listoPlayer || !reproductor) return;
    var delta = 0;
    if (evento.key === "ArrowRight") delta = 5;
    if (evento.key === "ArrowLeft") delta = -5;
    if (!delta) return;
    evento.preventDefault();
    reproductor.seekTo(Math.max(0, (reproductor.getCurrentTime() || 0) + delta), true);
    pintarProgreso();
  });

  window.setTimeout(function () {
    if (!listoPlayer) mostrarEnlace();
  }, 12000);
})();
