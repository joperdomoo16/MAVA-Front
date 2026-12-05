const esEspacio = (trozo) => /^\s+$/.test(trozo);

function partirManifiesto(manifiesto) {
  let indice = 0;
  [...manifiesto.childNodes].forEach((nodo) => {
    if (nodo.nodeType === Node.ELEMENT_NODE) {
      nodo.style.setProperty('--i', String(indice));
      indice += 1;
      return;
    }
    if (nodo.nodeType !== Node.TEXT_NODE) return;
    const fragmento = document.createDocumentFragment();
    nodo.textContent.split(/(\s+)/).forEach((trozo) => {
      if (!trozo) return;
      if (esEspacio(trozo)) {
        fragmento.append(trozo);
        return;
      }
      const palabra = document.createElement('span');
      palabra.className = 'palabra';
      palabra.style.setProperty('--i', String(indice));
      palabra.textContent = trozo;
      fragmento.append(palabra);
      indice += 1;
    });
    nodo.replaceWith(fragmento);
  });
  manifiesto.style.setProperty('--total', String(indice));
  manifiesto.dataset.palabras = '';
}

function animarManifiesto(manifiesto) {
  partirManifiesto(manifiesto);
  let inicio = 0;
  let recorrido = 1;
  let activo = false;
  let cuadro = 0;

  const medir = () => {
    const caja = manifiesto.getBoundingClientRect();
    inicio = caja.top + scrollY - innerHeight * 0.86;
    recorrido = Math.max(1, caja.height + innerHeight * 0.4);
  };

  const pintar = () => {
    cuadro = 0;
    const progreso = Math.min(1, Math.max(0, (scrollY - inicio) / recorrido));
    manifiesto.style.setProperty('--progreso', progreso.toFixed(4));
  };

  const pedir = () => {
    if (activo && !cuadro) cuadro = requestAnimationFrame(pintar);
  };

  new IntersectionObserver(([entrada]) => {
    activo = entrada.isIntersecting;
    if (!activo) return;
    medir();
    pedir();
  }).observe(manifiesto);

  addEventListener('scroll', pedir, { passive: true });
  addEventListener(
    'resize',
    () => {
      medir();
      pedir();
    },
    { passive: true }
  );
}

export function crearRevelado({ elementos, manifiesto }) {
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        entrada.target.dataset.revelado = '';
        observador.unobserve(entrada.target);
      });
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.12 }
  );
  elementos.forEach((elemento) => observador.observe(elemento));
  if (manifiesto) animarManifiesto(manifiesto);
}
