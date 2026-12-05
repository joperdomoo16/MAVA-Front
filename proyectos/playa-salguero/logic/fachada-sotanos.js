export function enlazarSotanos({ boton, nivel, alApuntar, alSeleccionar, alSubir }) {
  const inerte = { marcar() {}, enfocar() {} };
  if (!boton) return inerte;
  if (!nivel) {
    boton.hidden = true;
    return inerte;
  }

  boton.setAttribute('aria-label', nivel.etiqueta);
  boton.addEventListener('pointerenter', () => alApuntar(nivel));
  boton.addEventListener('pointerleave', () => alApuntar(null));
  boton.addEventListener('focus', () => alApuntar(nivel));
  boton.addEventListener('blur', () => alApuntar(null));
  boton.addEventListener('click', () => alSeleccionar(nivel.id));
  boton.addEventListener('keydown', (evento) => {
    if (evento.key !== 'ArrowUp') return;
    evento.preventDefault();
    alSubir(nivel);
  });

  return {
    marcar(activo) {
      boton.classList.toggle('activo', activo);
      boton.setAttribute('aria-pressed', String(activo));
    },
    enfocar() {
      boton.focus();
    }
  };
}
