import { escaparHtml, rutaSegura } from './texto-seguro.js?v=20261205n';

export function InicializarUnidades(datos, callbacks) {
  const titulo = document.getElementById('titulo-unidades');
  const subtitulo = document.getElementById('uni-subtitulo');
  const listaEspacios = document.getElementById('uni-lista-espacios');
  const areaConstruida = document.getElementById('uni-area-construida');
  const areaPrivada = document.getElementById('uni-area-privada');
  const areaTerraza = document.getElementById('uni-area-terraza');
  const btnCotizarTipo = document.getElementById('btn-cotizar-tipo');
  const btnVistaPlano = document.getElementById('btn-vista-plano');
  const btnVistaRenders = document.getElementById('btn-vista-renders');
  const imgPrincipal = document.getElementById('uni-imagen-principal');
  const miniaturas = document.getElementById('uni-miniaturas');
  const barraTipos = document.getElementById('uni-barra-tipos');

  let tipoActual = datos.tipologias[0];
  let modoVisor = 'plano';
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
      imgPrincipal.src = rutaSegura(tipoActual.plano);
      imgPrincipal.alt = `Plano arquitectónico ${tipoActual.titulo}`;
    } else {
      miniaturas.hidden = false;
      miniaturas.innerHTML = '';
      const listaRenders = tipoActual.renders || [];
      if (listaRenders.length > 0) {
        imgPrincipal.src = rutaSegura(listaRenders[0]);
        imgPrincipal.alt = `Render interior ${tipoActual.titulo}`;
      }
      listaRenders.forEach((ruta, idx) => {
        const rutaLimpia = rutaSegura(ruta);
        const th = document.createElement('button');
        th.type = 'button';
        th.className = `uni-thumb ${idx === 0 ? 'activo' : ''}`;
        th.innerHTML = `<img src="${escaparHtml(rutaLimpia)}" alt="Vista interior ${idx + 1}" loading="lazy">`;
        th.addEventListener('click', () => {
          imgPrincipal.src = rutaLimpia;
          miniaturas.querySelectorAll('.uni-thumb').forEach((b) => b.classList.toggle('activo', b === th));
        });
        miniaturas.appendChild(th);
      });
    }
  }

  function seleccionarTipologia(idTipo, notificar = true) {
    const encontrada = datos.tipologias.find((t) => t.id === idTipo);
    if (!encontrada) return;
    tipoActual = encontrada;

    titulo.textContent = tipoActual.titulo;
    subtitulo.textContent = tipoActual.subtitulo;
    listaEspacios.innerHTML = tipoActual.espacios.map((esp) => `<li>${escaparHtml(esp)}</li>`).join('');
    areaConstruida.textContent = `${tipoActual.areaConstruida} m²`;
    areaPrivada.textContent = `${tipoActual.areaPrivada} m²`;
    areaTerraza.textContent = `${tipoActual.areaTerraza} m²`;

    const prefijoTorre = unidadActiva && unidadActiva.torre ? `Torre ${unidadActiva.torre} · ` : '';
    const etiquetaInteres = unidadActiva
      ? `${prefijoTorre}Suite ${unidadActiva.suite} (Piso ${unidadActiva.piso} · ${tipoActual.titulo})`
      : `${tipoActual.titulo} (${tipoActual.subtitulo})`;

    btnCotizarTipo.textContent = unidadActiva
      ? `Cotizar suite ${unidadActiva.suite}`
      : `Cotizar tipo ${tipoActual.id}`;

    if (notificar && callbacks.alCambiarContextoInteres) {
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

  seleccionarTipologia(datos.tipologias[0].id, false);

  return {
    mostrarUnidadEspecifica(infoUnidad) {
      unidadActiva = infoUnidad;
      modoVisor = 'plano';
      if (infoUnidad.tipologia) {
        seleccionarTipologia(infoUnidad.tipologia.id);
      } else {
        btnCotizarTipo.textContent = `Cotizar suite ${infoUnidad.suite}`;
        if (callbacks.alCambiarContextoInteres) {
          callbacks.alCambiarContextoInteres(`Torre ${infoUnidad.torre} · Suite ${infoUnidad.suite} · Piso ${infoUnidad.piso} (Tipología por confirmar)`);
        }
      }
    }
  };
}
