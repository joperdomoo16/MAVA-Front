import { emitir } from '../proyectos/logic/bus-vitrina.js?v=20261205g';
import { dosFrames, esperar, precargarImagen } from '../proyectos/logic/coreografia.js?v=20261205g';

const umbralVisible = 0.16;

export function crearPortada({ cuerpo, portada }) {
  const fuentes = [...portada.querySelectorAll('img')].map((imagen) => imagen.currentSrc || imagen.src);
  let alto = Math.max(1, portada.offsetHeight);
  let visible = true;
  let cuadro = 0;

  const pintarAvance = () => {
    cuadro = 0;
    const avance = Math.min(1, Math.max(0, scrollY / alto));
    portada.style.setProperty('--avance', avance.toFixed(4));
  };

  addEventListener(
    'scroll',
    () => {
      if (visible && !cuadro) cuadro = requestAnimationFrame(pintarAvance);
    },
    { passive: true }
  );

  addEventListener(
    'resize',
    () => {
      alto = Math.max(1, portada.offsetHeight);
    },
    { passive: true }
  );

  new IntersectionObserver(
    ([entrada]) => {
      const ahora = entrada.isIntersecting && entrada.intersectionRatio > umbralVisible;
      if (ahora === visible) return;
      visible = ahora;
      if (visible) pintarAvance();
      emitir('portada:visible', { visible });
    },
    { threshold: [0, umbralVisible, 0.5] }
  ).observe(portada);

  addEventListener('pageshow', (evento) => {
    if (evento.persisted) delete cuerpo.dataset.fase;
  });

  (async () => {
    await Promise.race([Promise.all(fuentes.map(precargarImagen)), esperar(2400)]);
    await dosFrames();
    cuerpo.dataset.fase = 'entrada';
    await esperar(4600);
    if (cuerpo.dataset.fase === 'entrada') delete cuerpo.dataset.fase;
  })();
}
