import { validarPesoKg, validarTallaCm } from "../validar.js";

/**
 * Superficie corporal por Mosteller, en m².
 * BSA = √(talla_cm × peso_kg / 3600)
 * Mosteller RD. N Engl J Med. 1987;317:1098.
 *
 * @param {{ pesoKg: number, tallaCm: number }} datos
 * @returns {number}
 */
export function bsaMosteller({ pesoKg, tallaCm }) {
  const peso = validarPesoKg(pesoKg);
  const talla = validarTallaCm(tallaCm);
  return Math.sqrt((talla * peso) / 3600);
}

/**
 * Superficie corporal por DuBois, en m².
 * BSA = 0.007184 × peso_kg^0.425 × talla_cm^0.725
 * DuBois D, DuBois EF. Arch Intern Med. 1916;17:863.
 *
 * @param {{ pesoKg: number, tallaCm: number }} datos
 * @returns {number}
 */
export function bsaDuBois({ pesoKg, tallaCm }) {
  const peso = validarPesoKg(pesoKg);
  const talla = validarTallaCm(tallaCm);
  return 0.007184 * peso ** 0.425 * talla ** 0.725;
}

/**
 * Orientación descriptiva para un adulto. No es un punto de corte diagnóstico.
 * Con talla menor de 150 cm no se compara contra el intervalo del adulto.
 *
 * @param {number} metrosCuadrados Valor ya redondeado, el que verá el clínico.
 * @param {{ tallaCm?: number }} [contexto]
 * @returns {{ nivel: "normal" | "atencion" | "info", interpretacion: string }}
 */
export function interpretarBsa(metrosCuadrados, contexto = {}) {
  if (typeof metrosCuadrados !== "number" || !Number.isFinite(metrosCuadrados)) {
    throw new TypeError("Se requiere una superficie finita.");
  }

  const { tallaCm } = contexto;
  if (typeof tallaCm === "number" && tallaCm < 150) {
    return {
      nivel: "info",
      interpretacion:
        "Con talla menor de 150 cm no se compara el resultado con el intervalo descriptivo del adulto (1,50–2,00 m²).",
    };
  }

  if (metrosCuadrados < 1.5) {
    return {
      nivel: "atencion",
      interpretacion:
        "Por debajo del intervalo descriptivo frecuente en adultos (1,50–2,00 m²). No es un punto de corte diagnóstico.",
    };
  }

  if (metrosCuadrados > 2) {
    return {
      nivel: "atencion",
      interpretacion:
        "Por encima del intervalo descriptivo frecuente en adultos (1,50–2,00 m²). No es un punto de corte diagnóstico.",
    };
  }

  return {
    nivel: "normal",
    interpretacion:
      "Dentro del intervalo descriptivo frecuente en adultos (1,50–2,00 m²). No es un punto de corte diagnóstico.",
  };
}
