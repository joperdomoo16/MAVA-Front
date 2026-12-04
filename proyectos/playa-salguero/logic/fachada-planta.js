import { numeroSuite, obtenerPlantilla } from './unidades-torre.js?v=20261203j';

const SVG_NS = 'http://www.w3.org/2000/svg';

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

    const g = document.createElementNS(SVG_NS, 'g');
    g.setAttribute('class', `planta-unidad ${estado}${activo ? ' activo' : ''}${atenuada ? ' atenuada' : ''}`);
    g.setAttribute('data-sufijo', unidad.sufijo);
    g.setAttribute('tabindex', atenuada ? '-1' : '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', `Suite ${suite}, tipo ${unidad.tipo || 'por confirmar'}, ${estado}`);

    const poly = document.createElementNS(SVG_NS, 'polygon');
    poly.setAttribute('points', unidad.pts.map((pt) => `${pt[0]},${pt[1]}`).join(' '));
    g.appendChild(poly);

    const [lx, ly] = unidad.label;
    const rect = document.createElementNS(SVG_NS, 'rect');
    rect.setAttribute('x', String(lx - 26));
    rect.setAttribute('y', String(ly - 13));
    rect.setAttribute('width', '52');
    rect.setAttribute('height', '26');
    rect.setAttribute('rx', '6');
    g.appendChild(rect);

    const txt = document.createElementNS(SVG_NS, 'text');
    txt.setAttribute('x', String(lx));
    txt.setAttribute('y', String(ly));
    txt.textContent = suite;
    g.appendChild(txt);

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
