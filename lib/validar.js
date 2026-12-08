/**
 * Validación de entradas numéricas. No toca el DOM ni la red.
 */

export class ErrorValidacion extends Error {
  /**
   * @param {string} campo
   * @param {string} mensaje
   */
  constructor(campo, mensaje) {
    super(mensaje);
    this.name = "ErrorValidacion";
    this.campo = campo;
  }
}

export const RANGO_PESO_KG = Object.freeze({ min: 1, max: 350, unidad: "kg" });
export const RANGO_TALLA_CM = Object.freeze({ min: 30, max: 250, unidad: "cm" });

/**
 * Acepta punto o coma decimal. Devuelve null si el texto no es un número.
 * @param {string} texto
 * @returns {number | null}
 */
export function parsearDecimal(texto) {
  if (typeof texto !== "string") return null;
  const limpio = texto.trim().replace(/\s+/g, "").replace(",", ".");
  if (!/^[+-]?(?:\d+|\d*\.\d+)$/.test(limpio)) return null;
  const numero = Number(limpio);
  return Number.isFinite(numero) ? numero : null;
}

/**
 * @param {number} valor
 * @param {{ min: number, max: number, campo: string, etiqueta: string, unidad: string }} regla
 * @returns {number}
 */
export function validarNumeroEnRango(valor, { min, max, campo, etiqueta, unidad }) {
  if (typeof valor !== "number" || !Number.isFinite(valor)) {
    throw new ErrorValidacion(campo, `${etiqueta} debe ser un número.`);
  }
  if (valor < min || valor > max) {
    throw new ErrorValidacion(
      campo,
      `${etiqueta} debe estar entre ${min} y ${max} ${unidad}.`,
    );
  }
  return valor;
}

/** @param {number} pesoKg */
export function validarPesoKg(pesoKg) {
  return validarNumeroEnRango(pesoKg, {
    min: RANGO_PESO_KG.min,
    max: RANGO_PESO_KG.max,
    unidad: RANGO_PESO_KG.unidad,
    campo: "pesoKg",
    etiqueta: "El peso",
  });
}

/** @param {number} tallaCm */
export function validarTallaCm(tallaCm) {
  return validarNumeroEnRango(tallaCm, {
    min: RANGO_TALLA_CM.min,
    max: RANGO_TALLA_CM.max,
    unidad: RANGO_TALLA_CM.unidad,
    campo: "tallaCm",
    etiqueta: "La talla",
  });
}
