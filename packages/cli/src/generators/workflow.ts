import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { renderTemplateFile } from "../utils/template.js";
import type { BackendAnswers } from "../prompts/backend.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATES_DIR = path.join(__dirname, "..", "..", "templates", "workflow");

export interface WorkflowOptions {
  projectName: string;
  serviceName: string;
  branch: string;
  domain: string;
  backend: BackendAnswers;
  hasCloudflare: boolean;
  hasIndexNow: boolean;
}

export function generateWorkflow(options: WorkflowOptions): string {
  const templateFile =
    options.backend.backendType === "none"
      ? "nextjs-only.yml"
      : options.backend.backendType === "node"
      ? "nextjs-node.yml"
      : "nextjs-agnostic.yml";

  const templatePath = path.join(TEMPLATES_DIR, templateFile);

  return renderTemplateFile(
    templatePath,
    {
      PROJECT_NAME: options.projectName,
      SERVICE_NAME: options.serviceName,
      BRANCH: options.branch,
      DOMAIN: options.domain,
      BACKEND_DIR: options.backend.backendDir ?? "server",
      BACKEND_SERVICE_NAME:
        options.backend.backendServiceName ?? `${options.projectName}-backend`,
      BACKEND_BUILD_COMMAND:
        options.backend.backendBuildCommand ?? "echo 'sin comando de build'",
    },
    {
      CLOUDFLARE: options.hasCloudflare,
      INDEXNOW: options.hasIndexNow,
    }
  );
}

export function writeWorkflow(projectRoot: string, contents: string): string {
  const outDir = path.join(projectRoot, ".github", "workflows");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "deploy.yml");
  fs.writeFileSync(outPath, contents, "utf-8");
  return outPath;
}
