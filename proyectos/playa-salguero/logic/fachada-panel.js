const etiquetasEstado = {
  disponible: 'Disponible',
  opcionado: 'Opcionado',
  vendido: 'Vendido'
};

export function createFachadaPanel({ containerEl, data, actions }) {
  const tiposPorId = new Map(data.tipologias.map((t) => [t.id, t]));
  const zonasPorId = new Map(data.zonasComunes.niveles.map((z) => [z.id, z]));
  const estadoActual = { nivel: null, estados: {} };

  const notaLegal = data.datosDeReferencia
    ? '<p class="fp-nota">Disponibilidad y áreas de referencia sujetas a validación con ficha técnica vigente.</p>'
    : '';

  function obtenerUnidad(sufijo) {
    const plantilla = data.plantillaUnidades.find((u) => u.sufijo === sufijo);
    const numero = `${estadoActual.nivel.piso}${sufijo}`;
    const estado = estadoActual.estados[numero] || 'disponible';
    return {
      numero,
      torre: estadoActual.nivel.torre,
      piso: estadoActual.nivel.piso,
      estado,
      estadoTexto: etiquetasEstado[estado],
      tipologia: tiposPorId.get(plantilla.tipo)
    };
  }

  function contarUnidades(piso, estados) {
    const conteo = { total: data.plantillaUnidades.length, disponible: 0, opcionado: 0, vendido: 0 };
    data.plantillaUnidades.forEach((u) => {
      const est = estados[`${piso}${u.sufijo}`] || 'disponible';
      conteo[est] += 1;
    });
    return conteo;
  }

  function renderFichaUnidad(sufijo) {
    const info = obtenerUnidad(sufijo);
    const tipo = info.tipologia;
    const estaVendido = info.estado === 'vendido';
    return `
      <div class="fp-ficha">
        <div class="fp-ficha-cab">
          <span class="fp-ficha-num">Torre ${info.torre} · Apto ${info.numero}</span>
          <span class="fp-estado ${info.estado}">${info.estadoTexto}</span>
        </div>
        <p class="fp-ficha-tipo">${tipo.titulo} · ${tipo.alcobas} ${tipo.alcobas === 1 ? 'alcoba' : 'alcobas'}</p>
        <dl class="fp-areas">
          <div><dt>Construida</dt><dd>${tipo.areaConstruida} m²</dd></div>
          <div><dt>Privada</dt><dd>${tipo.areaPrivada} m²</dd></div>
          <div><dt>Terraza</dt><dd>${tipo.areaTerraza} m²</dd></div>
        </dl>
        <div class="fp-acciones">
          ${estaVendido ? '' : `<button type="button" class="fp-btn primario" data-action="quote" data-sufijo="${sufijo}">Cotizar Apto ${info.numero}</button>`}
          <button type="button" class="fp-btn secundario" data-action="view-unit" data-sufijo="${sufijo}">Ficha y renders</button>
        </div>
      </div>`;
  }

  function renderPiso(nivel, estados, sufijoActivo, enPlanta = false) {
    estadoActual.nivel = nivel;
    estadoActual.estados = estados;
    const c = contarUnidades(nivel.piso, estados);
    const chipsHtml = data.plantillaUnidades.map((u) => {
      const numero = `${nivel.piso}${u.sufijo}`;
      const est = estados[numero] || 'disponible';
      const claseActivo = sufijoActivo === u.sufijo ? ' activo' : '';
      return `<button type="button" class="fp-chip ${est}${claseActivo}" data-action="unit" data-sufijo="${u.sufijo}">${numero}</button>`;
    }).join('');

    const btnVista = enPlanta
      ? `<button type="button" class="fp-btn secundario" data-action="back-facade">← Volver a fachada</button>`
      : `<button type="button" class="fp-btn primario" data-action="floor-plan" data-piso="${nivel.piso}">Ver planta del piso</button>`;

    const selectorTorres = [2, 1].map((num) => `
      <button type="button" class="fp-torre-btn${nivel.torre === num ? ' activo' : ''}" data-action="tower" data-torre="${num}">Torre ${num}</button>
    `).join('');

    containerEl.innerHTML = `
      <p class="fp-eyebrow">Nivel Residencial</p>
      <div class="fp-torres" role="group" aria-label="Cambiar de torre">${selectorTorres}</div>
      <h1 class="fp-titulo" id="hero-titulo">Torre ${nivel.torre} · Piso ${nivel.piso}</h1>
      <p class="fp-subtitulo">${c.disponible} de ${c.total} disponibles · ${c.opcionado} opcionados</p>
      <div class="fp-barra">
        <span class="disponible" style="flex:${c.disponible}"></span>
        <span class="opcionado" style="flex:${c.opcionado}"></span>
        <span class="vendido" style="flex:${c.vendido}"></span>
      </div>
      <div class="fp-chips">${chipsHtml}</div>
      ${sufijoActivo ? renderFichaUnidad(sufijoActivo) : '<p class="fp-texto">Selecciona una unidad para ver sus áreas o abre la planta arquitectónica del piso.</p>'}
      <div class="fp-acciones">${btnVista}</div>
      ${notaLegal}`;
  }

  function renderAmenidad(nivel) {
    estadoActual.nivel = nivel;
    const zona = zonasPorId.get(nivel.nivelAmenidad);
    const thumbs = (zona ? zona.items.slice(0, 4) : []).map((it) => `
      <button type="button" class="fp-thumb" data-action="lightbox" data-src="${it.imagen}" data-title="${it.titulo}">
        <img src="${it.imagen}" alt="${it.titulo}" loading="lazy">
        <span>${it.titulo}</span>
      </button>`).join('');

    containerEl.innerHTML = `
      <p class="fp-eyebrow">Zonas Comunes · Piso ${nivel.piso}</p>
      <h1 class="fp-titulo" id="hero-titulo">${zona ? zona.nombre : nivel.etiqueta}</h1>
      <p class="fp-texto">${zona ? zona.descripcion : nivel.resumen}</p>
      <div class="fp-galeria">${thumbs}</div>
      <div class="fp-acciones">
        <button type="button" class="fp-btn primario" data-action="amenity" data-nivel="${nivel.nivelAmenidad}">Ver zonas comunes</button>
      </div>`;
  }

  containerEl.addEventListener('click', (ev) => {
    const trigger = ev.target.closest('[data-action]');
    if (!trigger) return;
    const { action, sufijo, piso, torre, nivel, src, title } = trigger.dataset;
    if (action === 'tower') actions.onSwitchTower(Number(torre));
    if (action === 'unit') actions.onSelectUnit(sufijo);
    if (action === 'quote') actions.onQuote(obtenerUnidad(sufijo));
    if (action === 'view-unit') actions.onViewUnit(obtenerUnidad(sufijo));
    if (action === 'floor-plan') actions.onOpenFloorPlan(Number(piso));
    if (action === 'back-facade') actions.onBackFacade();
    if (action === 'amenity') actions.onOpenAmenity(nivel);
    if (action === 'lightbox') actions.onOpenLightbox(src, title);
  });

  return { renderPiso, renderAmenidad };
}
