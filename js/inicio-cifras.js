import { movimientoReducido } from '../proyectos/logic/coreografia.js?v=20261205p';

const duracionConteo = 1800;
const suavizar = (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));

function contar(elemento) {
  const meta = Number(elemento.dataset.contador);
  const inicio = performance.now();
  const paso = (ahora) => {
    const t = Math.min(1, (ahora - inicio) / duracionConteo);
    elemento.textContent = String(Math.round(meta * suavizar(t)));
    if (t < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

export function crearCifras({ numeros }) {
  if (!numeros.length || movimientoReducido()) return;
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        observador.unobserve(entrada.target);
        contar(entrada.target);
      });
    },
    { threshold: 0.6 }
  );
  numeros.forEach((numero) => {
    numero.textContent = '0';
    observador.observe(numero);
  });
}
