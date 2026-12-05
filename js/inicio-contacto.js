export function crearCompositor({ raiz }) {
  if (!raiz) return;
  const enlace = raiz.querySelector('[data-whatsapp]');
  const numero = raiz.dataset.numero;
  if (!enlace || !numero) return;

  const actualizar = () => {
    const elegido = raiz.querySelector('input[name="interes"]:checked');
    if (!elegido) return;
    const mensaje = `Hola, quiero información de ${elegido.value}.`;
    enlace.href = `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
  };

  raiz.addEventListener('change', actualizar);
  actualizar();
}
