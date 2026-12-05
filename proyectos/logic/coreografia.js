const consultaReducida = matchMedia('(prefers-reduced-motion: reduce)');

export const movimientoReducido = () => consultaReducida.matches;

export const esperar = (ms, senal) =>
  new Promise((resolver, rechazar) => {
    if (senal?.aborted) {
      rechazar(senal.reason);
      return;
    }
    const reloj = setTimeout(() => {
      senal?.removeEventListener('abort', abortar);
      resolver();
    }, ms);
    const abortar = () => {
      clearTimeout(reloj);
      rechazar(senal.reason);
    };
    senal?.addEventListener('abort', abortar, { once: true });
  });

export const dosFrames = () =>
  new Promise((resolver) => requestAnimationFrame(() => requestAnimationFrame(resolver)));

export function esperarTransicion(elemento, propiedad, limite = 1200) {
  return new Promise((resolver) => {
    let reloj = 0;
    const terminar = () => {
      clearTimeout(reloj);
      elemento.removeEventListener('transitionend', alTerminar);
      elemento.removeEventListener('transitioncancel', alTerminar);
      resolver();
    };
    const alTerminar = (evento) => {
      if (evento.target === elemento && evento.propertyName === propiedad) terminar();
    };
    reloj = setTimeout(terminar, movimientoReducido() ? 60 : limite);
    elemento.addEventListener('transitionend', alTerminar);
    elemento.addEventListener('transitioncancel', alTerminar);
  });
}

const imagenesListas = new Map();

export function precargarImagen(src) {
  if (!imagenesListas.has(src)) {
    const imagen = new Image();
    imagen.decoding = 'async';
    imagen.src = src;
    imagenesListas.set(src, imagen.decode().catch(() => undefined));
  }
  return imagenesListas.get(src);
}

const turnosRelevo = new WeakMap();

const tomarTurno = (contenedor) => {
  const turno = (turnosRelevo.get(contenedor) ?? 0) + 1;
  turnosRelevo.set(contenedor, turno);
  return turno;
};

export function cancelarRelevo(contenedor) {
  tomarTurno(contenedor);
  contenedor.dataset.relevo = 'sale';
}

export async function relevar(contenedor, actualizar, { antesDeEntrar } = {}) {
  const turno = tomarTurno(contenedor);
  const vigente = () => turnosRelevo.get(contenedor) === turno;
  const piezas = contenedor.querySelectorAll('[data-pieza]');
  const testigo = piezas[piezas.length - 1] ?? contenedor;
  const yaOculto = contenedor.dataset.relevo === 'sale' || contenedor.dataset.relevo === 'prepara';

  contenedor.dataset.relevo = 'sale';
  await Promise.all([yaOculto ? null : esperarTransicion(testigo, 'opacity', 520), antesDeEntrar]);
  if (!vigente()) return;

  actualizar();
  contenedor.dataset.relevo = 'prepara';
  await dosFrames();
  if (!vigente()) return;

  contenedor.dataset.relevo = 'entra';
  await esperarTransicion(testigo, 'opacity', 1400);
  if (vigente()) delete contenedor.dataset.relevo;
}

export function anticipar(urls) {
  urls.forEach((href) => {
    if (document.head.querySelector(`link[rel="prefetch"][href="${href}"]`)) return;
    const enlace = document.createElement('link');
    enlace.rel = 'prefetch';
    enlace.href = href;
    document.head.append(enlace);
  });
}
