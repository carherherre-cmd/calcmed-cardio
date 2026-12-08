/**
 * Registro de calculadoras. El índice de inicio se genera solo con estos datos.
 *
 * Para agregar una calculadora, cree su página y añada un objeto aquí:
 * { id, nombre, categoria, ruta, estado, resumen? }
 * categoria: "farmacos" | "ecocardiografia" | "riesgo" | "otras"
 * estado: "establecida" | "experimental"
 * ruta: relativa a la raíz del sitio, con barra final.
 */

export const CATEGORIAS = [
  {
    id: "farmacos",
    nombre: "Fármacos",
    descripcion: "Dosis, infusiones y ajustes.",
  },
  {
    id: "ecocardiografia",
    nombre: "Ecocardiografía",
    descripcion: "Mediciones y cálculos ecocardiográficos.",
  },
  {
    id: "riesgo",
    nombre: "Riesgo",
    descripcion: "Escalas y estimaciones de riesgo.",
  },
  {
    id: "otras",
    nombre: "Otras",
    descripcion: "Otras herramientas de apoyo.",
  },
];

export const CALCULADORAS = [
  {
    id: "bsa",
    nombre: "Superficie corporal (BSA)",
    categoria: "otras",
    ruta: "calculadoras/bsa/",
    estado: "establecida",
    resumen: "Mosteller y DuBois a partir de peso y talla.",
  },
];

/** @param {string} id */
export function nombreCategoria(id) {
  return CATEGORIAS.find((categoria) => categoria.id === id)?.nombre ?? id;
}

/** @param {string} id */
export function buscarCalculadora(id) {
  const calculadora = CALCULADORAS.find((entrada) => entrada.id === id);
  if (!calculadora) {
    throw new Error(`Calculadora no registrada: ${id}`);
  }
  return calculadora;
}
