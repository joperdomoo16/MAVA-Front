const consultaCompacta = matchMedia('(max-width: 1080px)');
const umbralSolida = 24;
const umbralGesto = 6;

export function iniciarCabeceraInmersiva({ cabecera, boton, menu, flotante, pie, portada }) {
  if (!cabecera) return;
  const textoBoton = boton?.querySelector('[data-menu-texto]');
  let ultimoY = scrollY;
  let cuadro = 0;

  const estaAbierto = () => cabecera.hasAttribute('data-menu-abierto');

  const abrir = (abierto) => {
    cabecera.toggleAttribute('data-menu-abierto', abierto);
    boton?.setAttribute('aria-expanded', String(abierto));
    boton?.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
    if (textoBoton) textoBoton.textContent = abierto ? 'Cerrar' : 'Menú';
    if (abierto) cabecera.removeAttribute('data-oculta');
    if (menu) menu.inert = !abierto;
  };

  const leerDesplazamiento = () => {
    cuadro = 0;
    const y = scrollY;
    cabecera.toggleAttribute('data-solida', y > umbralSolida);
    const delta = y - ultimoY;
    if (Math.abs(delta) < umbralGesto) return;
    const ocultar = delta > 0 && y > innerHeight * 0.8 && !estaAbierto() && !cabecera.contains(document.activeElement);
    cabecera.toggleAttribute('data-oculta', ocultar);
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
    if (evento.target.closest('a')) abrir(false);
  });

  cabecera.addEventListener('focusin', () => cabecera.removeAttribute('data-oculta'));

  document.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape' || !estaAbierto()) return;
    abrir(false);
    boton?.focus();
  });

  document.addEventListener('pointerdown', (evento) => {
    if (estaAbierto() && !cabecera.contains(evento.target)) abrir(false);
  });

  consultaCompacta.addEventListener('change', () => abrir(false));

  if (pie) {
    new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) pie.setAttribute('data-visible', '');
        if (!flotante) return;
        flotante.toggleAttribute('data-oculto', entrada.isIntersecting);
        flotante.inert = entrada.isIntersecting;
      },
      { rootMargin: '0px 0px -22% 0px' }
    ).observe(pie);
  }

  if (portada && flotante) {
    new IntersectionObserver(
      ([entrada]) => flotante.toggleAttribute('data-compacto', entrada.intersectionRatio > 0.42),
      { threshold: [0, 0.42, 1] }
    ).observe(portada);
  }

  abrir(false);
  leerDesplazamiento();
}
