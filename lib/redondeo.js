/**
 * Redondeo y formato numérico para resultados clínicos.
 * No toca el DOM ni la red.
 */

/**
 * Redondea un número finito a la cantidad de decimales pedida (mitad hacia arriba).
 * @param {number} valor
 * @param {number} [decimales]
 * @returns {number}
 */
export function redondear(valor, decimales = 2) {
  if (typeof valor !== "number" || !Number.isFinite(valor)) {
    throw new TypeError("Se requiere un número finito.");
  }
  if (!Number.isInteger(decimales) || decimales < 0 || decimales > 8) {
    throw new RangeError("Los decimales deben ser un entero entre 0 y 8.");
  }
  const factor = 10 ** decimales;
  const escalado = valor * factor;
  const corregido = escalado + Math.sign(escalado || 1) * 1e-10;
  return Math.round(corregido) / factor;
}

/**
 * Formato es-MX con coma decimal y ceros a la derecha.
 * @param {number} valor
 * @param {number} [decimales]
 * @returns {string}
 */
export function formatearNumero(valor, decimales = 2) {
  return redondear(valor, decimales).toFixed(decimales).replace(".", ",");
}
