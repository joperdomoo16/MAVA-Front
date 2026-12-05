import { nombrePiso, numeroSuite, obtenerConfigTorre, obtenerPlantilla } from './unidades-torre.js?v=20261205u';
import { escaparHtml, rutaSegura } from './texto-seguro.js?v=20261205u';

const etiquetasEstado = {
  disponible: 'Disponible',
  opcionado: 'Opcionado',
  vendido: 'Vendido'
};

const flechaArriba = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 10.5 8 5.5l5 5"/></svg>';
const flechaAbajo = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 5.5 8 10.5l5-5"/></svg>';

export function createFachadaPanel({ containerEl, data, actions }) {
  const tiposPorId = new Map(data.tipologias.map((t) => [t.id, t]));
  const zonasPorId = new Map(data.zonasComunes.niveles.map((z) => [z.id, z]));
  const estadoActual = { nivel: null, estados: {}, plantilla: [] };
  const lockOff = data.lockOff || { titulo: 'Suite lock off', descripcion: '' };

  const notaLegal = data.datosDeReferencia
    ? '<p class="fp-nota">Disponibilidad y áreas de referencia sujetas a validación con ficha técnica vigente.</p>'
    : '';

  function cabecera(nivel, navegacion, antetitulo) {
    const torres = navegacion.torres.length > 1
      ? `<div class="fp-torres" role="group" aria-label="Cambiar de torre">${navegacion.torres.map((num) => `
          <button type="button" class="fp-torre-btn${nivel.torre === num ? ' activo' : ''}" data-action="tower" data-torre="${escaparHtml(num)}" aria-pressed="${nivel.torre === num}">Torre ${escaparHtml(num)}</button>`).join('')}
        </div>`
      : '';

    return `
      <div class="fp-cabeza">
        <p class="fp-eyebrow">${escaparHtml(antetitulo)}</p>
        <div class="fp-pasos" role="group" aria-label="Recorrer niveles">
          <button type="button" class="fp-paso" data-action="step" data-dir="1" aria-label="Nivel superior"${navegacion.arriba ? '' : ' disabled'}>${flechaArriba}</button>
          <button type="button" class="fp-paso" data-action="step" data-dir="-1" aria-label="Nivel inferior"${navegacion.abajo ? '' : ' disabled'}>${flechaAbajo}</button>
        </div>
      </div>
      ${torres}`;
  }

  function obtenerUnidad(sufijo) {
    const plantilla = estadoActual.plantilla.find((u) => u.sufijo === sufijo);
    if (!plantilla) return null;
    const suite = numeroSuite(estadoActual.nivel.piso, sufijo);
    const estado = estadoActual.estados[suite] || 'disponible';
    return {
      suite,
      torre: estadoActual.nivel.torre,
      piso: estadoActual.nivel.piso,
      estado,
      estadoTexto: etiquetasEstado[estado],
      lockOff: Boolean(plantilla.lockOff),
      tipologia: plantilla.tipo ? tiposPorId.get(plantilla.tipo) : null
    };
  }

  function contarUnidades() {
    const conteo = { total: estadoActual.plantilla.length, disponible: 0, opcionado: 0, vendido: 0 };
    estadoActual.plantilla.forEach((u) => {
      const est = estadoActual.estados[numeroSuite(estadoActual.nivel.piso, u.sufijo)] || 'disponible';
      conteo[est] += 1;
    });
    return conteo;
  }

  function renderFichaUnidad(sufijo) {
    const info = obtenerUnidad(sufijo);
    if (!info) return '';
    const tipo = info.tipologia;
    const estaVendido = info.estado === 'vendido';
    const suite = escaparHtml(info.suite);
    const sufijoSeguro = escaparHtml(sufijo);
    const detalleTipo = tipo
      ? `<p class="fp-ficha-tipo">${escaparHtml(tipo.titulo)} · ${escaparHtml(tipo.alcobas)} ${tipo.alcobas === 1 ? 'alcoba' : 'alcobas'}</p>
        <dl class="fp-areas">
          <div><dt>Construida</dt><dd>${escaparHtml(tipo.areaConstruida)} m²</dd></div>
          <div><dt>Privada</dt><dd>${escaparHtml(tipo.areaPrivada)} m²</dd></div>
          <div><dt>Balcón</dt><dd>${escaparHtml(tipo.areaTerraza)} m²</dd></div>
        </dl>`
      : `<p class="fp-ficha-tipo">Tipología y áreas de la Torre ${escaparHtml(info.torre)} en actualización.</p>`;

    const detalleLockOff = info.lockOff
      ? `<p class="fp-lockoff"><strong>${escaparHtml(lockOff.titulo)}</strong>${escaparHtml(lockOff.descripcion)}</p>`
      : '';

    const accionPrincipal = estaVendido
      ? ''
      : `<button type="button" class="fp-btn primario" data-action="quote" data-sufijo="${sufijoSeguro}">${tipo ? `Cotizar suite ${suite}` : 'Solicitar información'}</button>`;

    const accionFicha = tipo
      ? `<button type="button" class="fp-btn secundario" data-action="view-unit" data-sufijo="${sufijoSeguro}">Ver la suite</button>`
      : '';

    return `
      <div class="fp-ficha">
        <div class="fp-ficha-cab">
          <span class="fp-ficha-num">Torre ${escaparHtml(info.torre)} · Suite ${suite} · Piso ${escaparHtml(info.piso)}</span>
          <span class="fp-estado ${escaparHtml(info.estado)}">${escaparHtml(info.estadoTexto)}</span>
        </div>
        ${detalleLockOff}
        ${detalleTipo}
        <div class="fp-acciones">${accionPrincipal}${accionFicha}</div>
      </div>`;
  }

  function renderPiso(nivel, estados, sufijoActivo, enPlanta, navegacion) {
    estadoActual.nivel = nivel;
    estadoActual.estados = estados;
    estadoActual.plantilla = obtenerPlantilla(data, nivel.torre);
    const config = obtenerConfigTorre(data, nivel.torre);
    const c = contarUnidades();

    const chipsHtml = estadoActual.plantilla.map((u) => {
      const suite = numeroSuite(nivel.piso, u.sufijo);
      const est = estados[suite] || 'disponible';
      const clases = `fp-chip ${est}${sufijoActivo === u.sufijo ? ' activo' : ''}${u.lockOff ? ' lock-off' : ''}`;
      const descripcion = escaparHtml(`Suite ${suite}, ${etiquetasEstado[est]}${u.lockOff ? ', lock off' : ''}`);
      return `<button type="button" class="${escaparHtml(clases)}" data-action="unit" data-sufijo="${escaparHtml(u.sufijo)}" title="${descripcion}" aria-label="${descripcion}">${escaparHtml(suite)}</button>`;
    }).join('');

    const leyendaLockOff = estadoActual.plantilla.some((u) => u.lockOff)
      ? `<p class="fp-leyenda"><span class="fp-marca-lock" aria-hidden="true"></span>${escaparHtml(lockOff.titulo)}</p>`
      : '';

    const btnVista = enPlanta
      ? '<button type="button" class="fp-btn secundario" data-action="back-facade">Volver a la fachada</button>'
      : config?.planta
        ? `<button type="button" class="fp-btn primario" data-action="floor-plan" data-piso="${escaparHtml(nivel.piso)}">Ver planta del piso</button>`
        : '<button type="button" class="fp-btn secundario" disabled>Planta en actualización</button>';

    const notaPiso = config?.notasPorPiso?.[String(nivel.piso)];
    const notas = [notaPiso, config?.nota].filter(Boolean).map((nota) => `<p class="fp-nota">${escaparHtml(nota)}</p>`).join('');

    containerEl.innerHTML = `
      ${cabecera(nivel, navegacion, 'Nivel residencial')}
      <h2 class="fp-titulo" id="hero-titulo">Torre ${escaparHtml(nivel.torre)} · ${escaparHtml(nombrePiso(nivel))}</h2>
      <p class="fp-subtitulo">${c.disponible} de ${c.total} suites disponibles · ${c.opcionado} opcionadas</p>
      <div class="fp-barra">
        <span class="disponible" style="flex:${c.disponible}"></span>
        <span class="opcionado" style="flex:${c.opcionado}"></span>
        <span class="vendido" style="flex:${c.vendido}"></span>
      </div>
      <div class="fp-chips">${chipsHtml}</div>
      ${leyendaLockOff}
      ${sufijoActivo ? renderFichaUnidad(sufijoActivo) : '<p class="fp-texto">Selecciona una unidad para ver sus áreas o abre la planta arquitectónica del piso.</p>'}
      <div class="fp-acciones">${btnVista}</div>
      ${notas}${notaLegal}`;
  }

  function renderAmenidad(nivel, navegacion) {
    estadoActual.nivel = nivel;
    estadoActual.plantilla = [];
    const zona = zonasPorId.get(nivel.nivelAmenidad);
    const amenidades = (zona?.amenidades || []).map((item) => `<li>${escaparHtml(item)}</li>`).join('');
    const thumbs = (zona ? zona.items.slice(0, 4) : []).map((it) => {
      const ruta = escaparHtml(rutaSegura(it.imagen));
      const titulo = escaparHtml(it.titulo);
      return `
      <button type="button" class="fp-thumb" data-action="lightbox" data-src="${ruta}" data-title="${titulo}">
        <img src="${ruta}" alt="${titulo}" loading="lazy">
        <span>${titulo}</span>
      </button>`;
    }).join('');

    containerEl.innerHTML = `
      ${cabecera(nivel, navegacion, `Zonas comunes · ${nombrePiso(nivel)}`)}
      <h2 class="fp-titulo" id="hero-titulo">${escaparHtml(zona ? zona.nombre : nivel.etiqueta)}</h2>
      <p class="fp-texto">${escaparHtml(zona ? zona.descripcion : nivel.resumen)}</p>
      ${amenidades ? `<ul class="fp-amenidades">${amenidades}</ul>` : ''}
      <div class="fp-galeria">${thumbs}</div>
      <div class="fp-acciones">
        <button type="button" class="fp-btn primario" data-action="amenity" data-nivel="${escaparHtml(nivel.nivelAmenidad)}">Ver zonas comunes</button>
      </div>`;
  }

  function renderPlataforma(nivel, navegacion) {
    estadoActual.nivel = nivel;
    estadoActual.plantilla = [];
    const cifras = (nivel.cifras || []).map((cifra) => `
      <div><dt>${escaparHtml(cifra.texto)}</dt><dd>${escaparHtml(cifra.valor)}</dd></div>`).join('');
    const consulta = nivel.consulta
      ? `<div class="fp-acciones"><button type="button" class="fp-btn primario" data-action="consult" data-texto="${escaparHtml(nivel.consulta)}">Consultar locales</button></div>`
      : '';

    containerEl.innerHTML = `
      ${cabecera(nivel, navegacion, nivel.antetitulo || nombrePiso(nivel))}
      <h2 class="fp-titulo" id="hero-titulo">${escaparHtml(nivel.titulo || nivel.etiqueta)}</h2>
      <p class="fp-texto">${escaparHtml(nivel.resumen)}</p>
      <dl class="fp-cifras">${cifras}</dl>
      ${consulta}${notaLegal}`;
  }

  containerEl.addEventListener('click', (ev) => {
    const trigger = ev.target.closest('[data-action]');
    if (!trigger || trigger.disabled) return;
    const { action, sufijo, piso, torre, nivel, src, title, dir, texto } = trigger.dataset;
    if (action === 'tower') actions.onSwitchTower(Number(torre));
    if (action === 'step') actions.onStep(Number(dir));
    if (action === 'unit') actions.onSelectUnit(sufijo);
    if (action === 'quote') {
      const info = obtenerUnidad(sufijo);
      if (info) actions.onQuote(info);
    }
    if (action === 'view-unit') {
      const info = obtenerUnidad(sufijo);
      if (info) actions.onViewUnit(info);
    }
    if (action === 'floor-plan') actions.onOpenFloorPlan(Number(piso));
    if (action === 'back-facade') actions.onBackFacade();
    if (action === 'amenity') actions.onOpenAmenity(nivel);
    if (action === 'lightbox') actions.onOpenLightbox(src, title);
    if (action === 'consult') actions.onConsult(texto);
  });

  return { renderPiso, renderAmenidad, renderPlataforma };
}
