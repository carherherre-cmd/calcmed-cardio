import assert from "node:assert/strict";
import test from "node:test";
import { formatearNumero, redondear } from "../lib/redondeo.js";

test("redondea a 2 decimales", () => {
  assert.equal(redondear(1.818118685773, 2), 1.82);
  assert.equal(redondear(1.490711985, 2), 1.49);
  assert.equal(redondear(1.996421022275, 2), 2);
  assert.equal(redondear(2, 2), 2);
  assert.equal(redondear(1.225, 2), 1.23);
  assert.equal(redondear(1.224, 2), 1.22);
});

test("formatea con coma decimal y dos cifras", () => {
  assert.equal(formatearNumero(2, 2), "2,00");
  assert.equal(formatearNumero(1.8, 2), "1,80");
  assert.equal(formatearNumero(1.818118685773, 2), "1,82");
});

test("redondear rechaza valores no finitos", () => {
  assert.throws(() => redondear(Number.NaN, 2), TypeError);
  assert.throws(() => redondear(Number.POSITIVE_INFINITY, 2), TypeError);
  assert.throws(() => redondear(1.2, 1.5), RangeError);
});
