const canal = new EventTarget();

export const emitir = (tipo, detalle = {}) => {
  canal.dispatchEvent(new CustomEvent(tipo, { detail: detalle }));
};

export const escuchar = (tipo, manejador) => {
  const envoltura = (evento) => manejador(evento.detail);
  canal.addEventListener(tipo, envoltura);
  return () => canal.removeEventListener(tipo, envoltura);
};
