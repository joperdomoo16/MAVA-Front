import { InicializarUnidades } from './Unidades.js?v=20261205n';
import { InicializarSecciones } from './Secciones.js?v=20261205n';
import { initFachadaHero } from './fachada-hero.js?v=20261205n';
import { iniciarLlegadaCinematica } from './llegada-cinematica.js?v=20261205n';
import { iniciarCabeceraInmersiva } from './cabecera-inmersiva.js?v=20261205n';
import { iniciarRevelado } from './revelado.js?v=20261205n';
import { rutaSegura } from './texto-seguro.js?v=20261205n';

const CURVA = 'cubic-bezier(0.22, 1, 0.36, 1)';
const movimientoReducido = matchMedia('(prefers-reduced-motion: reduce)');

function ajustarRetornoPortafolio() {
  if (!document.referrer) return;

  let origen;
  try {
    origen = new URL(document.referrer);
  } catch {
    return;
  }

  if (!/\/proyectos\/(?:index\.html)?$/.test(origen.pathname)) return;

  document.querySelectorAll('.fp-btn-portafolio[href], .fachada-regreso[href], .menu-movil-volver[href]').forEach((enlace) => {
    enlace.setAttribute('href', '../index.html');
  });
}

function configurarNavegacionYLightbox() {
  const enlacesNav = document.querySelectorAll('.nav-principal a');

  iniciarCabeceraInmersiva({
    cabecera: document.getElementById('cabecera'),
    boton: document.getElementById('btn-menu-movil'),
    menu: document.getElementById('menu-movil'),
    flotante: document.getElementById('wa-flotante'),
    pie: document.querySelector('.pie-ps'),
    portada: document.getElementById('inicio')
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
    const ruta = rutaSegura(src);
    if (!ruta) return;
    lbImg.src = ruta;
    lbImg.alt = descripcion;
    lbPie.textContent = descripcion;
    lightbox.hidden = false;
    if (movimientoReducido.matches) return;
    lightbox.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: CURVA });
    lbImg.animate([{ opacity: 0, scale: '0.96' }, { opacity: 1, scale: '1' }], { duration: 560, easing: CURVA });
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

function avisarFallaInventario() {
  const aviso = 'No pudimos cargar la disponibilidad. Recarga la página.';
  ['hero-fachada-etiqueta', 'hero-piso-actual'].forEach((id) => {
    const nodo = document.getElementById(id);
    if (nodo) nodo.textContent = aviso;
  });
}

async function iniciarAplicacion() {
  const llegada = iniciarLlegadaCinematica();
  ajustarRetornoPortafolio();
  const { abrirLightbox } = configurarNavegacionYLightbox();

  try {
    const respuesta = await fetch('./datos/proyecto.json?v=20261205n');
    if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
    const datos = await respuesta.json();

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
        const lockOff = info.lockOff ? ' · Suite lock off' : '';
        seccionesApi.actualizarInteres(`Torre ${info.torre} · Suite ${info.suite} · Piso ${info.piso} (${tipo})${lockOff}`);
        document.getElementById('contacto').scrollIntoView({ behavior: 'smooth' });
      },
      onConsult(texto) {
        seccionesApi.actualizarInteres(texto);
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
    llegada.pisosListos(document.getElementById('hero-fachada-svg'));

    document.querySelectorAll('[data-abrir-planta]').forEach((enlace) => {
      enlace.addEventListener('click', (evento) => {
        const [torre, piso] = enlace.dataset.abrirPlanta.split(',').map(Number);
        if (!fachadaHeroApi) return;
        evento.preventDefault();
        fachadaHeroApi.abrirPlanta(torre, piso);
        document.getElementById('inicio').scrollIntoView({ behavior: 'smooth' });
      });
    });
  } catch (err) {
    console.error('Error cargando inventario de MAVA Playa Salguero:', err);
    avisarFallaInventario();
  } finally {
    iniciarRevelado();
  }
}

iniciarAplicacion();
