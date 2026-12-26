import { test } from "node:test";
import assert from "node:assert/strict";
import {
  actividadDe,
  diasHasta,
  especiesDelDia,
  estaAbierta,
  PERIODOS_HABILES,
  trazoLuna,
} from "./actividad";

const barbo = PERIODOS_HABILES.find((p) => p.slug === "barbo")!;
const boga = PERIODOS_HABILES.find((p) => p.slug === "boga-de-rio")!;

test("los cortes de actividad", () => {
  assert.equal(actividadDe(73).clave, "excelente");
  assert.equal(actividadDe(55).clave, "buena");
  assert.equal(actividadDe(40).clave, "moderada");
  assert.equal(actividadDe(26).clave, "floja");
});

test("barbo gitano: abierto del 1 de julio al 25 de febrero, ambos incluidos", () => {
  assert.ok(estaAbierta(barbo, 7, 1));
  assert.ok(estaAbierta(barbo, 12, 26));
  assert.ok(estaAbierta(barbo, 2, 25));
  assert.ok(!estaAbierta(barbo, 2, 26));
  assert.ok(!estaAbierta(barbo, 6, 30));
});

test("boga de río: abierta del 1 de mayo al 31 de enero", () => {
  assert.ok(estaAbierta(boga, 1, 31));
  assert.ok(!estaAbierta(boga, 2, 1));
  assert.ok(!estaAbierta(boga, 4, 30));
  assert.ok(estaAbierta(boga, 5, 1));
});

test("días hasta una fecha, dando la vuelta al año", () => {
  assert.equal(diasHasta(2026, 12, 26, [2, 25]), 61);
  assert.equal(diasHasta(2026, 12, 26, [12, 26]), 0);
  assert.equal(diasHasta(2026, 3, 1, [7, 1]), 122);
});

test("el 26 de diciembre no hay ninguna de la lista en veda", () => {
  const dia = especiesDelDia(2026, 12, 26);
  assert.ok(dia.every((e) => e.abierta));
  assert.match(dia.find((e) => e.slug === "barbo")!.detalle, /25 de febrero/);
});

test("en marzo el barbo y la boga están en veda", () => {
  const dia = especiesDelDia(2027, 3, 10);
  assert.equal(dia.find((e) => e.slug === "barbo")!.abierta, false);
  assert.equal(dia.find((e) => e.slug === "boga-de-rio")!.abierta, false);
  assert.match(dia.find((e) => e.slug === "barbo")!.detalle, /1 de julio/);
});

test("la luna: nada en nueva, círculo en llena, lados según crezca o mengüe", () => {
  assert.equal(trazoLuna(0, true), null);
  assert.match(trazoLuna(1, true)!, /A 50 50 0 1 1/);
  // Creciente: semicírculo por la derecha (barrido 1); menguante, por la izquierda.
  assert.match(trazoLuna(0.3, true)!, /^M 50 0 A 50 50 0 0 1 50 100/);
  assert.match(trazoLuna(0.3, false)!, /^M 50 0 A 50 50 0 0 0 50 100/);
  // Cuarto: el terminador es una recta (rx = 0).
  assert.match(trazoLuna(0.5, true)!, /A 0 50/);
});
