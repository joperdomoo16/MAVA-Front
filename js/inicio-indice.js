export function crearIndice({ seccion }) {
  if (!seccion) return;
  const vista = seccion.querySelector('[data-vista]');
  const enlaces = [...seccion.querySelectorAll('[data-fila-proyecto]')];
  if (!vista || !enlaces.length) return;

  const activar = (enlace) => {
    const proyecto = enlace.dataset.filaProyecto;
    if (vista.dataset.proyecto === proyecto) return;
    vista.dataset.proyecto = proyecto;
    enlaces.forEach((otro) => otro.toggleAttribute('data-activa', otro === enlace));
  };

  enlaces.forEach((enlace) => {
    enlace.addEventListener('pointerenter', () => activar(enlace));
    enlace.addEventListener('focus', () => activar(enlace));
  });
}
