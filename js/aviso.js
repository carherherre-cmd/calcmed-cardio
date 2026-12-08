export const AVISO_APOYO = "Herramienta de apoyo. No sustituye el juicio clínico.";

/** Garantiza el aviso fijo aunque la página nueva olvide pegarlo en el HTML. */
export function asegurarAviso() {
  const existente = document.querySelector(".aviso-fijo");
  if (existente) {
    if (!existente.textContent.includes("No sustituye el juicio clínico")) {
      existente.textContent = AVISO_APOYO;
    }
    return existente;
  }

  const aviso = document.createElement("p");
  aviso.className = "aviso-fijo";
  aviso.setAttribute("role", "note");
  aviso.textContent = AVISO_APOYO;
  document.body.append(aviso);
  return aviso;
}
