const entidades = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const protocolosPermitidos = new Set(['http:', 'https:']);

export function escaparHtml(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, (caracter) => entidades[caracter]);
}

export function rutaSegura(ruta) {
  const texto = String(ruta ?? '').trim();
  if (!texto) return '';
  try {
    return protocolosPermitidos.has(new URL(texto, location.href).protocol) ? texto : '';
  } catch {
    return '';
  }
}
