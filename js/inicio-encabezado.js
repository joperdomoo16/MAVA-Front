import { escuchar } from '../proyectos/logic/bus-vitrina.js?v=20261205n';

const consultaCompacta = matchMedia('(max-width: 899px)');
const consultaQuieta = matchMedia('(prefers-reduced-motion: reduce)');
const umbralSolida = 24;
const umbralGesto = 6;

export function crearEncabezado({ barra, flotante, pie }) {
  if (!barra) return;
  const pildora = barra.querySelector('.barra-pildora');
  const menu = barra.querySelector('[data-menu]');
  const boton = barra.querySelector('[data-menu-boton]');
  const textoBoton = boton?.querySelector('[data-menu-texto]');
  let ultimoY = scrollY;
  let cuadro = 0;

  const estaAbierto = () => pildora.hasAttribute('data-abierta');

  const sincronizarMenu = () => {
    if (menu) menu.inert = consultaCompacta.matches && !estaAbierto();
  };

  const abrir = (abierto) => {
    pildora.toggleAttribute('data-abierta', abierto);
    boton?.setAttribute('aria-expanded', String(abierto));
    if (textoBoton) textoBoton.textContent = abierto ? 'Cerrar' : 'Menú';
    if (abierto) barra.removeAttribute('data-oculta');
    sincronizarMenu();
  };

  const leerDesplazamiento = () => {
    cuadro = 0;
    const y = scrollY;
    barra.toggleAttribute('data-solida', y > umbralSolida);
    const delta = y - ultimoY;
    if (Math.abs(delta) < umbralGesto) return;
    const ocultar = delta > 0 && y > innerHeight * 0.7 && !estaAbierto() && !barra.contains(document.activeElement);
    barra.toggleAttribute('data-oculta', ocultar);
    ultimoY = y;
  };

  addEventListener(
    'scroll',
    () => {
      if (!cuadro) cuadro = requestAnimationFrame(leerDesplazamiento);
    },
    { passive: true }
  );

  boton?.addEventListener('click', () => abrir(!estaAbierto()));

  menu?.addEventListener('click', (evento) => {
    if (evento.target.closest('a') && estaAbierto()) abrir(false);
  });

  barra.addEventListener('focusin', () => barra.removeAttribute('data-oculta'));

  document.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape' || !estaAbierto()) return;
    abrir(false);
    boton?.focus();
  });

  document.addEventListener('pointerdown', (evento) => {
    if (estaAbierto() && !pildora.contains(evento.target)) abrir(false);
  });

  consultaCompacta.addEventListener('change', () => abrir(false));

  if (flotante) {
    escuchar('portada:visible', ({ visible }) => flotante.toggleAttribute('data-compacto', visible));
  }

  if (flotante && pie) {
    new IntersectionObserver(([entrada]) => {
      flotante.toggleAttribute('data-oculto', entrada.isIntersecting);
      flotante.inert = entrada.isIntersecting;
    }).observe(pie);
  }

  sincronizarMenu();
  leerDesplazamiento();
}

const centrarDestino = (destino, suave) => {
  const caja = destino.getBoundingClientRect();
  const top = Math.max(0, caja.top + scrollY - (innerHeight - caja.height) / 2);
  scrollTo({ top, behavior: suave && !consultaQuieta.matches ? 'smooth' : 'instant' });
};

const destinoCentrado = (hash) => {
  if (!hash || hash.length < 2) return null;
  let id;
  try {
    id = decodeURIComponent(hash.slice(1));
  } catch {
    return null;
  }
  const destino = document.getElementById(id);
  return destino?.hasAttribute('data-centrar') ? destino : null;
};

export function crearAnclasCentradas() {
  document.addEventListener('click', (evento) => {
    if (evento.defaultPrevented || evento.button !== 0 || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
    const enlace = evento.target.closest('a[href^="#"]');
    const destino = enlace && destinoCentrado(enlace.hash);
    if (!destino) return;
    evento.preventDefault();
    if (location.hash !== enlace.hash) history.pushState(null, '', enlace.hash);
    centrarDestino(destino, true);
  });

  const alCargar = () => {
    const destino = destinoCentrado(location.hash);
    if (destino) requestAnimationFrame(() => centrarDestino(destino, false));
  };

  if (document.readyState === 'complete') alCargar();
  else addEventListener('load', alCargar, { once: true });
  addEventListener('popstate', () => {
    const destino = destinoCentrado(location.hash);
    if (destino) centrarDestino(destino, true);
  });
}
