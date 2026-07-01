import path from "node:path";
import fs from "node:fs";
import ora from "ora";
import { askProjectQuestions } from "../prompts/project.js";
import { askBackendQuestions } from "../prompts/backend.js";
import { askCloudflareQuestions } from "../prompts/cloudflare.js";
import { generateWorkflow, writeWorkflow } from "../generators/workflow.js";
import { generateSystemdService, writeSystemdService } from "../generators/systemd.js";
import { generateNginxConfig, writeNginxConfig } from "../generators/nginx.js";
import {
  generateSetupScript,
  writeSetupScript,
  generateDeployReadme,
  writeDeployReadme,
} from "../generators/setup-script.js";
import { serviceNameFromProject } from "../utils/validate.js";
import { logger } from "../utils/logger.js";

export async function initCommand(): Promise<void> {
  logger.step("next-self-hosted-deploy init");

  const project = await askProjectQuestions();
  const cloudflare = await askCloudflareQuestions();
  const backend = await askBackendQuestions(project.projectName);

  const serviceName = serviceNameFromProject(project.projectName);
  const projectRoot = process.cwd();

  const spinner = ora("Generando archivos de deploy...").start();

  try {
    const workflow = generateWorkflow({
      projectName: project.projectName,
      serviceName,
      branch: project.branch,
      domain: project.domain,
      backend,
      hasCloudflare: cloudflare.hasCloudflare,
      hasIndexNow: cloudflare.hasIndexNow,
    });
    const workflowPath = writeWorkflow(projectRoot, workflow);

    const systemdService = generateSystemdService({
      projectName: project.projectName,
      serviceName,
      serverUser: "deploy",
      appDir: `/home/deploy/${project.projectName}`,
      port: project.port,
    });
    const servicePath = writeSystemdService(
      projectRoot,
      project.projectName,
      systemdService
    );

    const nginxConfig = generateNginxConfig({
      projectName: project.projectName,
      domain: project.domain,
      port: project.port,
      useSsl: false,
    });
    const nginxPath = writeNginxConfig(
      projectRoot,
      project.projectName,
      nginxConfig
    );

    const setupScript = generateSetupScript({
      projectName: project.projectName,
      githubRepoUrl: `https://github.com/USER/${project.projectName}`,
      runnerToken: "REEMPLAZA_CON_TU_RUNNER_TOKEN",
      runnerVersion: "2.319.1",
      serviceName,
    });
    const setupScriptPath = writeSetupScript(projectRoot, setupScript);

    const deployReadme = generateDeployReadme({
      projectName: project.projectName,
      domain: project.domain,
      serviceName,
    });
    const deployReadmePath = writeDeployReadme(projectRoot, deployReadme);

    spinner.succeed("Archivos de deploy generados");

    for (const p of [
      workflowPath,
      servicePath,
      nginxPath,
      setupScriptPath,
      deployReadmePath,
    ]) {
      logger.success(path.relative(projectRoot, p));
    }

    logger.step("Próximos pasos");
    logger.info("Lee deploy/README.md para las instrucciones paso a paso.");
  } catch (error) {
    spinner.fail("Falló la generación de archivos");
    throw error;
  }
}

export function ensureNotAlreadyInitialized(projectRoot: string): boolean {
  const workflowPath = path.join(
    projectRoot,
    ".github",
    "workflows",
    "deploy.yml"
  );
  return !fs.existsSync(workflowPath);
}
