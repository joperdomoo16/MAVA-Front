import { crearParalaje } from '../proyectos/logic/paralaje-escena.js?v=20261205u';
import { crearEncabezado, crearAnclasCentradas } from './inicio-encabezado.js?v=20261205u';
import { crearPortada } from './inicio-portada.js?v=20261205u';
import { crearRevelado } from './inicio-revelado.js?v=20261205u';
import { crearCifras } from './inicio-cifras.js?v=20261205u';
import { crearCompositor } from './inicio-contacto.js?v=20261205u';

const seleccionar = (selector) => document.querySelector(selector);
const seleccionarTodos = (selector) => [...document.querySelectorAll(selector)];

function iniciarInicio() {
  const portada = seleccionar('[data-portada]');
  if (!portada) return;

  crearEncabezado({
    barra: seleccionar('[data-barra]'),
    flotante: seleccionar('[data-flotante-whatsapp]'),
    pie: seleccionar('.pie')
  });
  crearAnclasCentradas();
  crearPortada({ cuerpo: document.body, portada });
  crearParalaje({
    escenario: portada,
    luz: seleccionar('[data-luz]'),
    capas: [
      { elemento: seleccionar('[data-paralaje="fondo"]'), x: -12, y: -7 },
      { elemento: seleccionar('[data-paralaje="skyline"]'), x: -10, y: -4 },
      { elemento: seleccionar('[data-paralaje="marca"]'), x: 6, y: 3 }
    ].filter((capa) => capa.elemento)
  });
  crearRevelado({
    elementos: seleccionarTodos('[data-revelar]'),
    manifiesto: seleccionar('[data-manifiesto]')
  });
  crearCifras({ numeros: seleccionarTodos('[data-contador]') });
  crearCompositor({ raiz: seleccionar('[data-compositor]') });
}

iniciarInicio();
