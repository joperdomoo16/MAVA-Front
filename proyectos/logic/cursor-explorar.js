import { escuchar } from './bus-vitrina.js?v=20261205u';
import { movimientoReducido } from './coreografia.js?v=20261205u';

export function crearCursorExplorar({ cursor, escenario }) {
  if (!cursor || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const texto = cursor.querySelector('[data-cursor-texto]');
  let bloqueado = false;
  let visible = false;
  let cuadro = 0;
  const objetivo = { x: 0, y: 0 };
  const posicion = { x: 0, y: 0 };

  const animar = () => {
    const factor = movimientoReducido() ? 1 : 0.22;
    posicion.x += (objetivo.x - posicion.x) * factor;
    posicion.y += (objetivo.y - posicion.y) * factor;
    cursor.style.translate = `${posicion.x.toFixed(1)}px ${posicion.y.toFixed(1)}px`;
    const enReposo = Math.abs(objetivo.x - posicion.x) < 0.2 && Math.abs(objetivo.y - posicion.y) < 0.2;
    cuadro = enReposo && !visible ? 0 : requestAnimationFrame(animar);
  };

  const mostrar = (etiqueta) => {
    if (texto.textContent !== etiqueta) texto.textContent = etiqueta;
    if (!visible) {
      posicion.x = objetivo.x;
      posicion.y = objetivo.y;
    }
    visible = true;
    cursor.dataset.visible = '';
    escenario.dataset.cursorActivo = '';
    if (!cuadro) cuadro = requestAnimationFrame(animar);
  };

  const ocultar = () => {
    visible = false;
    delete cursor.dataset.visible;
    delete escenario.dataset.cursorActivo;
  };

  escenario.addEventListener(
    'pointermove',
    (evento) => {
      if (evento.pointerType !== 'mouse') return;
      objetivo.x = evento.clientX;
      objetivo.y = evento.clientY;
      const zona = bloqueado ? null : evento.target.closest('[data-etiqueta-cursor]');
      if (zona) mostrar(zona.dataset.etiquetaCursor);
      else if (visible) ocultar();
    },
    { passive: true }
  );

  escenario.addEventListener('pointerleave', ocultar);

  escuchar('vitrina:bloqueo', ({ activo }) => {
    bloqueado = activo;
    if (activo) ocultar();
  });
}
