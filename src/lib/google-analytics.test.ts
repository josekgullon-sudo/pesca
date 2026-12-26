import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { idMedicionGA4 } from "./google-analytics";

describe("identificador de Google Analytics 4", () => {
  it("sin nada configurado, no hay GA4", () => {
    assert.equal(idMedicionGA4({}), null);
  });

  it("lee GA_MEASUREMENT_ID", () => {
    assert.equal(idMedicionGA4({ GA_MEASUREMENT_ID: "G-1X9X0TWV6Y" }), "G-1X9X0TWV6Y");
  });

  it("acepta también NEXT_PUBLIC_GA_MEASUREMENT_ID", () => {
    assert.equal(
      idMedicionGA4({ NEXT_PUBLIC_GA_MEASUREMENT_ID: " g-1x9x0twv6y " }),
      "G-1X9X0TWV6Y",
    );
  });

  it("descarta valores que no tienen formato de GA4", () => {
    assert.equal(idMedicionGA4({ GA_MEASUREMENT_ID: "UA-123-1" }), null);
    assert.equal(idMedicionGA4({ GA_MEASUREMENT_ID: "G-ABC');alert(1)//" }), null);
  });
});
