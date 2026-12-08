/**
 * Gesto de «Calcular» y vigencia del resultado.
 *
 * En el teléfono, el primer toque con el teclado abierto puede limitarse a
 * cerrar el teclado, y el navegador dispara después un `input` con el mismo
 * texto. Ese evento no debe borrar el resultado: si no, el primer toque deja
 * el texto de espera y solo el segundo calcula.
 */

/**
 * @param {{ solicitar: () => void, programar?: (fn: () => void) => void }} opciones
 */
export function crearGestoCalcular({ solicitar, programar = (fn) => setTimeout(fn, 0) }) {
  let gestoPuntero = false;
  let bloquearClick = false;

  function cerrarGesto(calcular) {
    gestoPuntero = false;
    bloquearClick = true;
    programar(() => {
      bloquearClick = false;
    });
    if (calcular) solicitar();
  }

  return {
    /** Evita que el toque se consuma al quitar el foco del campo. */
    alBajarPuntero(evento) {
      if (evento.button > 0) return;
      evento.preventDefault();
      gestoPuntero = true;
    },

    /**
     * @param {Event} evento
     * @param {boolean} dentro El puntero sigue sobre el botón.
     */
    alSubirPuntero(evento, dentro) {
      if (evento.button > 0 || !gestoPuntero) return;
      cerrarGesto(dentro);
    },

    /** El toque se canceló: el click que llegue después no debe calcular. */
    alCancelar() {
      if (!gestoPuntero) return;
      cerrarGesto(false);
    },

    /** Click de teclado, o el click que el navegador emite tras el puntero. */
    alClick(evento) {
      evento.preventDefault();
      gestoPuntero = false;
      if (bloquearClick) return;
      solicitar();
    },
  };
}

/**
 * @param {Record<string, string> | null} textosCalculados
 * @param {Record<string, string>} textosActuales
 * @returns {boolean}
 */
export function debeDescartarResultado(textosCalculados, textosActuales) {
  if (!textosCalculados) return false;
  const ids = new Set([
    ...Object.keys(textosCalculados),
    ...Object.keys(textosActuales),
  ]);
  for (const id of ids) {
    if (textosCalculados[id] !== textosActuales[id]) return true;
  }
  return false;
}
