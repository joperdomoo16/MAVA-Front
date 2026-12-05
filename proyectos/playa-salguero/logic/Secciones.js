import { crearZonasComunes } from './zonas-comunes.js?v=20261205u';
import { crearIndicador, marcarPestana } from './pestanas.js?v=20261205u';
import { escaparHtml } from './texto-seguro.js?v=20261205u';

const CURVA = 'cubic-bezier(0.22, 1, 0.36, 1)';
const movimientoReducido = matchMedia('(prefers-reduced-motion: reduce)');
const patronLugar = /^(.*?)(?:\s*\((.*)\))?$/;
const patronNombre = /^(?=.*\p{L})[\p{L}\p{M}'’ .-]{3,80}$/u;
const patronCelular = /^(?:\+?57)?3\d{9}$/;
const patronInternacional = /^\+(?!57)[1-9]\d{7,14}$/;
const patronCorreo = /^(?!.*\.\.)[\w.%+-]{1,64}@[A-Za-z\d-]+(?:\.[A-Za-z\d-]+)*\.[A-Za-z]{2,24}$/;
const patronInteres = /^[\p{L}\p{M}\p{N} ·.,:;()'’\/#°+&–-]{3,160}$/u;
const interesBase = 'MAVA Playa Salguero · Información general';

function pintarCercanias(lista, cercanias) {
  if (!lista) return;
  const maximo = Math.max(...cercanias.map((c) => parseFloat(c.tiempo) || 0), 1);
  lista.innerHTML = cercanias
    .map((cercania, indice) => {
      const [, nombre, nota] = cercania.lugar.match(patronLugar);
      const minutos = parseFloat(cercania.tiempo) || 0;
      return `
        <li class="cercania-item" style="--orden: ${indice}; --proporcion: ${(minutos / maximo).toFixed(3)}">
          <span class="cercania-lugar">${escaparHtml(nombre)}${nota ? `<small>${escaparHtml(nota)}</small>` : ''}</span>
          <span class="cercania-tiempo"><strong>${minutos}</strong>min</span>
          <span class="cercania-barra" aria-hidden="true"></span>
        </li>`;
    })
    .join('');
}

function crearVisorUbicacion(abrirLightbox) {
  const visor = document.getElementById('ubicacion-visor');
  const selector = document.getElementById('ubicacion-selector-medios');
  if (!visor || !selector) return;
  const botones = [...selector.querySelectorAll('[data-src]')];
  const indicador = crearIndicador(selector);
  let turno = 0;

  const plazo = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

  function crearMedio({ tipo, src }, titulo) {
    if (tipo === 'video') {
      const video = document.createElement('video');
      video.muted = true;
      video.loop = true;
      video.autoplay = true;
      video.playsInline = true;
      video.setAttribute('playsinline', '');
      video.poster = 'assets/img/entorno-playa-1.webp';
      video.src = src;
      const listo = new Promise((resolver) => {
        video.addEventListener('loadeddata', resolver, { once: true });
        video.addEventListener('error', resolver, { once: true });
      });
      return { medio: video, listo };
    }
    const imagen = document.createElement('img');
    imagen.alt = titulo;
    imagen.decoding = 'async';
    imagen.src = src;
    imagen.addEventListener('click', () => abrirLightbox(src, titulo));
    return { medio: imagen, listo: imagen.decode().catch(() => {}) };
  }

  async function mostrar(boton) {
    if (boton.classList.contains('activo')) return;
    const miTurno = ++turno;
    marcarPestana(botones, boton);
    indicador.mover(boton);
    visor.dataset.cargando = '';
    const { medio, listo } = crearMedio(boton.dataset, boton.textContent.trim());
    await Promise.race([listo, plazo(3200)]);
    if (miTurno !== turno) return;
    delete visor.dataset.cargando;
    visor.append(medio);
    const retirar = () => {
      if (miTurno !== turno) return;
      [...visor.children].forEach((otro) => otro !== medio && otro.remove());
    };
    if (movimientoReducido.matches) {
      retirar();
      return;
    }
    medio
      .animate([{ opacity: 0, scale: '1.04' }, { opacity: 1, scale: '1' }], { duration: 720, easing: CURVA })
      .finished.then(retirar, retirar);
  }

  botones.forEach((boton) => boton.addEventListener('click', () => mostrar(boton)));
  indicador.mover(botones.find((boton) => boton.classList.contains('activo')) || botones[0]);
}

function crearFormulario(datos) {
  const form = document.getElementById('form-contacto');
  const campoInteres = document.getElementById('campo-interes');
  const btnFormWa = document.getElementById('btn-form-whatsapp');
  const msgExito = document.getElementById('mensaje-exito-form');
  const error = document.getElementById('contacto-error');
  const numeroWhatsApp = String(datos.proyecto.whatsapp ?? '').replace(/\D/g, '');

  function construirUrlWhatsApp(detalleInteres) {
    const texto = `Hola, deseo información comercial de *MAVA Playa Salguero* (Santa Marta). Mi interés es: *${detalleInteres}*.`;
    return `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(texto)}`;
  }

  function actualizarInteres(textoInteres) {
    campoInteres.value = `MAVA Playa Salguero · ${textoInteres}`;
    const urlWa = construirUrlWhatsApp(textoInteres);
    btnFormWa.href = urlWa;
    document.querySelectorAll('[data-whatsapp-proyecto]').forEach((enlace) => {
      enlace.href = urlWa;
    });
  }

  function limpiarError() {
    error.hidden = true;
    form.querySelectorAll('[data-error]').forEach((campo) => campo.removeAttribute('data-error'));
  }

  function avisar(entrada, mensaje) {
    limpiarError();
    error.textContent = mensaje;
    error.hidden = false;
    entrada.closest('.campo')?.setAttribute('data-error', '');
    entrada.focus();
  }

  form.addEventListener('input', limpiarError);
  form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const nombre = document.getElementById('campo-nombre');
    const telefono = document.getElementById('campo-telefono');
    const correo = document.getElementById('campo-correo');
    const ley = document.getElementById('campo-ley');
    const nombreLimpio = nombre.value.trim().replace(/\s+/g, ' ');
    const telefonoLimpio = telefono.value.replace(/[\s().-]/g, '');
    const correoLimpio = correo.value.trim();
    const interes = campoInteres.value.trim().replace(/\s+/g, ' ') || interesBase;

    if (!patronNombre.test(nombreLimpio)) return avisar(nombre, 'Escribe tu nombre completo, solo con letras.');
    if (!patronCelular.test(telefonoLimpio) && !patronInternacional.test(telefonoLimpio)) {
      return avisar(telefono, 'Escribe un celular de 10 dígitos o un número internacional con +.');
    }
    if (correoLimpio.length > 254 || !patronCorreo.test(correoLimpio)) return avisar(correo, 'Escribe un correo electrónico válido.');
    if (!patronInteres.test(interes)) return avisar(campoInteres, 'Revisa la suite o tipología de interés: usa solo letras, números y signos básicos.');
    if (!ley.checked) return avisar(ley, 'Para continuar, autoriza el tratamiento de datos personales (Ley 1581 de 2012).');

    msgExito.textContent = `Gracias, ${nombreLimpio}. Recibimos tu solicitud sobre "${interes}". Te contactaremos muy pronto.`;
    msgExito.hidden = false;
    if (!movimientoReducido.matches) {
      msgExito.animate([{ opacity: 0, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], { duration: 520, easing: CURVA });
    }
    form.reset();
    campoInteres.value = interesBase;
  });

  actualizarInteres('Información general');
  return actualizarInteres;
}

export function InicializarSecciones(datos, abrirLightbox) {
  const zonas = crearZonasComunes({ niveles: datos.zonasComunes.niveles, abrirLightbox });
  pintarCercanias(document.getElementById('cercanias-lista'), datos.ubicacion.cercanias);
  crearVisorUbicacion(abrirLightbox);

  const notaLegal = document.getElementById('nota-legal-pie');
  if (notaLegal && datos.proyecto.notaLegal) notaLegal.textContent = datos.proyecto.notaLegal;

  const actualizarInteres = crearFormulario(datos);

  return {
    irANivelAmenidad(idNivel) {
      zonas.seleccionar(idNivel, true);
      document.getElementById('zonas-comunes').scrollIntoView({ behavior: 'smooth' });
    },
    actualizarInteres
  };
}
