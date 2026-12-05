import { escuchar } from './bus-vitrina.js?v=20261205n';
import { movimientoReducido } from './coreografia.js?v=20261205n';

export function crearParalaje({ escenario, capas, luz }) {
  const punteroFino = matchMedia('(hover: hover) and (pointer: fine)');
  if (!punteroFino.matches || movimientoReducido()) return;

  const objetivo = { x: 0, y: 0 };
  const actual = { x: 0, y: 0 };
  const puntero = { x: innerWidth / 2, y: innerHeight * 0.72 };
  const foco = { ...puntero };
  let cuadro = 0;
  let pausado = false;

  const pintar = () => {
    actual.x += (objetivo.x - actual.x) * 0.07;
    actual.y += (objetivo.y - actual.y) * 0.07;
    foco.x += (puntero.x - foco.x) * 0.1;
    foco.y += (puntero.y - foco.y) * 0.1;
    capas.forEach(({ elemento, x, y }) => {
      elemento.style.translate = `${(actual.x * x).toFixed(2)}px ${(actual.y * y).toFixed(2)}px`;
    });
    if (luz) luz.style.translate = `${foco.x.toFixed(1)}px ${foco.y.toFixed(1)}px`;
    const quieto =
      Math.abs(objetivo.x - actual.x) < 0.0015 &&
      Math.abs(objetivo.y - actual.y) < 0.0015 &&
      Math.abs(puntero.x - foco.x) < 0.3 &&
      Math.abs(puntero.y - foco.y) < 0.3;
    cuadro = quieto ? 0 : requestAnimationFrame(pintar);
  };

  const avivar = () => {
    if (!cuadro) cuadro = requestAnimationFrame(pintar);
  };

  const centrar = () => {
    objetivo.x = 0;
    objetivo.y = 0;
    delete escenario.dataset.luzActiva;
    avivar();
  };

  escenario.addEventListener(
    'pointermove',
    (evento) => {
      if (evento.pointerType !== 'mouse' || pausado) return;
      const caja = escenario.getBoundingClientRect();
      objetivo.x = (evento.clientX / innerWidth) * 2 - 1;
      objetivo.y = (evento.clientY / innerHeight) * 2 - 1;
      puntero.x = evento.clientX - caja.left;
      puntero.y = evento.clientY - caja.top;
      if (!('luzActiva' in escenario.dataset)) {
        foco.x = puntero.x;
        foco.y = puntero.y;
        escenario.dataset.luzActiva = '';
      }
      avivar();
    },
    { passive: true }
  );

  escenario.addEventListener('pointerleave', centrar);

  escuchar('vitrina:bloqueo', ({ activo }) => {
    pausado = activo;
    centrar();
  });
}
