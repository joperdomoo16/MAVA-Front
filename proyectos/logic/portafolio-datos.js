const raizSitio = new URL('../../', import.meta.url);

export const rutaSitio = (ruta) => new URL(ruta, raizSitio).href;

const recursoSalguero = (ruta) => rutaSitio(`proyectos/playa-salguero/assets/${ruta}`);

export const proyectos = [
  {
    id: 'playa-salguero',
    nombre: 'MAVA Playa Salguero',
    ciudad: 'Santa Marta',
    recorte: recursoSalguero('img/edificio-vitrina.webp'),
    accion: {
      enlace: rutaSitio('proyectos/playa-salguero/index.html')
    },
    intro: {
      clips: [
        {
          video: recursoSalguero('video/intro-costa-caribe.mp4'),
          ligero: recursoSalguero('video/intro-costa-caribe-ligero.mp4'),
          poster: recursoSalguero('img/intro-costa-caribe.webp'),
          eyebrow: 'Santa Marta · Caribe colombiano',
          titulo: 'Construye patrimonio en Colombia.'
        },
        {
          video: recursoSalguero('video/intro-bahia-salguero.mp4'),
          ligero: recursoSalguero('video/intro-bahia-salguero-ligero.mp4'),
          poster: recursoSalguero('img/intro-bahia-salguero.webp'),
          eyebrow: 'Bahía de Salguero',
          titulo: 'Construye futuro.'
        }
      ],
      fachada: recursoSalguero('img/fachada-frontal.webp'),
      anticipar: [
        rutaSitio('proyectos/playa-salguero/index.html'),
        rutaSitio('proyectos/playa-salguero/datos/proyecto.json')
      ]
    }
  },
  {
    id: 'mava-92',
    nombre: 'MAVA 92',
    ciudad: 'Bogotá',
    recorte: rutaSitio('proyectos/mava-92/assets/img/edificio-vitrina.webp'),
    accion: null,
    intro: null
  },
  {
    id: 'altos-de-la-frontera',
    nombre: 'MAVA Altos de la Frontera',
    ciudad: 'Medellín',
    recorte: rutaSitio('proyectos/altos-de-la-frontera/assets/img/edificio-vitrina.webp'),
    accion: null,
    intro: null
  }
];

export const lanzamientos = ['MAVA Bogotá', 'MAVA Medellín', 'MAVA Cartagena', 'Lanzamiento Cota'];
