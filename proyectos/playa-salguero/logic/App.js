import { InicializarUnidades } from './Unidades.js';
import { InicializarSecciones } from './Secciones.js';
import { initFachadaHero } from './fachada-hero.js';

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
  const { abrirLightbox } = configurarNavegacionYLightbox();

  try {
    const respuesta = await fetch('./datos/proyecto.json');
    if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
    const datos = await respuesta.json();

    let fachadaHeroApi = null;
    const seccionesApi = InicializarSecciones(datos, abrirLightbox);

    const unidadesApi = InicializarUnidades(datos, {
      abrirLightbox,
      verTipologiaEnPlanta(idTipo) {
        if (fachadaHeroApi) fachadaHeroApi.resaltarTipologia(idTipo);
      },
      alCambiarContextoInteres(textoInteres) {
        seccionesApi.actualizarInteres(textoInteres);
      }
    });

    fachadaHeroApi = initFachadaHero(datos, {
      abrirLightbox,
      onQuote(info) {
        seccionesApi.actualizarInteres(`Torre ${info.torre} · Apto ${info.numero} (Piso ${info.piso} · ${info.tipologia.titulo})`);
        document.getElementById('contacto').scrollIntoView({ behavior: 'smooth' });
      },
      onViewUnit(info) {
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
