import { emitir, escuchar } from './bus-vitrina.js?v=20261205g';
import {
  anticipar,
  cancelarRelevo,
  esperar,
  movimientoReducido,
  precargarImagen,
  relevar
} from './coreografia.js?v=20261205g';

const claveLlegada = 'mava:llegada-fachada';
const rangoPrecarga = { none: 0, metadata: 1, auto: 2 };

const plantilla = `
  <div class="intro-lienzo" data-lienzo></div>
  <div class="intro-velo" aria-hidden="true"></div>
  <div class="intro-rotulo" data-rotulo>
    <p class="intro-eyebrow" data-pieza style="--i: 0" data-texto="eyebrow"></p>
    <h2 class="intro-titulo" id="intro-titulo" data-pieza style="--i: 1" data-texto="titulo"></h2>
  </div>
  <div class="intro-pie">
    <div class="intro-progreso" data-progreso aria-hidden="true"></div>
    <button type="button" class="intro-saltar" data-accion="saltar">Saltar intro <kbd>Esc</kbd></button>
  </div>
  <button type="button" class="intro-volver" data-accion="volver"><span aria-hidden="true">←</span> Proyectos</button>
`;

export function crearIntro({ escena, escenario }) {
  const ligero = matchMedia('(max-width: 820px)').matches || navigator.connection?.saveData === true;
  const tactil = matchMedia('(pointer: coarse)').matches;
  let raiz = null;
  let refs = null;
  let clips = [];
  let avances = [];
  let proyectoMontado = null;
  let proyectoActivo = null;
  let control = null;
  let fase = 'inactiva';
  let clipVisible = -1;
  let origenFoco = null;

  function construir() {
    raiz = document.createElement('div');
    raiz.className = 'intro';
    raiz.hidden = true;
    raiz.dataset.estado = 'oculto';
    raiz.setAttribute('role', 'dialog');
    raiz.setAttribute('aria-modal', 'true');
    raiz.setAttribute('aria-labelledby', 'intro-titulo');
    raiz.innerHTML = plantilla;
    const consultar = (selector) => raiz.querySelector(selector);
    refs = {
      lienzo: consultar('[data-lienzo]'),
      rotulo: consultar('[data-rotulo]'),
      progreso: consultar('[data-progreso]'),
      saltar: consultar('[data-accion="saltar"]'),
      texto: (nombre) => consultar(`[data-texto="${nombre}"]`)
    };
    refs.rotulo.dataset.relevo = 'sale';
    refs.saltar.addEventListener('click', saltar);
    consultar('[data-accion="volver"]').addEventListener('click', volver);
    document.body.append(raiz);
  }

  function crearClip(datos) {
    const video = document.createElement('video');
    video.className = 'intro-clip';
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.disablePictureInPicture = true;
    video.disableRemotePlayback = true;
    video.setAttribute('playsinline', '');
    video.setAttribute('muted', '');
    video.preload = 'none';
    video.poster = datos.poster;
    video.src = ligero ? datos.ligero : datos.video;
    return video;
  }

  function montar(proyecto) {
    if (!raiz) construir();
    if (proyectoMontado === proyecto) return;
    proyectoMontado = proyecto;
    clips = proyecto.intro.clips.map(crearClip);
    refs.lienzo.replaceChildren(...clips);
    avances = clips.map(() => {
      const segmento = document.createElement('span');
      const avance = document.createElement('span');
      segmento.className = 'intro-segmento';
      avance.className = 'intro-avance';
      segmento.append(avance);
      return avance;
    });
    refs.progreso.replaceChildren(...avances.map((avance) => avance.parentElement));
  }

  function elevarPrecarga(video, nivel) {
    if (rangoPrecarga[video.preload] >= rangoPrecarga[nivel]) return;
    video.preload = nivel;
    if (video.readyState === 0 && video.paused && video.networkState !== video.NETWORK_LOADING) video.load();
  }

  function calentar(proyecto, nivel = 'metadata') {
    if (!proyecto?.intro || fase !== 'inactiva' || movimientoReducido()) return;
    montar(proyecto);
    clips.forEach((video, indice) => elevarPrecarga(video, indice === 0 ? nivel : 'metadata'));
    precargarImagen(proyecto.intro.fachada);
  }

  function arrancar(video) {
    delete video.dataset.fallo;
    video.play().catch(() => {
      if (!video.paused) return;
      video.dataset.fallo = '';
    });
  }

  function cebar(video, indice) {
    video
      .play()
      .then(() => {
        if (clipVisible >= indice) return;
        video.pause();
        video.currentTime = 0;
      })
      .catch(() => {});
  }

  function mostrarClip(indice, datos) {
    clipVisible = indice;
    const video = clips[indice];
    if (indice > 0 && video.paused) arrancar(video);
    clips.forEach((clip, posicion) => clip.toggleAttribute('data-visible', posicion === indice));
    relevar(
      refs.rotulo,
      () => {
        refs.texto('eyebrow').textContent = datos.eyebrow;
        refs.texto('titulo').textContent = datos.titulo;
      },
      { antesDeEntrar: esperar(indice === 0 ? 650 : 380) }
    );
  }

  function reproducirClip(indice, senal) {
    const video = clips[indice];
    const avance = avances[indice];
    const margen = indice === clips.length - 1 ? 0.3 : 0.9;

    return new Promise((resolver, rechazar) => {
      let cuadro = 0;
      let rotuloRetirado = false;
      let ultimoTiempo = -1;
      let ultimoCambio = performance.now();
      let ultimoPaso = ultimoCambio;

      const terminar = (abortado) => {
        cancelAnimationFrame(cuadro);
        senal.removeEventListener('abort', abortar);
        if (abortado) {
          rechazar(senal.reason);
          return;
        }
        avance.style.scale = '1 1';
        resolver();
      };
      const abortar = () => terminar(true);

      const paso = (ahora) => {
        if (ahora - ultimoPaso > 1000) ultimoCambio = ahora;
        ultimoPaso = ahora;
        if (video.currentTime !== ultimoTiempo) {
          ultimoTiempo = video.currentTime;
          ultimoCambio = ahora;
        }
        const duracion = video.duration;
        if (Number.isFinite(duracion) && duracion > 0) {
          const restante = duracion - video.currentTime;
          avance.style.scale = `${Math.min(video.currentTime / duracion, 1).toFixed(4)} 1`;
          if (!rotuloRetirado && restante < margen + 0.9) {
            rotuloRetirado = true;
            refs.rotulo.dataset.relevo = 'sale';
          }
          if (restante <= margen || video.ended) {
            terminar(false);
            return;
          }
        }
        if ('fallo' in video.dataset || ahora - ultimoCambio > 5000) {
          terminar(false);
          return;
        }
        cuadro = requestAnimationFrame(paso);
      };

      senal.addEventListener('abort', abortar, { once: true });
      cuadro = requestAnimationFrame(paso);
    });
  }

  async function navegar(proyecto, senal) {
    fase = 'navegando';
    clips.forEach((video) => video.pause());
    refs.rotulo.dataset.relevo = 'sale';
    try {
      sessionStorage.setItem(claveLlegada, proyecto.id);
    } catch {}
    await Promise.race([precargarImagen(proyecto.intro.fachada), esperar(900)]);
    if (senal.aborted) throw senal.reason;
    if (!('CSSViewTransitionRule' in window) && !movimientoReducido()) {
      raiz.dataset.estado = 'fundido';
      await esperar(360, senal);
    }
    location.assign(proyecto.accion.enlace);
  }

  async function secuencia(proyecto, senal, reducido) {
    escena.enfocar(true);
    await esperar(reducido ? 0 : 420, senal);
    raiz.dataset.estado = 'clips';
    if (!reducido) {
      for (let indice = 0; indice < clips.length; indice += 1) {
        mostrarClip(indice, proyecto.intro.clips[indice]);
        await reproducirClip(indice, senal);
      }
    }
    await navegar(proyecto, senal);
  }

  function iniciar(proyecto, origen) {
    montar(proyecto);
    proyectoActivo = proyecto;
    fase = 'reproduciendo';
    origenFoco = origen ?? document.activeElement;
    control = new AbortController();
    const reducido = movimientoReducido();

    if (!reducido) {
      clips.forEach((video, indice) => {
        video.preload = 'auto';
        if (indice === 0) arrancar(video);
        else if (tactil) cebar(video, indice);
      });
    }

    anticipar(proyecto.intro.anticipar);
    emitir('vitrina:bloqueo', { activo: true });
    emitir('intro:inicio', { proyecto });
    escenario.inert = true;
    raiz.hidden = false;
    document.documentElement.dataset.intro = '';
    refs.saltar.focus({ preventScroll: true });
    secuencia(proyecto, control.signal, reducido).catch(() => {});
  }

  function saltar() {
    if (fase !== 'reproduciendo') return;
    control.abort();
    control = new AbortController();
    if (raiz.dataset.estado === 'oculto') raiz.dataset.estado = 'clips';
    navegar(proyectoActivo, control.signal).catch(() => {});
  }

  function reiniciar() {
    control?.abort();
    control = null;
    fase = 'inactiva';
    clipVisible = -1;
    escenario.inert = false;
    delete document.documentElement.dataset.intro;
    if (!raiz) return;
    raiz.hidden = true;
    raiz.dataset.estado = 'oculto';
    cancelarRelevo(refs.rotulo);
    clips.forEach((video) => {
      video.pause();
      video.removeAttribute('data-visible');
      delete video.dataset.fallo;
      if (video.readyState > 0) video.currentTime = 0;
    });
    avances.forEach((avance) => {
      avance.style.scale = '0 1';
    });
  }

  async function volver() {
    if (fase === 'inactiva' || fase === 'cerrando') return;
    control?.abort();
    fase = 'cerrando';
    clips.forEach((video) => video.pause());
    try {
      sessionStorage.removeItem(claveLlegada);
    } catch {}
    raiz.dataset.estado = 'cerrando';
    escenario.inert = false;
    escena.enfocar(false);
    emitir('intro:cierre');
    await esperar(movimientoReducido() ? 0 : 720);
    reiniciar();
    emitir('vitrina:bloqueo', { activo: false });
    origenFoco?.focus?.({ preventScroll: true });
  }

  escuchar('proyecto:activar', ({ proyecto, origen }) => {
    if (proyecto.intro && fase === 'inactiva') iniciar(proyecto, origen);
  });

  escuchar('proyecto:intencion', ({ proyecto }) => calentar(proyecto, 'auto'));

  document.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape' || fase !== 'reproduciendo') return;
    evento.preventDefault();
    saltar();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden || fase !== 'reproduciendo' || clipVisible < 0) return;
    const video = clips[clipVisible];
    if (video.paused && !video.ended) arrancar(video);
  });

  return { calentar, reiniciar };
}
