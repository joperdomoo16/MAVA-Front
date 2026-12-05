import { dosFrames, movimientoReducido } from './coreografia.js?v=20261205g';

export function crearTicker({ raiz, lanzamientos, intervalo = 5200 }) {
  const ventana = raiz.querySelector('[data-ventana]');
  if (!ventana || !lanzamientos.length) return;

  let indice = 0;
  let reloj = 0;
  const pausas = new Set();

  const crearNombre = (texto) => {
    const nombre = document.createElement('span');
    nombre.className = 'lanz-nombre';
    nombre.textContent = texto;
    return nombre;
  };

  let actual = crearNombre(lanzamientos[indice]);
  ventana.replaceChildren(actual);

  function programar() {
    clearTimeout(reloj);
    if (pausas.size || movimientoReducido() || lanzamientos.length < 2) return;
    reloj = setTimeout(() => pasar(1), intervalo);
  }

  async function pasar(direccion) {
    indice = (indice + direccion + lanzamientos.length) % lanzamientos.length;
    const entrante = crearNombre(lanzamientos[indice]);
    const saliente = actual;
    entrante.dataset.posicion = direccion > 0 ? 'abajo' : 'arriba';
    ventana.append(entrante);
    actual = entrante;
    programar();

    await dosFrames();
    saliente.dataset.posicion = direccion > 0 ? 'arriba' : 'abajo';
    delete entrante.dataset.posicion;
    setTimeout(() => saliente.remove(), 900);
  }

  raiz.querySelectorAll('[data-paso]').forEach((boton) => {
    boton.addEventListener('click', () => pasar(Number(boton.dataset.paso)));
  });

  const pausar = (motivo) => {
    pausas.add(motivo);
    clearTimeout(reloj);
  };

  const reanudar = (motivo) => {
    pausas.delete(motivo);
    programar();
  };

  raiz.addEventListener('pointerenter', () => pausar('puntero'));
  raiz.addEventListener('pointerleave', () => reanudar('puntero'));
  raiz.addEventListener('focusin', () => pausar('foco'));
  raiz.addEventListener('focusout', () => reanudar('foco'));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pausar('oculto');
    else reanudar('oculto');
  });

  programar();
}
