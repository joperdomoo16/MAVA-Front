import { escuchar } from '../proyectos/logic/bus-vitrina.js?v=20261205g';

const consultaCompacta = matchMedia('(max-width: 899px)');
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

  const zonas = { portada: true, pie: false };
  const pintarFlotante = () => {
    if (!flotante) return;
    const oculto = zonas.portada || zonas.pie;
    flotante.toggleAttribute('data-visible', !oculto);
    flotante.inert = oculto;
  };

  escuchar('portada:visible', ({ visible }) => {
    zonas.portada = visible;
    pintarFlotante();
  });

  if (pie) {
    new IntersectionObserver(([entrada]) => {
      zonas.pie = entrada.isIntersecting;
      pintarFlotante();
    }).observe(pie);
  }

  sincronizarMenu();
  leerDesplazamiento();
}
