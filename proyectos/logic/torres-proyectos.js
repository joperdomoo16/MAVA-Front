import { emitir, escuchar } from './bus-vitrina.js?v=20261205u';
import { dosFrames, esperar, esperarTransicion, movimientoReducido } from './coreografia.js?v=20261205u';

const consultaAmplia = matchMedia('(min-width: 960px)');
const umbralDeslizar = 44;

export function crearTorres({ escenario, carrusel, pista, flechas, anuncio, proyectos }) {
  const porId = new Map(proyectos.map((proyecto) => [proyecto.id, proyecto]));
  const articulos = [...pista.querySelectorAll('[data-proyecto]')];
  const total = articulos.length;
  const proyectoDe = (articulo) => porId.get(articulo?.dataset.proyecto);
  const etiquetasCentro = new Map(
    articulos.map((articulo) => [articulo, articulo.querySelector('[data-tapa]')?.dataset.etiquetaCursor ?? 'Explorar'])
  );
  const nombreDe = (indice) => articulos[(indice + total) % total].querySelector('.proyecto-logo')?.alt ?? '';
  let activo = Math.max(0, articulos.findIndex((articulo) => articulo.dataset.posicion === 'centro'));
  let turno = 0;
  let bloqueado = false;
  let gesto = null;

  const posicionDe = (indice) => {
    const desfase = (indice - activo + total) % total;
    if (desfase === 0) return 'centro';
    if (desfase === 1) return 'derecha';
    if (desfase === total - 1) return 'izquierda';
    return desfase < total / 2 ? 'fuera-derecha' : 'fuera-izquierda';
  };

  function sincronizar(anunciar) {
    articulos.forEach((articulo, indice) => {
      const enCentro = indice === activo;
      if (enCentro) articulo.removeAttribute('aria-hidden');
      else articulo.setAttribute('aria-hidden', 'true');
      const pie = articulo.querySelector('.proyecto-pie');
      if (pie) pie.inert = !enCentro;
      const tapa = articulo.querySelector('[data-tapa]');
      if (tapa) tapa.dataset.etiquetaCursor = enCentro ? etiquetasCentro.get(articulo) : 'Ver';
    });
    const actual = articulos[activo];
    escenario.dataset.activo = actual.dataset.proyecto;
    flechas.forEach((flecha) => {
      const paso = Number(flecha.dataset.paso);
      const prefijo = paso < 0 ? 'Proyecto anterior' : 'Proyecto siguiente';
      flecha.setAttribute('aria-label', `${prefijo}: ${nombreDe(activo + paso)}`);
    });
    if (anunciar && anuncio) anuncio.textContent = actual.getAttribute('aria-label') ?? '';
    const proyecto = proyectoDe(actual);
    emitir('proyecto:cambio', { proyecto });
    if (proyecto?.intro && consultaAmplia.matches) emitir('proyecto:intencion', { proyecto });
  }

  async function cruzar(articulo, origen, destino, miTurno) {
    articulo.dataset.posicion = `fuera-${origen}`;
    await esperar(movimientoReducido() ? 0 : 460);
    if (miTurno !== turno) return;
    articulo.dataset.instantaneo = '';
    articulo.dataset.posicion = `fuera-${destino}`;
    await dosFrames();
    delete articulo.dataset.instantaneo;
    if (miTurno !== turno) return;
    articulo.dataset.entrando = '';
    articulo.dataset.posicion = destino;
    await esperar(1000);
    if (miTurno === turno) delete articulo.dataset.entrando;
  }

  function ir(destino) {
    const nuevo = ((destino % total) + total) % total;
    if (bloqueado || nuevo === activo) return;
    turno += 1;
    const miTurno = turno;
    activo = nuevo;
    articulos.forEach((articulo, indice) => {
      delete articulo.dataset.entrando;
      const origen = articulo.dataset.posicion;
      const final = posicionDe(indice);
      const cruza = (origen === 'izquierda' && final === 'derecha') || (origen === 'derecha' && final === 'izquierda');
      if (cruza) cruzar(articulo, origen, final, miTurno);
      else articulo.dataset.posicion = final;
    });
    sincronizar(true);
  }

  async function colocar(indice) {
    turno += 1;
    activo = indice;
    articulos.forEach((articulo, posicion) => {
      articulo.dataset.instantaneo = '';
      articulo.dataset.posicion = posicionDe(posicion);
    });
    sincronizar(false);
    await dosFrames();
    articulos.forEach((articulo) => delete articulo.dataset.instantaneo);
  }

  function activarAccion(evento, articulo) {
    const proyecto = proyectoDe(articulo);
    const conModificador = evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey;
    if (!proyecto?.intro || bloqueado || evento.button !== 0 || conModificador) return;
    evento.preventDefault();
    emitir('proyecto:activar', { proyecto, origen: evento.currentTarget });
  }

  articulos.forEach((articulo, indice) => {
    const anticipar = () => {
      const proyecto = proyectoDe(articulo);
      if (indice === activo && proyecto?.intro && !bloqueado) emitir('proyecto:intencion', { proyecto });
    };
    articulo.querySelector('[data-tapa]')?.addEventListener('click', (evento) => {
      if (indice !== activo) {
        evento.preventDefault();
        ir(indice);
        return;
      }
      activarAccion(evento, articulo);
    });
    articulo.querySelectorAll('[data-tapa], [data-accion]').forEach((zona) => {
      zona.addEventListener('pointerenter', anticipar);
    });
    articulo.querySelectorAll('[data-accion]').forEach((accion) => {
      accion.addEventListener('click', (evento) => activarAccion(evento, articulo));
    });
  });

  flechas.forEach((flecha) => {
    flecha.addEventListener('click', () => ir(activo + Number(flecha.dataset.paso)));
  });

  document.addEventListener('keydown', (evento) => {
    if (bloqueado || evento.defaultPrevented || evento.altKey || evento.ctrlKey || evento.metaKey) return;
    if (evento.key !== 'ArrowRight' && evento.key !== 'ArrowLeft') return;
    evento.preventDefault();
    ir(activo + (evento.key === 'ArrowRight' ? 1 : -1));
  });

  carrusel.addEventListener(
    'pointerdown',
    (evento) => {
      if (evento.pointerType === 'mouse' || bloqueado) return;
      gesto = { x: evento.clientX, y: evento.clientY };
    },
    { passive: true }
  );

  carrusel.addEventListener('pointerup', (evento) => {
    if (!gesto) return;
    const dx = evento.clientX - gesto.x;
    const dy = evento.clientY - gesto.y;
    gesto = null;
    if (Math.abs(dx) < umbralDeslizar || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    ir(activo + (dx < 0 ? 1 : -1));
  });

  carrusel.addEventListener('pointercancel', () => {
    gesto = null;
  });

  const leerHash = () => {
    try {
      return decodeURIComponent(location.hash.slice(1));
    } catch {
      return '';
    }
  };

  const indiceHash = () => {
    const id = leerHash();
    return id ? articulos.findIndex((articulo) => articulo.id === id) : -1;
  };

  function irAHash() {
    const indice = indiceHash();
    if (indice >= 0 && indice !== activo) colocar(indice);
  }

  addEventListener('hashchange', () => {
    const indice = indiceHash();
    if (indice >= 0) ir(indice);
  });

  function enfocar(activar) {
    const articulo = articulos[activo];
    pista.toggleAttribute('data-inmersion', activar);
    articulo.toggleAttribute('data-inmersa', activar);
    return esperarTransicion(articulo.querySelector('.proyecto-figura'), 'scale', 1500);
  }

  async function reiniciar() {
    pista.removeAttribute('data-inmersion');
    articulos.forEach((articulo) => articulo.removeAttribute('data-inmersa'));
    await dosFrames();
  }

  const estado = () => ({ proyecto: proyectoDe(articulos[activo]) });

  escuchar('vitrina:bloqueo', ({ activo: valor }) => {
    bloqueado = valor;
  });

  sincronizar(false);

  return { estado, enfocar, reiniciar, irAHash };
}
