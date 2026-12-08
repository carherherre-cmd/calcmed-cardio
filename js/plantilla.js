import { formatearNumero } from "../lib/redondeo.js";
import { parsearDecimal } from "../lib/validar.js";
import { asegurarAviso } from "./aviso.js";
import { crearGestoCalcular, debeDescartarResultado } from "./gesto-calcular.js";
import "./registrar-sw.js";

const AVISO_EXPERIMENTAL = "Experimental / sin validación externa";

const ETIQUETAS_NIVEL = {
  normal: "Habitual",
  atencion: "Fuera del intervalo",
  alerta: "Alerta",
  info: "Nota",
};

/**
 * Monta el layout de una calculadora: formulario con rangos, resultado
 * con interpretación y color, referencias y la marca de experimental.
 *
 * @param {HTMLElement} raiz
 * @param {object} def
 */
export function montarCalculadora(raiz, def) {
  if (!raiz) {
    throw new Error("Falta el contenedor de la calculadora.");
  }
  validarDefinicion(def);
  asegurarAviso();

  const anuncio = el("div", { class: "sr-solo", "aria-live": "polite" });
  const kicker = el("p", {
    class: "kicker",
    text: `${def.categoria} · ${def.estado === "experimental" ? "Experimental" : "Establecida"}`,
  });
  const titulo = el("h1", { text: def.nombre });
  const descripcion = el("p", { class: "descripcion", text: def.descripcion });

  const bloques = [anuncio, kicker, titulo];
  if (def.estado === "experimental") {
    bloques.push(
      el("p", { class: "banner-experimental", role: "note", text: AVISO_EXPERIMENTAL }),
    );
  }
  bloques.push(descripcion);

  if (def.metodo?.length) {
    const lista = el("ul", { class: "metodo-lista" });
    for (const linea of def.metodo) {
      lista.append(el("li", { text: linea }));
    }
    bloques.push(el("section", { class: "bloque", "aria-labelledby": "titulo-metodo" }, [
      el("h2", { id: "titulo-metodo", text: "Método" }),
      lista,
    ]));
  }

  const formulario = document.createElement("form");
  formulario.className = "formulario bloque";
  formulario.noValidate = true;
  formulario.autocomplete = "off";

  const campos = el("div", { class: "campos" });
  const controles = new Map();

  for (const campo of def.campos) {
    const id = `campo-${campo.id}`;
    const idAyuda = `ayuda-${campo.id}`;
    const idError = `error-${campo.id}`;

    const input = document.createElement("input");
    input.id = id;
    input.name = campo.id;
    input.type = "text";
    input.inputMode = "decimal";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.autocapitalize = "off";
    input.enterKeyHint = "done";
    if (campo.ejemplo) input.placeholder = campo.ejemplo;
    input.setAttribute("aria-describedby", `${idAyuda} ${idError}`);

    const error = el("p", { class: "error", id: idError });
    const etiqueta = document.createElement("label");
    etiqueta.htmlFor = id;
    etiqueta.append(
      document.createTextNode(`${campo.etiqueta} `),
      el("span", { class: "unidad", text: `(${campo.unidad})` }),
    );

    const grupo = el("div", { class: "campo" }, [
      etiqueta,
      input,
      el("p", {
        class: "ayuda",
        id: idAyuda,
        text: `Entre ${textoNumero(campo.min)} y ${textoNumero(campo.max)} ${campo.unidad}.`,
      }),
      error,
    ]);

    controles.set(campo.id, { campo, input, error });
    campos.append(grupo);
  }

  const acciones = el("div", { class: "acciones" }, [
    el("button", { class: "boton boton-primario", type: "submit", text: "Calcular" }),
    el("button", { class: "boton boton-secundario", type: "button", text: "Limpiar" }),
  ]);

  formulario.append(campos, acciones);

  const resultados = el("div", { class: "resultados" });
  pintarVacio(resultados);
  const bloqueResultado = el("section", { class: "bloque", "aria-labelledby": "titulo-resultado" }, [
    el("h2", { id: "titulo-resultado", text: "Resultado" }),
    resultados,
  ]);
  if (def.nota) {
    bloqueResultado.append(el("p", { class: "nota", text: def.nota }));
  }

  const referencias = el("ol");
  for (const cita of def.referencias) {
    referencias.append(el("li", { text: cita }));
  }

  raiz.append(
    ...bloques,
    formulario,
    bloqueResultado,
    el("section", { class: "bloque referencias", "aria-labelledby": "titulo-referencias" }, [
      el("h2", { id: "titulo-referencias", text: "Referencias" }),
      referencias,
    ]),
  );

  raiz.dataset.calculadora = def.id ?? "";
  let textosCalculados = null;
  const botonCalcular = acciones.querySelector(".boton-primario");

  function textosActuales() {
    const actual = {};
    for (const [id, control] of controles) actual[id] = control.input.value;
    return actual;
  }

  function descartarResultado() {
    textosCalculados = null;
    pintarVacio(resultados);
  }

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const { valores, errores } = leerValores(controles);
    if (errores.length > 0) {
      descartarResultado();
      anuncio.textContent = errores.map((item) => item.mensaje).join(" ");
      errores[0].input.focus();
      return;
    }

    let salida;
    try {
      salida = normalizarSalida(def.calcular(valores));
    } catch (error) {
      const mensaje = error?.name === "ErrorValidacion"
        ? error.message
        : "No fue posible calcular con esos datos.";
      if (error?.campo && controles.has(error.campo)) {
        mostrarError(controles.get(error.campo), mensaje);
        controles.get(error.campo).input.focus();
      }
      descartarResultado();
      anuncio.textContent = mensaje;
      return;
    }

    textosCalculados = textosActuales();
    pintarResultados(resultados, salida);
    anuncio.textContent = salida
      .map((item) => {
        const unidad = item.unidadLarga || item.unidad;
        return `${item.titulo}: ${formatearNumero(item.valor, 2)} ${unidad}. ${item.interpretacion}`;
      })
      .join(" ");
    bloqueResultado.scrollIntoView({ block: "nearest", behavior: "auto" });
  });

  const gesto = crearGestoCalcular({
    solicitar() {
      formulario.requestSubmit(botonCalcular);
    },
  });
  botonCalcular.addEventListener("pointerdown", (evento) => gesto.alBajarPuntero(evento));
  botonCalcular.addEventListener("pointerup", (evento) => {
    gesto.alSubirPuntero(evento, punteroDentro(botonCalcular, evento));
  });
  botonCalcular.addEventListener("pointercancel", () => gesto.alCancelar());
  botonCalcular.addEventListener("click", (evento) => gesto.alClick(evento));

  acciones.querySelector(".boton-secundario").addEventListener("click", () => {
    formulario.reset();
    for (const control of controles.values()) {
      mostrarError(control, "");
    }
    descartarResultado();
    anuncio.textContent = "";
    controles.values().next().value.input.focus();
  });

  for (const control of controles.values()) {
    control.input.addEventListener("input", () => {
      mostrarError(control, "");
      if (!debeDescartarResultado(textosCalculados, textosActuales())) return;
      descartarResultado();
      anuncio.textContent = "";
    });
  }
}

