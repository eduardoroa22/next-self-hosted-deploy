import fs from "node:fs";
import path from "node:path";
import type { BackendAnswers } from "../prompts/backend.js";

export const CONFIG_FILENAME = "next-deploy.config.json";

/**
 * Configuración persistida por `init` en la raíz del proyecto del usuario.
 * Permite que `add-backend`, `status` y futuras regeneraciones no vuelvan
 * a preguntar todo desde cero.
 */
export interface DeployConfig {
  projectName: string;
  domain: string;
  port: number;
  branch: string;
  serviceName: string;
  serverUser: string;
  appDir: string;
  useSsl: boolean;
  hasCloudflare: boolean;
  hasIndexNow: boolean;
  githubRepoUrl: string;
  backend: BackendAnswers;
}

export function configPath(projectRoot: string): string {
  return path.join(projectRoot, CONFIG_FILENAME);
}

export function loadConfig(projectRoot: string): DeployConfig | null {
  const file = configPath(projectRoot);
  if (!fs.existsSync(file)) return null;
  try {
    const raw = JSON.parse(fs.readFileSync(file, "utf-8"));
    if (typeof raw !== "object" || raw === null) return null;
    return raw as DeployConfig;
  } catch {
    return null;
  }
}

export function saveConfig(projectRoot: string, config: DeployConfig): string {
  const file = configPath(projectRoot);
  fs.writeFileSync(file, JSON.stringify(config, null, 2) + "\n", "utf-8");
  return file;
}
