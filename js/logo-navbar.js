const LOGOS_POR_PROYECTO = {
  'playa-salguero': {
    archivo: 'mava-playa-salguero.svg', // sigue igual
    nombre: 'MAVA Playa Salguero',
    subtitulo: 'Playa Salguero · Santa Marta'
  },
  'mava-92': {
    archivo: 'mava-92.png', // CAMBIO AQUÍ por png
    nombre: 'MAVA 92',
    subtitulo: 'Chicó · Bogotá D.C.'
  },
  'altos-de-la-frontera': {
    archivo: 'mava-altos-de-la-frontera.png', // CAMBIO AQUÍ por png
    nombre: 'MAVA Altos de la Frontera',
    subtitulo: 'El Poblado · Medellín'
  },
  'mava-145': {
    archivo: 'mava-145.svg',
    nombre: 'MAVA 145',
    subtitulo: 'Bogotá D.C.'
  },
  'mava-103': {
    archivo: 'mava-103.svg',
    nombre: 'MAVA 103',
    subtitulo: 'Bogotá D.C.'
  },
  'mava-63': {
    archivo: 'mava-63.svg',
    nombre: 'MAVA 63',
    subtitulo: 'Chapinero · Bogotá D.C.'
  },
  'mava-1366': {
    archivo: 'mava-1366.svg',
    nombre: 'MAVA 13.66',
    subtitulo: 'Bogotá D.C.'
  },
  'mava-142': {
    archivo: 'mava-142.svg',
    nombre: 'MAVA 142',
    subtitulo: 'Bogotá D.C.'
  },
  'mava-183': {
    archivo: 'mava-183.svg',
    nombre: 'MAVA 183',
    subtitulo: 'Bogotá D.C.'
  },
  'infinity-tower': {
    archivo: 'infinity-tower.svg',
    nombre: 'Infinity Tower',
    subtitulo: 'Proyecto inmobiliario'
  },
  'mava-general': {
    archivo: 'mava-proyectos-inmobiliarios.png', // CAMBIO AQUÍ (antes .svg)
    nombre: 'MAVA Proyectos Inmobiliarios',
    subtitulo: 'Proyectos en Colombia'
  },
  'constructora-ospina': {
    archivo: 'constructora-ospina-asociados.svg',
    nombre: 'Constructora Ospina y Asociados',
    subtitulo: 'Respaldo e ingeniería'
  }
};

function ciudadCorta(ciudad) {
  if (!ciudad) return '';
  return ciudad.split(/[·–—-]/)[0].trim();
}

export function iniciarLogoDinamico({
  imagen,
  subtitulo = null,
  enlace = null,
  rutaBase = 'assets/logos/',
  proyecto = {},
  secciones = {},
  alCambiar = null
}) {
  if (!imagen) return null;

  const claveProyecto = proyecto.slug || 'mava-general';
  let claveActiva = claveProyecto;

  function resolver(clave) {
    if (!clave) return null;

    if (clave === claveProyecto && proyecto.logoSvg) {
      const partes = [proyecto.sector, ciudadCorta(proyecto.ciudad)].filter(Boolean);
      return {
        src: proyecto.logoSvg,
        nombre: proyecto.nombre || LOGOS_POR_PROYECTO[clave]?.nombre || 'MAVA Proyectos Inmobiliarios',
        subtitulo: partes.join(' · ')
      };
    }

    const logo = LOGOS_POR_PROYECTO[clave];
    if (!logo) return null;

    return {
      src: rutaBase + logo.archivo,
      nombre: logo.nombre,
      subtitulo: logo.subtitulo
    };
  }

  function aplicar(clave) {
    const config = resolver(clave);
    if (!config) return;

    if (imagen.getAttribute('src') !== config.src) {
      imagen.src = config.src;
    }
    imagen.alt = config.nombre;

    if (subtitulo) subtitulo.textContent = config.subtitulo || '';

    if (enlace) enlace.setAttribute('aria-label', `${config.nombre}, ir al inicio`);

    if (alCambiar) alCambiar(config, clave);
  }

  let observador = null;

  if (Object.keys(secciones).length) {
    observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (!entrada.isIntersecting) return;
          claveActiva = secciones[entrada.target.id] || claveProyecto;
          aplicar(claveActiva);
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    Object.keys(secciones).forEach((id) => {
      const elemento = document.getElementById(id);
      if (elemento) observador.observe(elemento);
    });
  }

  aplicar(claveProyecto);

  return {
    cambiarProyecto(clave) {
      if (!resolver(clave)) return;
      claveActiva = clave;
      aplicar(claveActiva);
    },
    cambiarSeccion(clave) {
      claveActiva = clave || claveProyecto;
      aplicar(claveActiva);
    },
    destruir() {
      if (observador) observador.disconnect();
    }
  };
}
