const claveLlegada = 'mava:llegada-fachada';
const espacioSvg = 'http://www.w3.org/2000/svg';
const raiz = document.documentElement;
const retrasoPorPiso = 52;
const duracionPiso = 1400;
const duracionCortina = 1100;

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));
const movimientoReducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

async function revelarCortina(imagen) {
  const decodificada = imagen?.decode ? imagen.decode().catch(() => {}) : Promise.resolve();
  await Promise.race([decodificada, esperar(1800)]);
  raiz.dataset.llegada = 'revelando';
  await esperar(movimientoReducido() ? 0 : duracionCortina);
}

function cascadaDePisos(svg) {
  const poligonos = [...svg.querySelectorAll('.fachada-piso')];
  if (!poligonos.length) return Promise.resolve();

  const pisos = [...new Set(poligonos.map((poligono) => Number(poligono.dataset.piso)))].sort((a, b) => a - b);
  const grupo = document.createElementNS(espacioSvg, 'g');
  grupo.setAttribute('class', 'fachada-llegada');
  grupo.setAttribute('aria-hidden', 'true');

  poligonos.forEach((poligono) => {
    const copia = document.createElementNS(espacioSvg, 'polygon');
    copia.setAttribute('points', poligono.getAttribute('points'));
    copia.style.setProperty('--orden', String(pisos.indexOf(Number(poligono.dataset.piso))));
    grupo.append(copia);
  });

  svg.append(grupo);
  return esperar(pisos.length * retrasoPorPiso + duracionPiso + 80).then(() => grupo.remove());
}

export function iniciarLlegadaCinematica() {
  const espera = window.mavaLlegada;
  if (!espera) return { pisosListos() {} };

  try {
    sessionStorage.removeItem(claveLlegada);
  } catch {}

  const hero = document.getElementById('inicio');
  const imagen = hero?.querySelector('.fachada-img');
  let marcarPisos = () => {};
  const pisos = new Promise((resolver) => {
    marcarPisos = resolver;
  });

  espera
    .then((transicion) => (transicion ? transicion.finished.catch(() => {}) : revelarCortina(imagen)))
    .then(() => {
      delete raiz.dataset.llegada;
      return Promise.race([pisos, esperar(1600).then(() => null)]);
    })
    .then((svg) => {
      if (!svg || !hero || movimientoReducido()) return null;
      hero.dataset.llegadaPisos = '';
      return cascadaDePisos(svg).then(() => delete hero.dataset.llegadaPisos);
    })
    .catch(() => {
      delete raiz.dataset.llegada;
    });

  return { pisosListos: (svg) => marcarPisos(svg) };
}
