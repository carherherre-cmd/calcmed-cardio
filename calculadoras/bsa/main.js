import { bsaDuBois, bsaMosteller, interpretarBsa } from "../../lib/formulas/bsa.js";
import { redondear } from "../../lib/redondeo.js";
import { RANGO_PESO_KG, RANGO_TALLA_CM } from "../../lib/validar.js";
import { montarCalculadora } from "../../js/plantilla.js";
import { buscarCalculadora, nombreCategoria } from "../../js/registro.js";

const entrada = buscarCalculadora("bsa");

montarCalculadora(document.querySelector("#calculadora"), {
  id: entrada.id,
  nombre: entrada.nombre,
  categoria: nombreCategoria(entrada.categoria),
  estado: entrada.estado,
  descripcion:
    "Estima la superficie corporal (BSA) en metros cuadrados a partir del peso y la talla, con las fórmulas de Mosteller y de DuBois.",
  metodo: [
    "Mosteller: √(talla en cm × peso en kg / 3600).",
    "DuBois: 0,007184 × peso⁰·⁴²⁵ × talla⁰·⁷²⁵, con el peso en kg y la talla en cm.",
  ],
  nota: "Resultados redondeados a 2 decimales. Las fórmulas pueden diferir en unas centésimas de m²; use la misma de forma consistente.",
  campos: [
    {
      id: "pesoKg",
      etiqueta: "Peso",
      unidad: RANGO_PESO_KG.unidad,
      min: RANGO_PESO_KG.min,
      max: RANGO_PESO_KG.max,
      ejemplo: "70",
    },
    {
      id: "tallaCm",
      etiqueta: "Talla",
      unidad: RANGO_TALLA_CM.unidad,
      min: RANGO_TALLA_CM.min,
      max: RANGO_TALLA_CM.max,
      ejemplo: "170",
    },
  ],
  referencias: [
    "Mosteller RD. Simplified calculation of body-surface area. N Engl J Med. 1987;317:1098.",
    "DuBois D, DuBois EF. A formula to estimate the approximate surface area if height and weight be known. Arch Intern Med. 1916;17:863.",
  ],
  calcular(valores) {
    const mosteller = redondear(bsaMosteller(valores), 2);
    const dubois = redondear(bsaDuBois(valores), 2);
    const contexto = { tallaCm: valores.tallaCm };
    return [
      {
        titulo: "Mosteller",
        valor: mosteller,
        unidad: "m²",
        unidadLarga: "metros cuadrados",
        ...interpretarBsa(mosteller, contexto),
      },
      {
        titulo: "DuBois",
        valor: dubois,
        unidad: "m²",
        unidadLarga: "metros cuadrados",
        ...interpretarBsa(dubois, contexto),
      },
    ];
  },
});
