export function iniciarRevelado() {
  const elementos = [...document.querySelectorAll('[data-revelar]')];
  if (!elementos.length) return;

  const mostrar = (elemento) => elemento.setAttribute('data-visible', '');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    elementos.forEach(mostrar);
    return;
  }

  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        mostrar(entrada.target);
        observador.unobserve(entrada.target);
      });
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.06 }
  );

  elementos.forEach((elemento) => {
    const caja = elemento.getBoundingClientRect();
    if (caja.top < innerHeight * 0.9 && caja.bottom > 0) mostrar(elemento);
    else observador.observe(elemento);
  });
  document.documentElement.dataset.revelado = '';
}
