import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { renderTemplateFile } from "../utils/template.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATES_DIR = path.join(__dirname, "..", "..", "templates", "nginx");

export interface NginxOptions {
  projectName: string;
  domain: string;
  port: number;
  useSsl: boolean;
}

export function generateNginxConfig(options: NginxOptions): string {
  const templateFile = options.useSsl ? "ssl.conf" : "basic.conf";
  const templatePath = path.join(TEMPLATES_DIR, templateFile);

  return renderTemplateFile(templatePath, {
    PROJECT_NAME: options.projectName,
    DOMAIN: options.domain,
    PORT: String(options.port),
  });
}

export function writeNginxConfig(
  projectRoot: string,
  projectName: string,
  contents: string
): string {
  const outDir = path.join(projectRoot, "deploy");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, `${projectName}.nginx.conf`);
  fs.writeFileSync(outPath, contents, "utf-8");
  return outPath;
}
