// Explorador de Tipologías y Unidades (A, A1, B, C, D, E, F, G) estilo Ika Beach

export function InicializarUnidades(datos, callbacks) {
  const banner = document.getElementById('banner-unidad-elegida');
  const textoUnidad = document.getElementById('texto-unidad-elegida');
  const btnLimpiar = document.getElementById('btn-limpiar-unidad');
  const titulo = document.getElementById('titulo-unidades');
  const subtitulo = document.getElementById('uni-subtitulo');
  const listaEspacios = document.getElementById('uni-lista-espacios');
  const areaConstruida = document.getElementById('uni-area-construida');
  const areaPrivada = document.getElementById('uni-area-privada');
  const areaTerraza = document.getElementById('uni-area-terraza');
  const btnCotizarTipo = document.getElementById('btn-cotizar-tipo');
  const btnVerEnPlanta = document.getElementById('btn-ver-en-planta');
  const btnVistaPlano = document.getElementById('btn-vista-plano');
  const btnVistaRenders = document.getElementById('btn-vista-renders');
  const imgPrincipal = document.getElementById('uni-imagen-principal');
  const miniaturas = document.getElementById('uni-miniaturas');
  const barraTipos = document.getElementById('uni-barra-tipos');

  let tipoActual = datos.tipologias[0];
  let modoVisor = 'plano'; // 'plano' | 'renders'
  let unidadActiva = null;

  function renderizarPestanas() {
    barraTipos.innerHTML = '';
    datos.tipologias.forEach((t) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      btn.className = `btn-tab-tipo ${t.id === tipoActual.id ? 'activo' : ''}`;
      btn.setAttribute('aria-selected', String(t.id === tipoActual.id));
      btn.setAttribute('data-etiqueta', t.etiquetaCorta);
      btn.textContent = t.id;
      btn.addEventListener('click', () => {
        unidadActiva = null;
        banner.hidden = true;
        seleccionarTipologia(t.id);
      });
      barraTipos.appendChild(btn);
    });
  }

  function actualizarVisorImagen() {
    btnVistaPlano.classList.toggle('activo', modoVisor === 'plano');
    btnVistaRenders.classList.toggle('activo', modoVisor === 'renders');

    if (modoVisor === 'plano') {
      miniaturas.hidden = true;
      imgPrincipal.src = tipoActual.plano;
      imgPrincipal.alt = `Plano arquitectónico ${tipoActual.titulo}`;
    } else {
      miniaturas.hidden = false;
      miniaturas.innerHTML = '';
      const listaRenders = tipoActual.renders || [];
      if (listaRenders.length > 0) {
        imgPrincipal.src = listaRenders[0];
        imgPrincipal.alt = `Render interior ${tipoActual.titulo}`;
      }
      listaRenders.forEach((ruta, idx) => {
        const th = document.createElement('button');
        th.type = 'button';
        th.className = `uni-thumb ${idx === 0 ? 'activo' : ''}`;
        th.innerHTML = `<img src="${ruta}" alt="Vista interior ${idx + 1}" loading="lazy">`;
        th.addEventListener('click', () => {
          imgPrincipal.src = ruta;
          miniaturas.querySelectorAll('.uni-thumb').forEach((b) => b.classList.toggle('activo', b === th));
        });
        miniaturas.appendChild(th);
      });
    }
  }

  function seleccionarTipologia(idTipo) {
    const encontrada = datos.tipologias.find((t) => t.id === idTipo);
    if (!encontrada) return;
    tipoActual = encontrada;

    titulo.textContent = tipoActual.titulo;
    subtitulo.textContent = tipoActual.subtitulo;
    listaEspacios.innerHTML = tipoActual.espacios.map((esp) => `<li>${esp}</li>`).join('');
    areaConstruida.textContent = `${tipoActual.areaConstruida} M²`;
    areaPrivada.textContent = `${tipoActual.areaPrivada} M²`;
    areaTerraza.textContent = `${tipoActual.areaTerraza} M²`;

    const prefijoTorre = unidadActiva && unidadActiva.torre ? `Torre ${unidadActiva.torre} · ` : '';
    const etiquetaInteres = unidadActiva
      ? `${prefijoTorre}Apto ${unidadActiva.numero} (Piso ${unidadActiva.piso} · ${tipoActual.titulo})`
      : `${tipoActual.titulo} (${tipoActual.subtitulo})`;

    btnCotizarTipo.textContent = unidadActiva
      ? `Cotizar Apto ${unidadActiva.numero}`
      : `Cotizar Tipo ${tipoActual.id}`;

    if (callbacks.alCambiarContextoInteres) {
      callbacks.alCambiarContextoInteres(etiquetaInteres);
    }

    renderizarPestanas();
    actualizarVisorImagen();
  }

  btnVistaPlano.addEventListener('click', () => {
    modoVisor = 'plano';
    actualizarVisorImagen();
  });

  btnVistaRenders.addEventListener('click', () => {
    modoVisor = 'renders';
    actualizarVisorImagen();
  });

  imgPrincipal.parentElement.style.cursor = 'zoom-in';
  imgPrincipal.parentElement.addEventListener('click', () => {
    if (callbacks.abrirLightbox) {
      callbacks.abrirLightbox(imgPrincipal.src, `${tipoActual.titulo} · ${tipoActual.subtitulo}`);
    }
  });

  btnVerEnPlanta.addEventListener('click', () => {
    if (callbacks.verTipologiaEnPlanta) {
      callbacks.verTipologiaEnPlanta(tipoActual.id);
    }
  });

  btnLimpiar.addEventListener('click', () => {
    unidadActiva = null;
    banner.hidden = true;
    seleccionarTipologia(tipoActual.id);
  });

  seleccionarTipologia(datos.tipologias[0].id);

  return {
    mostrarUnidadEspecifica(infoUnidad) {
      unidadActiva = infoUnidad;
      modoVisor = 'plano';
      banner.hidden = false;
      textoUnidad.textContent = `${infoUnidad.torre ? `Torre ${infoUnidad.torre} · ` : ''}Apto ${infoUnidad.numero} · Piso ${infoUnidad.piso} (${infoUnidad.estadoTexto})`;
      seleccionarTipologia(infoUnidad.tipologia.id);
      document.getElementById('unidades').scrollIntoView({ behavior: 'smooth' });
    }
  };
}
