import { nombrePiso, numeroSuite, obtenerConfigTorre, obtenerPlantilla } from './unidades-torre.js?v=20261205g';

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
          <button type="button" class="fp-torre-btn${nivel.torre === num ? ' activo' : ''}" data-action="tower" data-torre="${num}" aria-pressed="${nivel.torre === num}">Torre ${num}</button>`).join('')}
        </div>`
      : '';

    return `
      <div class="fp-cabeza">
        <p class="fp-eyebrow">${antetitulo}</p>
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
    const detalleTipo = tipo
      ? `<p class="fp-ficha-tipo">${tipo.titulo} · ${tipo.alcobas} ${tipo.alcobas === 1 ? 'alcoba' : 'alcobas'}</p>
        <dl class="fp-areas">
          <div><dt>Construida</dt><dd>${tipo.areaConstruida} m²</dd></div>
          <div><dt>Privada</dt><dd>${tipo.areaPrivada} m²</dd></div>
          <div><dt>Balcón</dt><dd>${tipo.areaTerraza} m²</dd></div>
        </dl>`
      : `<p class="fp-ficha-tipo">Tipología y áreas de la Torre ${info.torre} en actualización.</p>`;

    const detalleLockOff = info.lockOff
      ? `<p class="fp-lockoff"><strong>${lockOff.titulo}</strong>${lockOff.descripcion}</p>`
      : '';

    const accionPrincipal = estaVendido
      ? ''
      : `<button type="button" class="fp-btn primario" data-action="quote" data-sufijo="${sufijo}">${tipo ? `Cotizar suite ${info.suite}` : 'Solicitar información'}</button>`;

    const accionFicha = tipo
      ? `<button type="button" class="fp-btn secundario" data-action="view-unit" data-sufijo="${sufijo}">Ver la suite</button>`
      : '';

    return `
      <div class="fp-ficha">
        <div class="fp-ficha-cab">
          <span class="fp-ficha-num">Torre ${info.torre} · Suite ${info.suite} · Piso ${info.piso}</span>
          <span class="fp-estado ${info.estado}">${info.estadoTexto}</span>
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
      const descripcion = `Suite ${suite}, ${etiquetasEstado[est]}${u.lockOff ? ', lock off' : ''}`;
      return `<button type="button" class="${clases}" data-action="unit" data-sufijo="${u.sufijo}" title="${descripcion}" aria-label="${descripcion}">${suite}</button>`;
    }).join('');

    const leyendaLockOff = estadoActual.plantilla.some((u) => u.lockOff)
      ? `<p class="fp-leyenda"><span class="fp-marca-lock" aria-hidden="true"></span>${lockOff.titulo}</p>`
      : '';

    const btnVista = enPlanta
      ? '<button type="button" class="fp-btn secundario" data-action="back-facade">Volver a la fachada</button>'
      : config?.planta
        ? `<button type="button" class="fp-btn primario" data-action="floor-plan" data-piso="${nivel.piso}">Ver planta del piso</button>`
        : '<button type="button" class="fp-btn secundario" disabled>Planta en actualización</button>';

    const notaPiso = config?.notasPorPiso?.[String(nivel.piso)];
    const notas = [notaPiso, config?.nota].filter(Boolean).map((nota) => `<p class="fp-nota">${nota}</p>`).join('');

    containerEl.innerHTML = `
      ${cabecera(nivel, navegacion, 'Nivel residencial')}
      <h1 class="fp-titulo" id="hero-titulo">Torre ${nivel.torre} · ${nombrePiso(nivel)}</h1>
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
    const amenidades = (zona?.amenidades || []).map((item) => `<li>${item}</li>`).join('');
    const thumbs = (zona ? zona.items.slice(0, 4) : []).map((it) => `
      <button type="button" class="fp-thumb" data-action="lightbox" data-src="${it.imagen}" data-title="${it.titulo}">
        <img src="${it.imagen}" alt="${it.titulo}" loading="lazy">
        <span>${it.titulo}</span>
      </button>`).join('');

    containerEl.innerHTML = `
      ${cabecera(nivel, navegacion, `Zonas comunes · ${nombrePiso(nivel)}`)}
      <h1 class="fp-titulo" id="hero-titulo">${zona ? zona.nombre : nivel.etiqueta}</h1>
      <p class="fp-texto">${zona ? zona.descripcion : nivel.resumen}</p>
      ${amenidades ? `<ul class="fp-amenidades">${amenidades}</ul>` : ''}
      <div class="fp-galeria">${thumbs}</div>
      <div class="fp-acciones">
        <button type="button" class="fp-btn primario" data-action="amenity" data-nivel="${nivel.nivelAmenidad}">Ver zonas comunes</button>
      </div>`;
  }

  function renderPlataforma(nivel, navegacion) {
    estadoActual.nivel = nivel;
    estadoActual.plantilla = [];
    const cifras = (nivel.cifras || []).map((cifra) => `
      <div><dt>${cifra.texto}</dt><dd>${cifra.valor}</dd></div>`).join('');
    const consulta = nivel.consulta
      ? `<div class="fp-acciones"><button type="button" class="fp-btn primario" data-action="consult" data-texto="${nivel.consulta}">Consultar locales</button></div>`
      : '';

    containerEl.innerHTML = `
      ${cabecera(nivel, navegacion, nivel.antetitulo || nombrePiso(nivel))}
      <h1 class="fp-titulo" id="hero-titulo">${nivel.titulo || nivel.etiqueta}</h1>
      <p class="fp-texto">${nivel.resumen || ''}</p>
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
