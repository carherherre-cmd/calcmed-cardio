import assert from "node:assert/strict";
import test from "node:test";
import { crearGestoCalcular, debeDescartarResultado } from "../js/gesto-calcular.js";

function evento() {
  return {
    button: 0,
    defaultPrevented: false,
    preventDefault() {
      this.defaultPrevented = true;
    },
  };
}

test("el primer toque calcula una sola vez aunque después llegue el click", () => {
  const envios = [];
  let liberar = () => {};
  const gesto = crearGestoCalcular({
    solicitar: () => envios.push("calc"),
    programar: (fn) => {
      liberar = fn;
    },
  });

  const bajada = evento();
  gesto.alBajarPuntero(bajada);
  assert.equal(bajada.defaultPrevented, true);

  gesto.alSubirPuntero(evento(), true);
  gesto.alClick(evento());
  assert.deepEqual(envios, ["calc"]);

  liberar();
  gesto.alClick(evento());
  assert.deepEqual(envios, ["calc", "calc"]);
});

test("soltar el puntero fuera del botón no calcula", () => {
  const envios = [];
  const gesto = crearGestoCalcular({
    solicitar: () => envios.push("calc"),
    programar: () => {},
  });
  gesto.alBajarPuntero(evento());
  gesto.alSubirPuntero(evento(), false);
  gesto.alClick(evento());
  assert.deepEqual(envios, []);
});

test("el click de teclado, sin puntero, calcula una vez", () => {
  const envios = [];
  const gesto = crearGestoCalcular({
    solicitar: () => envios.push("calc"),
    programar: () => {},
  });
  gesto.alClick(evento());
  assert.deepEqual(envios, ["calc"]);
});

test("un input con el mismo texto no descarta el resultado del primer cálculo", () => {
  const calculado = { pesoKg: "70", tallaCm: "170" };
  assert.equal(debeDescartarResultado(calculado, { pesoKg: "70", tallaCm: "170" }), false);
});

test("editar un campo después de calcular descarta el resultado", () => {
  const calculado = { pesoKg: "70", tallaCm: "170" };
  assert.equal(debeDescartarResultado(calculado, { pesoKg: "70", tallaCm: "171" }), true);
  assert.equal(debeDescartarResultado(calculado, { pesoKg: "71", tallaCm: "170" }), true);
});

test("sin resultado previo no hay nada que descartar", () => {
  assert.equal(debeDescartarResultado(null, { tallaCm: "170" }), false);
});
