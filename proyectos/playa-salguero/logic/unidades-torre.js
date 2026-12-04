const PISO_INICIAL = 6;
const SUITES_POR_PISO = 24;

export function obtenerConfigTorre(datos, torre) {
  return datos.unidadesPorTorre?.[String(torre)] || null;
}

export function obtenerPlantilla(datos, torre) {
  return obtenerConfigTorre(datos, torre)?.unidades || [];
}

export function numeroSuite(piso, sufijo) {
  return (Number(piso) - PISO_INICIAL) * SUITES_POR_PISO + Number(sufijo);
}

export function tieneTipologias(config) {
  return Boolean(config?.unidades?.some((unidad) => unidad.tipo));
}
