import { numeroSuite, obtenerPlantilla } from './unidades-torre.js?v=20261205g';

const SVG_NS = 'http://www.w3.org/2000/svg';

function crear(etiqueta, atributos) {
  const nodo = document.createElementNS(SVG_NS, etiqueta);
  Object.entries(atributos).forEach(([clave, valor]) => nodo.setAttribute(clave, String(valor)));
  return nodo;
}

export function renderPlantaSvg({ svgEl, data, torre, piso, estados, sufijoActivo, tipoResaltado, onSelectUnit }) {
  if (!svgEl) return;
  svgEl.innerHTML = '';

  const unidades = obtenerPlantilla(data, torre).filter(
    (unidad) => Array.isArray(unidad.pts) && Array.isArray(unidad.label)
  );

  unidades.forEach((unidad) => {
    const suite = numeroSuite(piso, unidad.sufijo);
    const estado = estados[suite] || 'disponible';
    const activo = sufijoActivo === unidad.sufijo;
    const atenuada = Boolean(tipoResaltado && unidad.tipo !== tipoResaltado);
    const clases = ['planta-unidad', estado, activo && 'activo', atenuada && 'atenuada', unidad.lockOff && 'lock-off'].filter(Boolean);

    const g = crear('g', {
      class: clases.join(' '),
      'data-sufijo': unidad.sufijo,
      tabindex: atenuada ? '-1' : '0',
      role: 'button',
      'aria-label': `Suite ${suite}, tipo ${unidad.tipo || 'por confirmar'}, ${estado}${unidad.lockOff ? ', lock off' : ''}`
    });

    g.appendChild(crear('polygon', { points: unidad.pts.map((pt) => `${pt[0]},${pt[1]}`).join(' ') }));

    const [lx, ly] = unidad.label;
    g.appendChild(crear('rect', { x: lx - 26, y: ly - 13, width: 52, height: 26, rx: 6 }));
    const txt = crear('text', { x: lx, y: ly });
    txt.textContent = suite;
    g.appendChild(txt);

    if (unidad.lockOff) {
      g.appendChild(crear('rect', { class: 'planta-lock-fondo', x: lx - 34, y: ly + 17, width: 68, height: 18, rx: 9 }));
      const sello = crear('text', { class: 'planta-lock', x: lx, y: ly + 26 });
      sello.textContent = 'LOCK OFF';
      g.appendChild(sello);
    }

    g.addEventListener('click', () => onSelectUnit(unidad.sufijo));
    g.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        onSelectUnit(unidad.sufijo);
      }
    });

    svgEl.appendChild(g);
  });
}
