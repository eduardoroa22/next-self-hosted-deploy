import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { renderTemplateFile } from "../utils/template.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE_PATH = path.join(
  __dirname,
  "..",
  "..",
  "templates",
  "systemd",
  "app.service"
);

export interface SystemdOptions {
  projectName: string;
  serviceName: string;
  serverUser: string;
  appDir: string;
  port: number;
}

export function generateSystemdService(options: SystemdOptions): string {
  return renderTemplateFile(TEMPLATE_PATH, {
    PROJECT_NAME: options.projectName,
    SERVICE_NAME: options.serviceName,
    SERVER_USER: options.serverUser,
    APP_DIR: options.appDir,
    PORT: String(options.port),
  });
}

export function writeSystemdService(
  projectRoot: string,
  projectName: string,
  contents: string
): string {
  const outDir = path.join(projectRoot, "deploy");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, `${projectName}.service`);
  fs.writeFileSync(outPath, contents, "utf-8");
  return outPath;
}
