import { execSync } from "node:child_process";

/**
 * Detecta la URL del remote `origin` del repo actual y la normaliza a HTTPS.
 * Devuelve null si no hay repo git o no hay remote configurado.
 */
export function detectGitHubRepoUrl(cwd: string): string | null {
  let raw: string;
  try {
    raw = execSync("git remote get-url origin", {
      cwd,
      stdio: ["ignore", "pipe", "ignore"],
      encoding: "utf-8",
    }).trim();
  } catch {
    return null;
  }
  if (!raw) return null;
  return normalizeGitUrl(raw);
}

/** git@github.com:user/repo.git -> https://github.com/user/repo */
export function normalizeGitUrl(url: string): string {
  let out = url.trim();

  const sshMatch = out.match(/^git@([^:]+):(.+)$/);
  if (sshMatch) {
    out = `https://${sshMatch[1]}/${sshMatch[2]}`;
  }

  out = out.replace(/^ssh:\/\/git@/, "https://");
  out = out.replace(/\.git$/, "");
  return out;
}
