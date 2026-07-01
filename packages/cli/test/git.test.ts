import { describe, it, expect } from "vitest";
import { normalizeGitUrl } from "../src/utils/git.js";

describe("normalizeGitUrl", () => {
  it("convierte SSH a HTTPS", () => {
    expect(normalizeGitUrl("git@github.com:user/repo.git")).toBe(
      "https://github.com/user/repo"
    );
  });

  it("quita el sufijo .git de URLs HTTPS", () => {
    expect(normalizeGitUrl("https://github.com/user/repo.git")).toBe(
      "https://github.com/user/repo"
    );
  });

  it("deja intactas URLs HTTPS limpias", () => {
    expect(normalizeGitUrl("https://github.com/user/repo")).toBe(
      "https://github.com/user/repo"
    );
  });

  it("soporta ssh:// explícito", () => {
    expect(normalizeGitUrl("ssh://git@github.com/user/repo.git")).toBe(
      "https://github.com/user/repo"
    );
  });
});