function validarDefinicion(def) {
  if (!def || typeof def.calcular !== "function") {
    throw new Error("La calculadora necesita una función calcular.");
  }
  if (!Array.isArray(def.campos) || def.campos.length === 0) {
    throw new Error("La calculadora necesita al menos un campo.");
  }
  if (!Array.isArray(def.referencias) || def.referencias.length === 0) {
    throw new Error("La calculadora debe incluir al menos una referencia.");
  }
  if (def.estado !== "establecida" && def.estado !== "experimental") {
    throw new Error("El estado debe ser establecida o experimental.");
  }
}

function leerValores(controles) {
  const valores = {};
  const errores = [];
  for (const [id, control] of controles) {
    const texto = control.input.value;
    const { campo } = control;
    if (texto.trim() === "") {
      const mensaje = `${campo.etiqueta}: escriba un valor en ${campo.unidad}.`;
      mostrarError(control, mensaje);
      errores.push({ input: control.input, mensaje });
      continue;
    }
    const numero = parsearDecimal(texto);
    if (numero === null) {
      const mensaje = `${campo.etiqueta} debe ser un número. Use punto o coma decimal.`;
      mostrarError(control, mensaje);
      errores.push({ input: control.input, mensaje });
      continue;
    }
    if (numero < campo.min || numero > campo.max) {
      const mensaje = `${campo.etiqueta} debe estar entre ${textoNumero(campo.min)} y ${textoNumero(campo.max)} ${campo.unidad}.`;
      mostrarError(control, mensaje);
      errores.push({ input: control.input, mensaje });
      continue;
    }
    mostrarError(control, "");
    valores[id] = numero;
  }
  return { valores, errores };
}

