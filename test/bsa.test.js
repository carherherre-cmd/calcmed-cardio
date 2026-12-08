import assert from "node:assert/strict";
import test from "node:test";
import { bsaDuBois, bsaMosteller, interpretarBsa } from "../lib/formulas/bsa.js";
import { redondear } from "../lib/redondeo.js";
import { ErrorValidacion } from "../lib/validar.js";

// Valores independientes (raíz y potencias con 80 cifras) redondeados a 2 decimales.
const CASOS = [
  {
    pesoKg: 70,
    tallaCm: 170,
    mosteller: 1.818118685773,
    dubois: 1.809707801753,
    mosteller2: 1.82,
    dubois2: 1.81,
  },
  {
    pesoKg: 80,
    tallaCm: 180,
    mosteller: 2,
    dubois: 1.996421022275,
    mosteller2: 2,
    dubois2: 2,
  },
  {
    pesoKg: 75,
    tallaCm: 175,
    mosteller: 1.909406539565,
    dubois: 1.903136531924,
    mosteller2: 1.91,
    dubois2: 1.9,
  },
  {
    pesoKg: 50,
    tallaCm: 160,
    mosteller: 1.490711985,
    dubois: 1.501120524208,
    mosteller2: 1.49,
    dubois2: 1.5,
  },
];

test("Mosteller coincide con valores conocidos y redondea a 2 decimales", () => {
  for (const caso of CASOS) {
    const bruto = bsaMosteller(caso);
    assert.ok(
      Math.abs(bruto - caso.mosteller) < 1e-9,
      `Mosteller ${caso.pesoKg} kg, ${caso.tallaCm} cm: ${bruto}`,
    );
    assert.equal(redondear(bruto, 2), caso.mosteller2);
  }
});

test("DuBois coincide con valores conocidos y redondea a 2 decimales", () => {
  for (const caso of CASOS) {
    const bruto = bsaDuBois(caso);
    assert.ok(
      Math.abs(bruto - caso.dubois) < 1e-9,
      `DuBois ${caso.pesoKg} kg, ${caso.tallaCm} cm: ${bruto}`,
    );
    assert.equal(redondear(bruto, 2), caso.dubois2);
  }
});

test("Mosteller de 180 cm y 80 kg es exactamente 2", () => {
  assert.equal(bsaMosteller({ pesoKg: 80, tallaCm: 180 }), 2);
});

test("acepta los límites inclusivos del rango", () => {
  for (const fn of [bsaMosteller, bsaDuBois]) {
    assert.ok(fn({ pesoKg: 1, tallaCm: 30 }) > 0);
    assert.ok(fn({ pesoKg: 350, tallaCm: 250 }) > 0);
  }
});

test("rechaza peso y talla fuera de rango", () => {
  const fuera = [
    { pesoKg: 0.999, tallaCm: 170, campo: "pesoKg" },
    { pesoKg: 350.001, tallaCm: 170, campo: "pesoKg" },
    { pesoKg: 70, tallaCm: 29.999, campo: "tallaCm" },
    { pesoKg: 70, tallaCm: 250.001, campo: "tallaCm" },
  ];

  for (const fn of [bsaMosteller, bsaDuBois]) {
    for (const datos of fuera) {
      assert.throws(() => fn(datos), (error) => {
        assert.ok(error instanceof ErrorValidacion);
        assert.equal(error.campo, datos.campo);
        return true;
      });
    }
    assert.throws(() => fn({ pesoKg: Number.NaN, tallaCm: 170 }), ErrorValidacion);
    assert.throws(() => fn({ pesoKg: 70, tallaCm: Number.POSITIVE_INFINITY }), ErrorValidacion);
    assert.throws(() => fn({ pesoKg: "70", tallaCm: 170 }), ErrorValidacion);
  }
});

test("la interpretación describe el intervalo adulto y no clasifica talla baja", () => {
  assert.equal(interpretarBsa(1.82, { tallaCm: 170 }).nivel, "normal");
  assert.equal(interpretarBsa(1.49, { tallaCm: 170 }).nivel, "atencion");
  assert.equal(interpretarBsa(2.01, { tallaCm: 170 }).nivel, "atencion");
  assert.equal(interpretarBsa(1.5, { tallaCm: 150 }).nivel, "normal");
  assert.equal(interpretarBsa(2, { tallaCm: 170 }).nivel, "normal");
  assert.equal(interpretarBsa(0.5, { tallaCm: 100 }).nivel, "info");
  assert.match(interpretarBsa(1.82, { tallaCm: 170 }).interpretacion, /No es un punto de corte diagnóstico/);
});
