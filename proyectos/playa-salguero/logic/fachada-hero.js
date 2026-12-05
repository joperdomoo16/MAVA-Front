import { createFachadaPanel } from './fachada-panel.js?v=20261205u';
import { renderPlantaSvg } from './fachada-planta.js?v=20261205u';
import { enlazarSotanos } from './fachada-sotanos.js?v=20261205u';
import { nombrePiso, numeroSuite, obtenerConfigTorre, obtenerPlantilla, tieneTipologias } from './unidades-torre.js?v=20261205u';
import { rutaSegura } from './texto-seguro.js?v=20261205u';

const SVG_NS = 'http://www.w3.org/2000/svg';
const TEXTO_BASE = 'Pasa el cursor o toca un piso';
const ORDEN_TORRES = [2, 1];
const CURVA_FOCO = 'cubic-bezier(0.22, 1, 0.36, 1)';
const CURVA_SALIDA = 'cubic-bezier(0.16, 1, 0.3, 1)';
const movimientoReducido = matchMedia('(prefers-reduced-motion: reduce)');
const consultaApilada = matchMedia('(max-width: 1023px)');

export function initFachadaHero(data, callbacks) {
  const heroEl = document.getElementById('inicio');
  const svgEl = document.getElementById('hero-fachada-svg');
  const panelEl = document.getElementById('hero-fachada-panel');
  const badgeEl = document.getElementById('hero-fachada-etiqueta');
  const espejosBadge = ['hero-piso-actual', 'fp-piso-chip'].map((id) => document.getElementById(id)).filter(Boolean);
  const vistaFachadaEl = document.getElementById('hero-vista-fachada');
  const vistaPlantaEl = document.getElementById('hero-vista-planta');
  const vistaUnidadEl = document.getElementById('hero-vista-unidad');
  const unidadTituloEl = document.getElementById('hero-unidad-titulo');
  const btnVolverPlanta = document.getElementById('btn-volver-planta');
  const plantaSvgEl = document.getElementById('hero-planta-svg');
  const plantaImgEl = document.getElementById('hero-planta-img');
  const plantaPendienteEl = document.getElementById('hero-planta-pendiente');
  const plantaTituloEl = document.getElementById('hero-planta-titulo');
  const btnVolverFachada = document.getElementById('btn-volver-fachada');
  const btnCerrarPanel = document.getElementById('btn-cerrar-panel');

  if (!heroEl || !svgEl || !panelEl || !badgeEl) return null;

  const nivelesPorId = new Map(data.pisosFachada.map((n) => [n.id, n]));
  const poligonosPorId = new Map();
  const seleccion = { id: null, torre: null, piso: null, sufijo: null, enPlanta: false, enUnidad: false, tipoResaltado: null, torreBase: 1 };
  const asideEl = panelEl.closest('.fachada-panel');
  let animacionEscenario = null;
  let cierreEnCurso = null;

  const puntos = (nivel) => (nivel.pts || []).map((p) => `${p[0]},${p[1]}`).join(' ');
  const buscarNivel = (torre, piso) => data.pisosFachada.find((n) => n.torre === torre && n.piso === piso);
  const estadosDePiso = (torre, piso) => (data.disponibilidadPorPiso[String(torre)] || {})[String(piso)] || {};
  const columna = (torre) => data.pisosFachada.filter((n) => n.torre === torre || n.torre === null).sort((a, b) => a.piso - b.piso);

  function vecino(nivel, dir) {
    const lista = columna(nivel.torre ?? seleccion.torreBase);
    const indice = lista.findIndex((n) => n.id === nivel.id);
    return indice < 0 ? null : lista[indice + dir] || null;
  }

  function navegacion(nivel) {
    return {
      arriba: Boolean(vecino(nivel, 1)),
      abajo: Boolean(vecino(nivel, -1)),
      torres: nivel.torre ? ORDEN_TORRES.filter((torre) => buscarNivel(torre, nivel.piso)) : []
    };
  }

  function textoDeNivel(nivel) {
    if (nivel.tipo !== 'residencial') return nivel.etiqueta;
    const mapa = estadosDePiso(nivel.torre, nivel.piso);
    const libres = obtenerPlantilla(data, nivel.torre).filter(
      (u) => (mapa[numeroSuite(nivel.piso, u.sufijo)] || 'disponible') === 'disponible'
    ).length;
    return `Torre ${nivel.torre} · ${nombrePiso(nivel)} · ${libres} disponibles`;
  }

  function actualizarBadge(nivel) {
    badgeEl.textContent = nivel ? textoDeNivel(nivel) : TEXTO_BASE;
    espejosBadge.forEach((nodo) => { nodo.textContent = badgeEl.textContent; });
  }

  function apuntar(nivel) {
    actualizarBadge(nivel || nivelesPorId.get(seleccion.id));
  }

  function marcarPoligonoActivo(id) {
    poligonosPorId.forEach((poly, clave) => poly.classList.toggle('activo', clave === id));
    sotanos.marcar(nivelesPorId.get(id)?.tipo === 'sotano');
  }

  function enfocarConTeclado(nivel) {
    const poligono = poligonosPorId.get(nivel.id);
    if (poligono) poligono.focus();
    else if (nivel.tipo === 'sotano') sotanos.enfocar();
  }

  function mostrarVista(vista) {
    vistaFachadaEl.hidden = vista !== 'fachada';
    vistaPlantaEl.hidden = vista !== 'planta';
    if (vistaUnidadEl) vistaUnidadEl.hidden = vista !== 'unidad';
  }

  function vistaVisible() {
    return [vistaFachadaEl, vistaPlantaEl, vistaUnidadEl].find((vista) => vista && !vista.hidden) || vistaFachadaEl;
  }

  function transicionarEscenario(cambio) {
    const vistaAntes = vistaVisible();
    const antes = vistaAntes.getBoundingClientRect();
    animacionEscenario?.cancel();
    cambio();
    if (movimientoReducido.matches) return;
    const vistaDespues = vistaVisible();
    if (vistaDespues !== vistaAntes) {
      animacionEscenario = vistaDespues.animate(
        [{ opacity: 0, translate: '0 16px' }, { opacity: 1, translate: '0 0' }],
        { duration: 560, easing: CURVA_FOCO }
      );
      return;
    }
    const despues = vistaDespues.getBoundingClientRect();
    if (!despues.width) return;
    const dx = antes.left - despues.left;
    const dy = antes.top - despues.top;
    const escala = antes.width / despues.width;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(escala - 1) < 0.005) return;
    animacionEscenario = vistaDespues.animate(
      [{ translate: `${dx}px ${dy}px`, scale: String(escala) }, { translate: '0 0', scale: '1' }],
      { duration: 680, easing: CURVA_FOCO }
    );
  }

  function dibujarPlanta() {
    if (!plantaSvgEl || seleccion.piso === null || !seleccion.torre) return;
    const config = obtenerConfigTorre(data, seleccion.torre);
    const tienePlanta = Boolean(config?.planta);

    plantaTituloEl.textContent = `Torre ${seleccion.torre} · Piso ${seleccion.piso} · ${tienePlanta ? 'Planta arquitectónica' : 'Planta en actualización'}`;

    if (plantaImgEl) {
      plantaImgEl.hidden = !tienePlanta;
      if (tienePlanta) plantaImgEl.src = rutaSegura(config.planta);
    }
    if (plantaPendienteEl) plantaPendienteEl.hidden = tienePlanta;

    if (!tienePlanta) {
      plantaSvgEl.innerHTML = '';
      return;
    }

    renderPlantaSvg({
      svgEl: plantaSvgEl,
      data,
      torre: seleccion.torre,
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
    const nav = navegacion(nivel);
    if (nivel.tipo === 'residencial') {
      panel.renderPiso(nivel, estadosDePiso(nivel.torre, nivel.piso), seleccion.sufijo, seleccion.enPlanta, nav);
    } else if (nivel.tipo === 'plataforma' || nivel.tipo === 'sotano') {
      panel.renderPlataforma(nivel, nav);
    } else {
      panel.renderAmenidad(nivel, nav);
    }
  }

  function enfocarNivel(nivel, { planta = false, tipoResaltado = null } = {}) {
    const conPlanta = planta && nivel.tipo === 'residencial';
    const conservarSufijo = conPlanta && nivel.id === seleccion.id;
    Object.assign(seleccion, {
      id: nivel.id,
      torre: nivel.torre,
      piso: nivel.piso,
      sufijo: conservarSufijo ? seleccion.sufijo : null,
      enPlanta: conPlanta,
      enUnidad: false,
      tipoResaltado: conPlanta ? tipoResaltado : null,
      torreBase: nivel.torre ?? seleccion.torreBase
    });
    cancelarCierre();
    marcarPoligonoActivo(nivel.id);
    actualizarBadge(nivel);
    transicionarEscenario(() => {
      heroEl.classList.add('panel-abierto');
      mostrarVista(conPlanta ? 'planta' : 'fachada');
      if (conPlanta) dibujarPlanta();
      actualizarPanel();
    });
  }

  function seleccionarUnidad(sufijo) {
    seleccion.sufijo = sufijo;
    if (seleccion.enUnidad) {
      seleccion.enUnidad = false;
      transicionarEscenario(() => mostrarVista('planta'));
    }
    actualizarPanel();
    if (seleccion.enPlanta) dibujarPlanta();
  }

  function seleccionarNivelPorId(id) {
    const nivel = nivelesPorId.get(id);
    if (nivel) enfocarNivel(nivel);
  }

  function abrirPlanta(torre, piso, tipoResaltado = null) {
    const nivel = buscarNivel(torre, piso);
    if (nivel?.tipo === 'residencial') enfocarNivel(nivel, { planta: true, tipoResaltado });
  }

  function cambiarTorre(nuevaTorre) {
    if (seleccion.piso === null || nuevaTorre === seleccion.torre) return;
    const destino = buscarNivel(nuevaTorre, seleccion.piso);
    if (destino) enfocarNivel(destino, { planta: seleccion.enPlanta });
  }

  function recorrer(dir) {
    const actual = nivelesPorId.get(seleccion.id);
    const destino = actual && vecino(actual, dir);
    if (destino) enfocarNivel(destino, { planta: seleccion.enPlanta });
  }

  function volverFachada() {
    Object.assign(seleccion, { enPlanta: false, enUnidad: false, tipoResaltado: null });
    transicionarEscenario(() => {
      mostrarVista('fachada');
      actualizarPanel();
    });
  }

  function cancelarCierre() {
    cierreEnCurso?.cancel();
    cierreEnCurso = null;
  }

  function colapsarPanel() {
    cierreEnCurso = null;
    transicionarEscenario(() => {
      heroEl.classList.remove('panel-abierto');
      mostrarVista('fachada');
    });
  }

  function cerrarPanel() {
    if (!heroEl.classList.contains('panel-abierto') || cierreEnCurso) return;
    Object.assign(seleccion, { id: null, torre: null, piso: null, sufijo: null, enPlanta: false, enUnidad: false, tipoResaltado: null });
    marcarPoligonoActivo(null);
    actualizarBadge(null);
    if (movimientoReducido.matches || !asideEl) {
      colapsarPanel();
      return;
    }
    const salida = asideEl.animate(
      [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: consultaApilada.matches ? '0 12px' : '-28px 0' }],
      { duration: 280, easing: CURVA_SALIDA, fill: 'forwards' }
    );
    cierreEnCurso = salida;
    salida.onfinish = () => {
      colapsarPanel();
      salida.cancel();
    };
  }

  function mostrarInfoUnidad(info) {
    if (!info) return;
    seleccion.enPlanta = true;
    seleccion.enUnidad = true;
    transicionarEscenario(() => {
      mostrarVista('unidad');
      if (unidadTituloEl) {
        unidadTituloEl.textContent = `${info.torre ? `Torre ${info.torre} · ` : ''}Suite ${info.suite} · Piso ${info.piso}`;
      }
      actualizarPanel();
    });
  }

  function volverAPlanta() {
    if (!seleccion.enPlanta) return;
    seleccion.enUnidad = false;
    transicionarEscenario(() => {
      mostrarVista('planta');
      dibujarPlanta();
      actualizarPanel();
    });
  }

  function resaltarTipologia(idTipo) {
    const torreActual = seleccion.torre || 1;
    const torreObj = tieneTipologias(obtenerConfigTorre(data, torreActual)) ? torreActual : 1;
    const pisoObj = buscarNivel(torreObj, seleccion.piso)?.tipo === 'residencial' ? seleccion.piso : 12;
    abrirPlanta(torreObj, pisoObj, idTipo);
    heroEl.scrollIntoView({ behavior: 'smooth' });
  }

  const panel = createFachadaPanel({
    containerEl: panelEl,
    data,
    actions: {
      onSwitchTower: cambiarTorre,
      onStep: recorrer,
      onSelectUnit: seleccionarUnidad,
      onQuote: (info) => callbacks.onQuote && callbacks.onQuote(info),
      onViewUnit: (info) => callbacks.onViewUnit && callbacks.onViewUnit(info),
      onOpenFloorPlan: () => abrirPlanta(seleccion.torre, seleccion.piso),
      onBackFacade: volverFachada,
      onOpenAmenity: (idNivel) => callbacks.onOpenAmenity && callbacks.onOpenAmenity(idNivel),
      onOpenLightbox: (src, title) => callbacks.abrirLightbox && callbacks.abrirLightbox(src, title),
      onConsult: (texto) => callbacks.onConsult && callbacks.onConsult(texto)
    }
  });

  data.pisosFachada.filter((nivel) => nivel.pts).forEach((nivel) => {
    const poly = document.createElementNS(SVG_NS, 'polygon');
    poly.setAttribute('points', puntos(nivel));
    poly.setAttribute('class', 'fachada-piso');
    poly.setAttribute('data-id', nivel.id);
    poly.setAttribute('data-tipo', nivel.tipo);
    poly.setAttribute('data-torre', nivel.torre ? String(nivel.torre) : '');
    poly.setAttribute('data-piso', String(nivel.piso));
    poly.setAttribute('tabindex', '0');
    poly.setAttribute('role', 'button');
    poly.setAttribute('aria-label', textoDeNivel(nivel));

    poly.addEventListener('pointerenter', () => apuntar(nivel));
    poly.addEventListener('pointerleave', () => apuntar(null));
    poly.addEventListener('focus', () => apuntar(nivel));
    poly.addEventListener('blur', () => apuntar(null));
    poly.addEventListener('click', () => seleccionarNivelPorId(nivel.id));
    poly.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        seleccionarNivelPorId(nivel.id);
      }
      if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') {
        ev.preventDefault();
        const destino = vecino(nivel, ev.key === 'ArrowUp' ? 1 : -1);
        if (destino) enfocarConTeclado(destino);
      }
    });

    poligonosPorId.set(nivel.id, poly);
    svgEl.appendChild(poly);
  });

  const sotanos = enlazarSotanos({
    boton: document.getElementById('fachada-sotanos'),
    nivel: data.pisosFachada.find((nivel) => nivel.tipo === 'sotano'),
    alApuntar: apuntar,
    alSeleccionar: seleccionarNivelPorId,
    alSubir: (nivel) => {
      const destino = vecino(nivel, 1);
      if (destino) enfocarConTeclado(destino);
    }
  });

  if (btnVolverFachada) btnVolverFachada.addEventListener('click', volverFachada);
  if (btnVolverPlanta) btnVolverPlanta.addEventListener('click', volverAPlanta);
  if (btnCerrarPanel) btnCerrarPanel.addEventListener('click', cerrarPanel);
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && seleccion.id !== null) cerrarPanel();
  });

  return { seleccionarNivelPorId, abrirPlanta, resaltarTipologia, mostrarInfoUnidad, cerrarPanel };
}
