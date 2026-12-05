import { lanzamientos, proyectos } from './portafolio-datos.js?v=20261205u';
import { emitir, escuchar } from './bus-vitrina.js?v=20261205u';
import { dosFrames, esperar, precargarImagen } from './coreografia.js?v=20261205u';
import { crearTorres } from './torres-proyectos.js?v=20261205u';
import { crearParalaje } from './paralaje-escena.js?v=20261205u';
import { crearTicker } from './ticker-lanzamientos.js?v=20261205u';
import { crearCursorExplorar } from './cursor-explorar.js?v=20261205u';
import { crearIntro } from './intro-cinematica.js?v=20261205u';

const seleccionar = (selector) => document.querySelector(selector);

async function coreografiarEntrada(cuerpo) {
  const recortes = proyectos.map((proyecto) => precargarImagen(proyecto.recorte));
  await Promise.race([Promise.all(recortes), esperar(2400)]);
  await dosFrames();
  cuerpo.dataset.fase = 'entrada';
  await esperar(3900);
  if (cuerpo.dataset.fase === 'entrada') delete cuerpo.dataset.fase;
}

function iniciarVitrina() {
  const cuerpo = document.body;
  const escenario = seleccionar('[data-escenario]');
  if (!escenario) return;

  const torres = crearTorres({
    escenario,
    carrusel: seleccionar('[data-carrusel]'),
    pista: seleccionar('[data-pista]'),
    flechas: [...document.querySelectorAll('.carrusel-flecha')],
    anuncio: seleccionar('[data-anuncio]'),
    proyectos
  });
  crearTicker({ raiz: seleccionar('[data-lanzamientos]'), lanzamientos });
  crearCursorExplorar({ cursor: seleccionar('[data-cursor-flotante]'), escenario });
  crearParalaje({
    escenario,
    luz: seleccionar('[data-luz]'),
    capas: [
      { elemento: seleccionar('[data-paralaje="fondo"]'), x: -14, y: -8 },
      { elemento: seleccionar('[data-paralaje="torres"]'), x: -9, y: -4 }
    ].filter((capa) => capa.elemento)
  });
  const intro = crearIntro({ escena: torres, escenario });

  escuchar('intro:inicio', () => {
    escenario.dataset.modo = 'intro';
  });
  escuchar('intro:cierre', () => {
    delete escenario.dataset.modo;
  });

  addEventListener('pageshow', async (evento) => {
    if (!evento.persisted) return;
    cuerpo.dataset.fase = 'salto';
    intro.reiniciar();
    delete escenario.dataset.modo;
    emitir('vitrina:bloqueo', { activo: false });
    await torres.reiniciar();
    await dosFrames();
    delete cuerpo.dataset.fase;
  });

  torres.irAHash();
  coreografiarEntrada(cuerpo).then(() => {
    const conIntro = proyectos.find((proyecto) => proyecto.intro);
    const calentar = () => intro.calentar(conIntro, 'metadata');
    if (!conIntro) return;
    if ('requestIdleCallback' in window) requestIdleCallback(calentar, { timeout: 2000 });
    else calentar();
  });
}

iniciarVitrina();
