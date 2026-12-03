import { createFachadaPanel } from './fachada-panel.js';
import { renderPlantaSvg } from './fachada-planta.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const TEXTO_BASE = 'Pasa el cursor o toca un piso';

export function initFachadaHero(data, callbacks) {
  const heroEl = document.getElementById('inicio');
  const svgEl = document.getElementById('hero-fachada-svg');
  const panelEl = document.getElementById('hero-fachada-panel');
  const badgeEl = document.getElementById('hero-fachada-etiqueta');
  const vistaFachadaEl = document.getElementById('hero-vista-fachada');
  const vistaPlantaEl = document.getElementById('hero-vista-planta');
  const plantaSvgEl = document.getElementById('hero-planta-svg');
  const plantaTituloEl = document.getElementById('hero-planta-titulo');
  const btnVolverFachada = document.getElementById('btn-volver-fachada');
  const btnCerrarPanel = document.getElementById('btn-cerrar-panel');

  if (!heroEl || !svgEl || !panelEl || !badgeEl) return null;

  const nivelesPorId = new Map(data.pisosFachada.map((n) => [n.id, n]));
  const seleccion = { id: null, torre: null, piso: null, sufijo: null, enPlanta: false, tipoResaltado: null };

  const buscarNivel = (torre, piso) => data.pisosFachada.find((n) => n.torre === torre && n.piso === piso);
  const estadosDePiso = (torre, piso) => (data.disponibilidadPorPiso[String(torre)] || {})[String(piso)] || {};

  function textoDeNivel(nivel) {
    if (nivel.tipo !== 'residencial') return nivel.etiqueta;
    const mapa = estadosDePiso(nivel.torre, nivel.piso);
    const libres = data.plantillaUnidades.filter((u) => (mapa[`${nivel.piso}${u.sufijo}`] || 'disponible') === 'disponible').length;
    return `Torre ${nivel.torre} · Piso ${nivel.piso} · ${libres} disponibles`;
  }

  function actualizarBadge(nivel) {
    badgeEl.textContent = nivel ? textoDeNivel(nivel) : TEXTO_BASE;
  }

  function marcarPoligonoActivo(id) {
    svgEl.querySelectorAll('.fachada-piso').forEach((poly) => {
      poly.classList.toggle('activo', poly.dataset.id === id);
    });
  }

  function dibujarPlanta() {
    if (!plantaSvgEl || seleccion.piso === null || !seleccion.torre) return;
    plantaTituloEl.textContent = `Torre ${seleccion.torre} · Piso ${seleccion.piso} · Planta arquitectónica`;
    renderPlantaSvg({
      svgEl: plantaSvgEl,
      data,
      piso: seleccion.piso,
      estados: estadosDePiso(seleccion.torre, seleccion.piso),
      sufijoActivo: seleccion.sufijo,
      tipoResaltado: seleccion.tipoResaltado,
      onSelectUnit: seleccionarUnidad
    });
  }

  function actualizarPanel() {
    const nivel = nivelesPorId.get(seleccion.id);
    if (!nivel) return;
    if (nivel.tipo === 'residencial') {
      panel.renderPiso(nivel, estadosDePiso(nivel.torre, nivel.piso), seleccion.sufijo, seleccion.enPlanta);
    } else {
      panel.renderAmenidad(nivel);
    }
  }

  function seleccionarUnidad(sufijo) {
    seleccion.sufijo = sufijo;
    actualizarPanel();
    if (seleccion.enPlanta) dibujarPlanta();
  }

  function abrirPlanta(torre, piso, tipoResaltado = null) {
    const nivel = buscarNivel(torre, piso);
    if (!nivel || nivel.tipo !== 'residencial') return;
    seleccion.id = nivel.id;
    seleccion.torre = torre;
    seleccion.piso = piso;
    seleccion.enPlanta = true;
    seleccion.tipoResaltado = tipoResaltado;
    marcarPoligonoActivo(nivel.id);
    actualizarBadge(nivel);
    heroEl.classList.add('panel-abierto');
    vistaFachadaEl.hidden = true;
    vistaPlantaEl.hidden = false;
    dibujarPlanta();
    actualizarPanel();
  }

  function volverFachada() {
    seleccion.enPlanta = false;
    seleccion.tipoResaltado = null;
    vistaPlantaEl.hidden = true;
    vistaFachadaEl.hidden = false;
    actualizarPanel();
  }

  function seleccionarNivelPorId(id) {
    const nivel = nivelesPorId.get(id);
    if (!nivel) return;
    seleccion.id = nivel.id;
    seleccion.torre = nivel.torre;
    seleccion.piso = nivel.piso;
    seleccion.sufijo = null;
    seleccion.enPlanta = false;
    seleccion.tipoResaltado = null;
    vistaPlantaEl.hidden = true;
    vistaFachadaEl.hidden = false;
    marcarPoligonoActivo(nivel.id);
    actualizarBadge(nivel);
    heroEl.classList.add('panel-abierto');
    actualizarPanel();
  }

  function cambiarTorre(nuevaTorre) {
    if (seleccion.piso === null || nuevaTorre === seleccion.torre) return;
    const destino = buscarNivel(nuevaTorre, seleccion.piso);
    if (!destino) return;
    seleccion.id = destino.id;
    seleccion.torre = destino.torre;
    seleccion.sufijo = null;
    marcarPoligonoActivo(destino.id);
    actualizarBadge(destino);
    if (seleccion.enPlanta) dibujarPlanta();
    actualizarPanel();
  }

  function cerrarPanel() {
    seleccion.id = null;
    seleccion.torre = null;
    seleccion.piso = null;
    seleccion.sufijo = null;
    seleccion.enPlanta = false;
    seleccion.tipoResaltado = null;
    heroEl.classList.remove('panel-abierto');
    vistaPlantaEl.hidden = true;
    vistaFachadaEl.hidden = false;
    marcarPoligonoActivo(null);
    actualizarBadge(null);
  }

  function resaltarTipologia(idTipo) {
    const torreObj = seleccion.torre || 1;
    const pisoObj = seleccion.piso && seleccion.piso >= 6 && seleccion.piso <= 22 ? seleccion.piso : 12;
    seleccion.sufijo = null;
    abrirPlanta(torreObj, pisoObj, idTipo);
    heroEl.scrollIntoView({ behavior: 'smooth' });
  }

  const panel = createFachadaPanel({
    containerEl: panelEl,
    data,
    actions: {
      onSwitchTower: cambiarTorre,
      onSelectUnit: seleccionarUnidad,
      onQuote: (info) => callbacks.onQuote && callbacks.onQuote(info),
      onViewUnit: (info) => callbacks.onViewUnit && callbacks.onViewUnit(info),
      onOpenFloorPlan: () => abrirPlanta(seleccion.torre, seleccion.piso),
      onBackFacade: volverFachada,
      onOpenAmenity: (idNivel) => callbacks.onOpenAmenity && callbacks.onOpenAmenity(idNivel),
      onOpenLightbox: (src, title) => callbacks.abrirLightbox && callbacks.abrirLightbox(src, title)
    }
  });

  data.pisosFachada.forEach((nivel) => {
    const poly = document.createElementNS(SVG_NS, 'polygon');
    poly.setAttribute('points', nivel.pts.map((p) => `${p[0]},${p[1]}`).join(' '));
    poly.setAttribute('class', 'fachada-piso');
    poly.setAttribute('data-id', nivel.id);
    poly.setAttribute('data-torre', nivel.torre ? String(nivel.torre) : '');
    poly.setAttribute('data-piso', String(nivel.piso));
    poly.setAttribute('tabindex', '0');
    poly.setAttribute('role', 'button');
    poly.setAttribute('aria-label', textoDeNivel(nivel));

    poly.addEventListener('pointerenter', () => actualizarBadge(nivel));
    poly.addEventListener('pointerleave', () => actualizarBadge(nivelesPorId.get(seleccion.id)));
    poly.addEventListener('click', () => seleccionarNivelPorId(nivel.id));
    poly.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        seleccionarNivelPorId(nivel.id);
      }
    });

    svgEl.appendChild(poly);
  });

  if (btnVolverFachada) btnVolverFachada.addEventListener('click', volverFachada);
  if (btnCerrarPanel) btnCerrarPanel.addEventListener('click', cerrarPanel);
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && seleccion.id !== null) cerrarPanel();
  });

  return { seleccionarNivelPorId, abrirPlanta, resaltarTipologia, cerrarPanel };
}
