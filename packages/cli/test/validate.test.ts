import { describe, it, expect } from "vitest";
import {
  isValidDomain,
  isValidPort,
  isValidProjectName,
  isValidBranch,
  serviceNameFromProject,
} from "../src/utils/validate.js";

describe("isValidDomain", () => {
  it("acepta dominios válidos", () => {
    expect(isValidDomain("myapp.com")).toBe(true);
    expect(isValidDomain("sub.myapp.com")).toBe(true);
    expect(isValidDomain("my-app.co.uk")).toBe(true);
  });

  it("rechaza dominios inválidos", () => {
    expect(isValidDomain("myapp")).toBe(false);
    expect(isValidDomain("-bad.com")).toBe(false);
    expect(isValidDomain("bad-.com")).toBe(false);
    expect(isValidDomain("con espacios.com")).toBe(false);
    expect(isValidDomain("")).toBe(false);
  });
});

describe("isValidPort", () => {
  it("acepta puertos válidos", () => {
    expect(isValidPort(3000)).toBe(true);
    expect(isValidPort("8080")).toBe(true);
    expect(isValidPort(1)).toBe(true);
    expect(isValidPort(65535)).toBe(true);
  });

  it("rechaza puertos inválidos", () => {
    expect(isValidPort(0)).toBe(false);
    expect(isValidPort(65536)).toBe(false);
    expect(isValidPort("abc")).toBe(false);
    expect(isValidPort(3.5)).toBe(false);
    expect(isValidPort(-1)).toBe(false);
  });
});

describe("isValidProjectName", () => {
  it("acepta nombres válidos", () => {
    expect(isValidProjectName("my-app")).toBe(true);
    expect(isValidProjectName("app2")).toBe(true);
  });

  it("rechaza nombres inválidos", () => {
    expect(isValidProjectName("My-App")).toBe(false);
    expect(isValidProjectName("-app")).toBe(false);
    expect(isValidProjectName("app con espacios")).toBe(false);
    expect(isValidProjectName("")).toBe(false);
  });
});

describe("isValidBranch", () => {
  it("acepta ramas válidas", () => {
    expect(isValidBranch("main")).toBe(true);
    expect(isValidBranch("release/v1")).toBe(true);
  });

  it("rechaza ramas inválidas", () => {
    expect(isValidBranch("")).toBe(false);
    expect(isValidBranch("con espacios")).toBe(false);
  });
});

describe("serviceNameFromProject", () => {
  it("normaliza el nombre a un service name válido", () => {
    expect(serviceNameFromProject("My App!")).toBe("my-app");
    expect(serviceNameFromProject("  Otra_App  ")).toBe("otra-app");
    expect(serviceNameFromProject("my-app")).toBe("my-app");
  });
});
