import { asegurarAviso } from "./aviso.js";
import { CALCULADORAS, CATEGORIAS } from "./registro.js";
import "./registrar-sw.js";

asegurarAviso();

const indice = document.querySelector("#indice");
if (!indice) {
  throw new Error("Falta el contenedor #indice.");
}

const fragmento = document.createDocumentFragment();

for (const categoria of CATEGORIAS) {
  const seccion = document.createElement("section");
  seccion.className = "categoria";
  const idTitulo = `cat-${categoria.id}`;
  seccion.setAttribute("aria-labelledby", idTitulo);

  const encabezado = document.createElement("div");
  encabezado.className = "categoria-encabezado";

  const titulo = document.createElement("h2");
  titulo.id = idTitulo;
  titulo.textContent = categoria.nombre;

  const descripcion = document.createElement("p");
  descripcion.textContent = categoria.descripcion;
  encabezado.append(titulo, descripcion);
  seccion.append(encabezado);

  const items = CALCULADORAS.filter((calculadora) => calculadora.categoria === categoria.id);
  if (items.length === 0) {
    const vacio = document.createElement("p");
    vacio.className = "proximamente";
    vacio.textContent = "Próximamente";
    seccion.append(vacio);
  } else {
    const lista = document.createElement("ul");
    lista.className = "lista-calc";
    for (const calculadora of items) {
      lista.append(crearTarjeta(calculadora));
    }
    seccion.append(lista);
  }

  fragmento.append(seccion);
}

indice.append(fragmento);

function crearTarjeta(calculadora) {
  const item = document.createElement("li");
  const enlace = document.createElement("a");
  enlace.className = "tarjeta-calc";
  enlace.href = calculadora.ruta;

  const estado = document.createElement("span");
  estado.className = `estado estado-${calculadora.estado}`;
  estado.textContent = calculadora.estado === "experimental" ? "Experimental" : "Establecida";

  const nombre = document.createElement("span");
  nombre.className = "tarjeta-nombre";
  nombre.textContent = calculadora.nombre;

  enlace.append(estado, nombre);

  if (calculadora.resumen) {
    const resumen = document.createElement("span");
    resumen.className = "tarjeta-resumen";
    resumen.textContent = calculadora.resumen;
    enlace.append(resumen);
  }

  item.append(enlace);
  return item;
}
