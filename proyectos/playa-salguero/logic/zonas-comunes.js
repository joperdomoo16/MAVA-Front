import { crearIndicador, marcarPestana } from './pestanas.js?v=20261205p';
import { escaparHtml, rutaSegura } from './texto-seguro.js?v=20261205p';

const CURVA = 'cubic-bezier(0.22, 1, 0.36, 1)';
const CURVA_SALIDA = 'cubic-bezier(0.64, 0, 0.78, 0)';
const movimientoReducido = matchMedia('(prefers-reduced-motion: reduce)');
const lupa = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.5v9M3.5 8h9"/></svg>';

function partirNombre(nombre) {
  const [principal, ...resto] = nombre.split(' · ');
  return { principal, detalle: resto.join(' · ') };
}

export function crearZonasComunes({ niveles, abrirLightbox }) {
  const tabs = document.getElementById('zonas-tabs-niveles');
  const detalle = document.getElementById('zonas-detalle');
  const descripcion = document.getElementById('zonas-descripcion-nivel');
  const amenidades = document.getElementById('zonas-amenidades');
  const galeria = document.getElementById('zonas-galeria-grid');
  if (!tabs || !galeria || !niveles?.length) return { seleccionar() {} };

  const indicador = crearIndicador(tabs);
  const botones = new Map();
  let activo = null;
  let turno = 0;

  niveles.forEach((nivel) => {
    const { principal, detalle: torre } = partirNombre(nivel.nombre);
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'ps-pestana btn-nivel-zona';
    boton.setAttribute('role', 'tab');
    boton.setAttribute('aria-selected', 'false');
    boton.innerHTML = `<strong>${escaparHtml(principal)}</strong>${torre ? `<span>${escaparHtml(torre)}</span>` : ''}`;
    boton.addEventListener('click', () => seleccionar(nivel.id, true));
    tabs.append(boton);
    botones.set(nivel.id, boton);
  });

  function tarjeta(item, nivel) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'zona-card';
    const titulo = escaparHtml(item.titulo);
    boton.innerHTML = `
      <img src="${escaparHtml(rutaSegura(item.imagen))}" alt="${titulo} · MAVA Playa Salguero" loading="lazy" decoding="async">
      <span class="zona-card-pie">
        <span><strong>${titulo}</strong><small>${escaparHtml(item.categoria)}</small></span>
        <span class="zona-card-lupa">${lupa}</span>
      </span>`;
    boton.addEventListener('click', () => abrirLightbox(item.imagen, `${item.titulo} · ${nivel.nombre}`));
    return boton;
  }

  function pintar(nivel) {
    descripcion.textContent = nivel.descripcion;
    amenidades.innerHTML = (nivel.amenidades || []).map((item) => `<li>${escaparHtml(item)}</li>`).join('');
    galeria.dataset.cantidad = String(nivel.items.length);
    galeria.replaceChildren(...nivel.items.map((item) => tarjeta(item, nivel)));
  }

  function salir(elementos) {
    return Promise.all(elementos.map((elemento) => elemento
      .animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 -10px' }], { duration: 200, easing: CURVA_SALIDA, fill: 'forwards' })
      .finished.catch(() => {})));
  }

  function entrar() {
    detalle.animate([{ opacity: 0, translate: '0 12px' }, { opacity: 1, translate: '0 0' }], { duration: 560, easing: CURVA });
    [...galeria.children].forEach((tarjetaEl, indice) => {
      tarjetaEl.animate(
        [{ opacity: 0, translate: '0 28px', scale: '0.985' }, { opacity: 1, translate: '0 0', scale: '1' }],
        { duration: 760, delay: indice * 70, easing: CURVA, fill: 'backwards' }
      );
    });
  }

  async function seleccionar(id, animar = false) {
    const nivel = niveles.find((n) => n.id === id) || niveles[0];
    if (nivel.id === activo) return;
    activo = nivel.id;
    const boton = botones.get(nivel.id);
    marcarPestana([...botones.values()], boton);
    indicador.mover(boton);
    if (animar && window.innerWidth < 1024) boton.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });

    const miTurno = ++turno;
    const conMovimiento = animar && !movimientoReducido.matches;
    if (conMovimiento) await salir([detalle, ...galeria.children]);
    if (miTurno !== turno) return;
    detalle.getAnimations().forEach((animacion) => animacion.cancel());
    pintar(nivel);
    if (conMovimiento) entrar();
  }

  seleccionar(niveles[0].id);
  return { seleccionar };
}
