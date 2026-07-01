import { describe, it, expect } from "vitest";
import { renderTemplate } from "../src/utils/template.js";

describe("renderTemplate", () => {
  it("reemplaza variables __VAR__", () => {
    const out = renderTemplate("hola __NAME__ en __DOMAIN__", {
      NAME: "my-app",
      DOMAIN: "myapp.com",
    });
    expect(out).toBe("hola my-app en myapp.com");
  });

  it("deja intactas las variables no definidas", () => {
    const out = renderTemplate("valor: __UNKNOWN__", {});
    expect(out).toBe("valor: __UNKNOWN__");
  });

  it("no toca la sintaxis de GitHub Actions ${{ }}", () => {
    const raw = "token: ${{ secrets.CF_API_TOKEN }}";
    expect(renderTemplate(raw, { CF_API_TOKEN: "nope" })).toBe(raw);
  });

  it("incluye bloques ##IF cuando el flag es true", () => {
    const raw = "a\n##IF:FLAG\nb\n##ENDIF:FLAG\nc";
    expect(renderTemplate(raw, {}, { FLAG: true })).toBe("a\nb\nc");
  });

  it("excluye bloques ##IF cuando el flag es false o no existe", () => {
    const raw = "a\n##IF:FLAG\nb\n##ENDIF:FLAG\nc";
    expect(renderTemplate(raw, {}, { FLAG: false })).toBe("a\nc");
    expect(renderTemplate(raw, {}, {})).toBe("a\nc");
  });

  it("soporta bloques ##IF anidados", () => {
    const raw = "a\n##IF:A\nb\n##IF:B\nc\n##ENDIF:B\nd\n##ENDIF:A\ne";
    expect(renderTemplate(raw, {}, { A: true, B: false })).toBe("a\nb\nd\ne");
    expect(renderTemplate(raw, {}, { A: false, B: true })).toBe("a\ne");
    expect(renderTemplate(raw, {}, { A: true, B: true })).toBe(
      "a\nb\nc\nd\ne"
    );
  });

  it("sustituye variables dentro de bloques condicionales", () => {
    const raw = "##IF:X\nhola __NAME__\n##ENDIF:X";
    expect(renderTemplate(raw, { NAME: "app" }, { X: true })).toBe("hola app");
  });
});
