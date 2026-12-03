// Zonas comunes (3 niveles), Ubicación interactiva, Lightbox y Formulario Ley 1581 + WhatsApp

export function InicializarSecciones(datos, abrirLightbox) {
  // 1. Zonas Comunes por niveles
  const tabsZonas = document.getElementById('zonas-tabs-niveles');
  const descZona = document.getElementById('zonas-descripcion-nivel');
  const galeriaZonas = document.getElementById('zonas-galeria-grid');
  const btnAmpliarCorte = document.getElementById('btn-ampliar-corte');
  const imgCorte = document.querySelector('.zonas-isometrico-img img');

  let nivelActivo = datos.zonasComunes.niveles[0].id;

  function renderizarNivelZona(idNivel) {
    const nivel = datos.zonasComunes.niveles.find((n) => n.id === idNivel) || datos.zonasComunes.niveles[0];
    nivelActivo = nivel.id;

    tabsZonas.innerHTML = '';
    datos.zonasComunes.niveles.forEach((n) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn-nivel-zona ${n.id === nivelActivo ? 'activo' : ''}`;
      btn.textContent = n.nombre;
      btn.addEventListener('click', () => renderizarNivelZona(n.id));
      tabsZonas.appendChild(btn);
    });

    descZona.textContent = nivel.descripcion;
    galeriaZonas.innerHTML = '';

    nivel.items.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'zona-card';
      card.innerHTML = `
        <div class="zona-card-img">
          <img src="${item.imagen}" alt="${item.titulo} - MAVA Playa Salguero" loading="lazy">
        </div>
        <div class="zona-card-pie">
          <strong>${item.titulo}</strong>
          <span>${item.categoria}</span>
        </div>
      `;
      card.addEventListener('click', () => abrirLightbox(item.imagen, `${item.titulo} · ${nivel.nombre}`));
      galeriaZonas.appendChild(card);
    });
  }

  renderizarNivelZona(nivelActivo);

  const abrirCorte = () => abrirLightbox(datos.zonasComunes.corteIsometrico, 'Corte 3D Isométrico · Terraza Rooftop Piso 23');
  if (btnAmpliarCorte) btnAmpliarCorte.addEventListener('click', abrirCorte);
  if (imgCorte) {
    imgCorte.style.cursor = 'zoom-in';
    imgCorte.addEventListener('click', abrirCorte);
  }

  // 2. Ubicación y Cercanías
  const listaCercanias = document.getElementById('cercanias-lista');
  const visorUbi = document.getElementById('ubicacion-visor');
  const botonesUbi = document.querySelectorAll('#ubicacion-selector-medios [data-src]');

  listaCercanias.innerHTML = datos.ubicacion.cercanias
    .map(
      (c) => `
      <div class="cercania-item">
        <span>${c.lugar}</span>
        <strong>${c.tiempo}</strong>
      </div>
    `
    )
    .join('');

  botonesUbi.forEach((btn) => {
    btn.addEventListener('click', () => {
      botonesUbi.forEach((b) => b.classList.toggle('activo', b === btn));
      const tipo = btn.dataset.tipo;
      const src = btn.dataset.src;
      if (tipo === 'video') {
        visorUbi.innerHTML = `<video src="${src}" autoplay muted loop playsinline poster="assets/img/entorno-playa-1.webp"></video>`;
      } else {
        visorUbi.innerHTML = `<img src="${src}" alt="${btn.textContent}" style="cursor:zoom-in;">`;
        visorUbi.querySelector('img').addEventListener('click', () => abrirLightbox(src, btn.textContent));
      }
    });
  });

  // 3. Formulario Ley 1581 + Sincronización con WhatsApp
  const form = document.getElementById('form-contacto');
  const campoInteres = document.getElementById('campo-interes');
  const btnFormWa = document.getElementById('btn-form-whatsapp');
  const waFlotante = document.getElementById('wa-flotante');
  const msgExito = document.getElementById('mensaje-exito-form');
  const notaLegal = document.getElementById('nota-legal-pie');

  if (notaLegal && datos.proyecto.notaLegal) {
    notaLegal.textContent = datos.proyecto.notaLegal;
  }

  function construirUrlWhatsApp(detalleInteres) {
    const num = datos.proyecto.whatsapp;
    const texto = `Hola, deseo información comercial de *MAVA Playa Salguero* (Santa Marta). Mi interés es: *${detalleInteres}*.`;
    return `https://wa.me/${num}?text=${encodeURIComponent(texto)}`;
  }

  function actualizarInteres(textoInteres) {
    const valor = `MAVA Playa Salguero · ${textoInteres}`;
    campoInteres.value = valor;
    const urlWa = construirUrlWhatsApp(textoInteres);
    waFlotante.href = urlWa;
    btnFormWa.href = urlWa;
  }

  actualizarInteres('Información general');

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const nombre = document.getElementById('campo-nombre').value.trim();
    const telLimpio = document.getElementById('campo-telefono').value.replace(/\D/g, '');
    const correo = document.getElementById('campo-correo').value.trim();
    const autorizaLey = document.getElementById('campo-ley').checked;

    if (nombre.length < 3) {
      alert('Por favor ingresa tu nombre completo.');
      return;
    }
    if (telLimpio.length < 10) {
      alert('Por favor ingresa un número de celular válido de 10 dígitos.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      alert('Por favor ingresa un correo electrónico válido.');
      return;
    }
    if (!autorizaLey) {
      alert('Debes aceptar la autorización de tratamiento de datos personales (Ley 1581 de 2012).');
      return;
    }

    // Listo para conectar al endpoint PHP/MySQL + Google Sheets en Colhost 4
    msgExito.hidden = false;
    msgExito.textContent = `¡Gracias, ${nombre}! Hemos registrado tu solicitud sobre "${campoInteres.value}". Un asesor disponible de MAVA Playa Salguero se comunicará contigo muy pronto.`;
    form.reset();
    campoInteres.value = 'MAVA Playa Salguero · Información general';
  });

  return {
    irANivelAmenidad(idNivel) {
      renderizarNivelZona(idNivel);
      document.getElementById('zonas-comunes').scrollIntoView({ behavior: 'smooth' });
    },
    actualizarInteres
  };
}
