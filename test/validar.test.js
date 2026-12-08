import assert from "node:assert/strict";
import test from "node:test";
import { ErrorValidacion, parsearDecimal, validarPesoKg, validarTallaCm } from "../lib/validar.js";

test("parsearDecimal acepta punto y coma", () => {
  assert.equal(parsearDecimal("70"), 70);
  assert.equal(parsearDecimal("70.5"), 70.5);
  assert.equal(parsearDecimal("70,5"), 70.5);
  assert.equal(parsearDecimal("  80 "), 80);
  assert.equal(parsearDecimal(""), null);
  assert.equal(parsearDecimal("abc"), null);
  assert.equal(parsearDecimal("1,2,3"), null);
  assert.equal(parsearDecimal("70."), null);
  assert.equal(parsearDecimal("1e2"), null);
});

test("validarPesoKg y validarTallaCm rechazan fuera de rango", () => {
  assert.equal(validarPesoKg(1), 1);
  assert.equal(validarPesoKg(350), 350);
  assert.equal(validarTallaCm(30), 30);
  assert.equal(validarTallaCm(250), 250);

  assert.throws(() => validarPesoKg(0), (error) => {
    assert.ok(error instanceof ErrorValidacion);
    assert.equal(error.campo, "pesoKg");
    assert.match(error.message, /entre 1 y 350 kg/);
    return true;
  });
  assert.throws(() => validarPesoKg(351), ErrorValidacion);
  assert.throws(() => validarTallaCm(29), (error) => {
    assert.ok(error instanceof ErrorValidacion);
    assert.equal(error.campo, "tallaCm");
    assert.match(error.message, /entre 30 y 250 cm/);
    return true;
  });
  assert.throws(() => validarTallaCm(251), ErrorValidacion);
  assert.throws(() => validarPesoKg(Number.NaN), ErrorValidacion);
});
