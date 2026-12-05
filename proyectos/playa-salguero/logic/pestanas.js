export function crearIndicador(contenedor) {
  const indicador = contenedor?.querySelector('.ps-indicador');
  let activo = null;

  function colocar() {
    if (!indicador || !activo) return;
    indicador.style.setProperty('--x', `${activo.offsetLeft}px`);
    indicador.style.setProperty('--y', `${activo.offsetTop}px`);
    indicador.style.setProperty('--w', String(activo.offsetWidth));
    indicador.style.setProperty('--h', String(activo.offsetHeight));
  }

  if (indicador && 'ResizeObserver' in window) new ResizeObserver(colocar).observe(contenedor);

  return {
    mover(boton) {
      activo = boton;
      colocar();
      if (indicador && !('listo' in indicador.dataset)) {
        requestAnimationFrame(() => requestAnimationFrame(() => {
          indicador.dataset.listo = '';
        }));
      }
    }
  };
}

export function marcarPestana(botones, elegido) {
  botones.forEach((boton) => {
    const activo = boton === elegido;
    boton.classList.toggle('activo', activo);
    boton.setAttribute('aria-selected', String(activo));
  });
}
