import { InicializarUnidades } from './Unidades.js?v=20261203j';
import { InicializarSecciones } from './Secciones.js';
import { initFachadaHero } from './fachada-hero.js?v=20261203j';
import { iniciarLogoDinamico } from '../../../js/logo-navbar.js';

function ajustarRetornoPortafolio() {
  if (!document.referrer) return;

  let origen;
  try {
    origen = new URL(document.referrer);
  } catch {
    return;
  }

  if (!/\/proyectos\/(?:index\.html)?$/.test(origen.pathname)) return;

  document.querySelectorAll('.fp-btn-portafolio[href], .fachada-volver-flotante[href]').forEach((enlace) => {
    enlace.setAttribute('href', '../index.html');
  });
}

function configurarNavegacionYLightbox() {
  const cabecera = document.getElementById('cabecera');
  const btnMenu = document.getElementById('btn-menu-movil');
  const menuMovil = document.getElementById('menu-movil');
  const enlacesNav = document.querySelectorAll('.nav-principal a');

  window.addEventListener(
    'scroll',
    () => {
      cabecera.classList.toggle('con-sombra', window.scrollY > 12);
    },
    { passive: true }
  );

  btnMenu.addEventListener('click', () => {
    const abierto = !menuMovil.hidden;
    menuMovil.hidden = abierto;
    btnMenu.setAttribute('aria-expanded', String(!abierto));
  });

  menuMovil.querySelectorAll('a').forEach((enlace) => {
    enlace.addEventListener('click', () => {
      menuMovil.hidden = true;
      btnMenu.setAttribute('aria-expanded', 'false');
    });
  });

  const idsSecciones = ['inicio', 'unidades', 'zonas-comunes', 'ubicacion', 'proyecto', 'contacto'];
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          const hash = `#${entrada.target.id}`;
          enlacesNav.forEach((a) => a.classList.toggle('activo', a.getAttribute('href') === hash));
        }
      });
    },
    { rootMargin: '-35% 0px -55% 0px' }
  );

  idsSecciones.forEach((id) => {
    const el = document.getElementById(id);
    if (el) observador.observe(el);
  });

  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbPie = document.getElementById('lightbox-pie');
  const lbCerrar = document.getElementById('lightbox-cerrar');

  function cerrarLightbox() {
    lightbox.hidden = true;
    lbImg.src = '';
  }

  function abrirLightbox(src, descripcion = '') {
    lbImg.src = src;
    lbImg.alt = descripcion;
    lbPie.textContent = descripcion;
    lightbox.hidden = false;
  }

  lbCerrar.addEventListener('click', cerrarLightbox);
  lightbox.addEventListener('click', (ev) => {
    if (ev.target === lightbox) cerrarLightbox();
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && !lightbox.hidden) cerrarLightbox();
  });

  return { abrirLightbox };
}

async function iniciarAplicacion() {
  ajustarRetornoPortafolio();
  const { abrirLightbox } = configurarNavegacionYLightbox();

  try {
    const respuesta = await fetch('./datos/proyecto.json');
    if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
    const datos = await respuesta.json();

    iniciarLogoDinamico({
      imagen: document.querySelector('.logo-ps img'),
      enlace: document.querySelector('.logo-ps'),
      rutaBase: '../../assets/logos/',
      proyecto: datos.proyecto,
      secciones: {
        inicio: null,
        unidades: null,
        'zonas-comunes': null,
        ubicacion: null,
        proyecto: 'constructora-ospina',
        contacto: null
      }
    });

    let fachadaHeroApi = null;
    const seccionesApi = InicializarSecciones(datos, abrirLightbox);

    const unidadesApi = InicializarUnidades(datos, {
      abrirLightbox,
      alCambiarContextoInteres(textoInteres) {
        seccionesApi.actualizarInteres(textoInteres);
      }
    });

    fachadaHeroApi = initFachadaHero(datos, {
      abrirLightbox,
      onQuote(info) {
        const tipo = info.tipologia ? info.tipologia.titulo : 'Tipología por confirmar';
        seccionesApi.actualizarInteres(`Torre ${info.torre} · Suite ${info.suite} · Piso ${info.piso} (${tipo})`);
        document.getElementById('contacto').scrollIntoView({ behavior: 'smooth' });
      },
      onViewUnit(info) {
        if (fachadaHeroApi) fachadaHeroApi.mostrarInfoUnidad(info);
        unidadesApi.mostrarUnidadEspecifica(info);
      },
      onOpenAmenity(idNivel) {
        seccionesApi.irANivelAmenidad(idNivel);
      }
    });
  } catch (err) {
    console.error('Error cargando inventario de MAVA Playa Salguero:', err);
  }
}

iniciarAplicacion();
