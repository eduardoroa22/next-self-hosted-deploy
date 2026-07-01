/**
 * Versión del runner de GitHub Actions que se usa si no se puede consultar
 * la última release (sin red, rate limit, etc).
 */
export const FALLBACK_RUNNER_VERSION = "2.319.1";

/**
 * Consulta la última versión estable del runner en la API pública de GitHub.
 * Nunca lanza: ante cualquier fallo devuelve FALLBACK_RUNNER_VERSION.
 */
export async function fetchLatestRunnerVersion(
  timeoutMs = 4000
): Promise<string> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const res = await fetch(
      "https://api.github.com/repos/actions/runner/releases/latest",
      {
        signal: controller.signal,
        headers: { Accept: "application/vnd.github+json" },
      }
    );
    clearTimeout(timer);
    if (!res.ok) return FALLBACK_RUNNER_VERSION;

    const data = (await res.json()) as { tag_name?: string };
    const version = data.tag_name?.replace(/^v/, "");
    if (version && /^\d+\.\d+\.\d+$/.test(version)) return version;
    return FALLBACK_RUNNER_VERSION;
  } catch {
    return FALLBACK_RUNNER_VERSION;
  }
}
