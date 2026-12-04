import { iniciarLogoDinamico } from './logo-navbar.js';

const portafolio = [
  {
    id: 'playa-salguero',
    logo: 'playa-salguero',
    nombre: 'MAVA Playa Salguero',
    sub: 'Playa Salguero · Santa Marta',
    territorio: 'Santa Marta',
    estado: 'En venta · 2 Torres · 23 Pisos',
    imagen: 'proyectos/playa-salguero/assets/img/fachada-frontal.webp',
    href: 'proyectos/playa-salguero/index.html',
    cta: 'Explorar Pisos y Disponibilidad'
  },
  {
    id: 'mava-bogota',
    logo: 'mava-92',
    nombre: 'MAVA 92 · Bogotá',
    sub: 'Chicó · Bogotá D.C.',
    territorio: 'Bogotá D.C.',
    estado: 'Próximamente',
    imagen: 'proyectos/playa-salguero/assets/img/fachada-esquina.webp',
    href: 'proyectos/playa-salguero/index.html#contacto',
    cta: 'Solicitar Información'
  },
  {
    id: 'mava-medellin',
    logo: 'altos-de-la-frontera',
    nombre: 'Altos de la Frontera',
    sub: 'El Poblado · Medellín',
    territorio: 'Medellín',
    estado: 'Próximamente',
    imagen: 'proyectos/playa-salguero/assets/img/zona-rooftop-piscina.webp',
    href: 'proyectos/playa-salguero/index.html#contacto',
    cta: 'Solicitar Información'
  }
];

const lanzamientos = ['MAVA Bogotá', 'MAVA Medellín', 'MAVA Cartagena', 'Lanzamiento Cota'];

export function initVitrina() {
  const imgEl = document.getElementById('vitrina-fondo');
  const logoEl = document.getElementById('vitrina-logo');
  const tituloEl = document.getElementById('vitrina-titulo');
  const subEl = document.getElementById('vitrina-sub');
  const territorioEl = document.getElementById('vitrina-territorio');
  const estadoEl = document.getElementById('vitrina-estado');
  const ctaEl = document.getElementById('btn-explorar-pisos');
  const prevNombreEl = document.getElementById('vitrina-prev-nombre');
  const nextNombreEl = document.getElementById('vitrina-next-nombre');
  const lanzNombreEl = document.getElementById('vitrina-lanz-nombre');
  const btnProyPrev = document.getElementById('btn-proy-prev');
  const btnProyNext = document.getElementById('btn-proy-next');
  const btnLanzPrev = document.getElementById('btn-lanz-prev');
  const btnLanzNext = document.getElementById('btn-lanz-next');

  if (!imgEl || !tituloEl || !ctaEl) return;

  const logoApi = iniciarLogoDinamico({
    imagen: logoEl,
    subtitulo: subEl,
    rutaBase: 'assets/logos/',
    proyecto: { slug: 'playa-salguero', nombre: 'MAVA Playa Salguero' }
  });

  let indiceProyecto = 0;
  let indiceLanzamiento = 0;

  const modulo = (i, total) => (i + total) % total;

  function renderSlide() {
    const slide = portafolio[indiceProyecto];
    const prevSlide = portafolio[modulo(indiceProyecto - 1, portafolio.length)];
    const nextSlide = portafolio[modulo(indiceProyecto + 1, portafolio.length)];

    imgEl.src = slide.imagen;
    imgEl.alt = `Fachada de ${slide.nombre}`;
    logoApi?.cambiarProyecto(slide.logo);
    tituloEl.textContent = slide.nombre;
    if (subEl) subEl.textContent = slide.sub;
    if (territorioEl) territorioEl.textContent = slide.territorio || '';
    estadoEl.textContent = slide.estado;
    prevNombreEl.textContent = prevSlide.nombre;
    nextNombreEl.textContent = nextSlide.nombre;
    ctaEl.href = slide.href;
    ctaEl.textContent = slide.cta;
  }

  function renderLanzamiento() {
    lanzNombreEl.textContent = lanzamientos[indiceLanzamiento];
  }

  const moverProyecto = (delta) => {
    indiceProyecto = modulo(indiceProyecto + delta, portafolio.length);
    renderSlide();
  };

  btnProyPrev.addEventListener('click', () => moverProyecto(-1));
  btnProyNext.addEventListener('click', () => moverProyecto(1));

  btnLanzPrev.addEventListener('click', () => {
    indiceLanzamiento = modulo(indiceLanzamiento - 1, lanzamientos.length);
    renderLanzamiento();
  });

  btnLanzNext.addEventListener('click', () => {
    indiceLanzamiento = modulo(indiceLanzamiento + 1, lanzamientos.length);
    renderLanzamiento();
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowLeft') moverProyecto(-1);
    if (ev.key === 'ArrowRight') moverProyecto(1);
  });

  renderSlide();
  renderLanzamiento();
}

initVitrina();