function mostrarError(control, mensaje) {
  control.error.textContent = mensaje;
  if (mensaje) {
    control.input.setAttribute("aria-invalid", "true");
    control.input.classList.add("entrada-invalida");
  } else {
    control.input.removeAttribute("aria-invalid");
    control.input.classList.remove("entrada-invalida");
  }
}

function normalizarSalida(salida) {
  const lista = Array.isArray(salida) ? salida : [salida];
  if (lista.length === 0) {
    throw new Error("Sin resultado.");
  }
  for (const item of lista) {
    if (typeof item?.valor !== "number" || !Number.isFinite(item.valor)) {
      throw new Error("Resultado no numérico.");
    }
  }
  return lista;
}

function pintarVacio(contenedor) {
  contenedor.replaceChildren(
    el("p", {
      class: "resultado-vacio",
      text: "El resultado aparecerá aquí después de calcular.",
    }),
  );
}

function pintarResultados(contenedor, lista) {
  const fragmento = document.createDocumentFragment();
  for (const item of lista) {
    const nivel = ETIQUETAS_NIVEL[item.nivel] ? item.nivel : "info";
    const tarjeta = el("article", { class: `resultado nivel-${nivel}` });
    tarjeta.dataset.formula = item.titulo;
    tarjeta.append(
      el("h3", { text: item.titulo }),
      el("p", { class: "resultado-cifra" }, [
        el("span", { class: "resultado-valor", text: formatearNumero(item.valor, 2) }),
        el("span", { class: "resultado-unidad", text: ` ${item.unidad}` }),
      ]),
      el("p", { class: "nivel-leyenda" }, [
        el("span", { class: "nivel-etiqueta", text: ETIQUETAS_NIVEL[nivel] }),
        document.createTextNode(item.interpretacion ? ` ${item.interpretacion}` : ""),
      ]),
    );
    fragmento.append(tarjeta);
  }
  contenedor.replaceChildren(fragmento);
}

function punteroDentro(elemento, evento) {
  if (evento.target instanceof Node && elemento.contains(evento.target)) return true;
  if (typeof evento.clientX !== "number" || typeof evento.clientY !== "number") return false;
  const rect = elemento.getBoundingClientRect();
  return evento.clientX >= rect.left && evento.clientX <= rect.right
    && evento.clientY >= rect.top && evento.clientY <= rect.bottom;
}

function textoNumero(valor) {
  return String(valor).replace(".", ",");
}

function el(tag, attrs = {}, children = []) {
  const nodo = document.createElement(tag);
  for (const [clave, valor] of Object.entries(attrs)) {
    if (valor === undefined || valor === null) continue;
    if (clave === "class") nodo.className = valor;
    else if (clave === "text") nodo.textContent = valor;
    else if (clave === "for") nodo.htmlFor = valor;
    else nodo.setAttribute(clave, String(valor));
  }
  for (const hijo of children) nodo.append(hijo);
  return nodo;
}
