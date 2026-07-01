import path from "node:path";
import ora from "ora";
import {
  askProjectQuestions,
  deriveAppDir,
  PROJECT_DEFAULTS,
  type ProjectAnswers,
} from "../prompts/project.js";
import { askBackendQuestions, type BackendAnswers } from "../prompts/backend.js";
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
import { serviceNameFromProject, isValidPort } from "../utils/validate.js";
import { loadConfig, saveConfig, type DeployConfig } from "../utils/config.js";
import { detectGitHubRepoUrl } from "../utils/git.js";
import { fetchLatestRunnerVersion } from "../utils/runner-version.js";
import { logger } from "../utils/logger.js";

export interface InitOptions {
  yes?: boolean;
  name?: string;
  domain?: string;
  port?: string;
  branch?: string;
  ssl?: boolean;
}

export async function initCommand(options: InitOptions = {}): Promise<void> {
  logger.step("next-self-hosted-deploy init");

  const projectRoot = process.cwd();
  const existing = loadConfig(projectRoot);
  if (existing) {
    logger.info(
      "Se encontró next-deploy.config.json — se usará como valores por defecto."
    );
  }

  if (options.port !== undefined && !isValidPort(options.port)) {
    throw new Error(`Puerto inválido: ${options.port}`);
  }

  const flagDefaults: Partial<ProjectAnswers> = {
    ...(options.name ? { projectName: options.name } : {}),
    ...(options.domain ? { domain: options.domain } : {}),
    ...(options.port ? { port: Number(options.port) } : {}),
    ...(options.branch ? { branch: options.branch } : {}),
    ...(options.ssl !== undefined ? { useSsl: options.ssl } : {}),
  };

  const configDefaults: Partial<ProjectAnswers> = existing
    ? {
        projectName: existing.projectName,
        domain: existing.domain,
        port: existing.port,
        branch: existing.branch,
        serverUser: existing.serverUser,
        appDir: existing.appDir,
        useSsl: existing.useSsl,
      }
    : {};

  let project: ProjectAnswers;
  let cloudflare: { hasCloudflare: boolean; hasIndexNow: boolean };
  let backend: BackendAnswers;

  if (options.yes) {
    // Modo no-interactivo: config existente > flags > defaults.
    const merged = { ...PROJECT_DEFAULTS, ...configDefaults, ...flagDefaults };
    project = {
      ...merged,
      appDir:
        merged.appDir || deriveAppDir(merged.serverUser, merged.projectName),
    };
    cloudflare = existing
      ? { hasCloudflare: existing.hasCloudflare, hasIndexNow: existing.hasIndexNow }
      : { hasCloudflare: false, hasIndexNow: false };
    backend = existing?.backend ?? { backendType: "none" };
    logger.info(
      `Modo no-interactivo: ${project.projectName} → ${project.domain} (puerto ${project.port}, rama ${project.branch})`
    );
  } else {
    project = await askProjectQuestions({ ...configDefaults, ...flagDefaults });
    cloudflare = await askCloudflareQuestions();
    backend = await askBackendQuestions(project.projectName);
  }

  const serviceName = serviceNameFromProject(project.projectName);

  const spinner = ora("Detectando repositorio y versión del runner...").start();
  const githubRepoUrl =
    existing?.githubRepoUrl && !options.yes
      ? existing.githubRepoUrl
      : detectGitHubRepoUrl(projectRoot) ??
        existing?.githubRepoUrl ??
        `https://github.com/USER/${project.projectName}`;
  const runnerVersion = await fetchLatestRunnerVersion();
  spinner.text = "Generando archivos de deploy...";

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
      serverUser: project.serverUser,
      appDir: project.appDir,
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
      useSsl: project.useSsl,
    });
    const nginxPath = writeNginxConfig(
      projectRoot,
      project.projectName,
      nginxConfig
    );

    const setupScript = generateSetupScript({
      projectName: project.projectName,
      githubRepoUrl,
      runnerToken: "REEMPLAZA_CON_TU_RUNNER_TOKEN",
      runnerVersion,
      serviceName,
    });
    const setupScriptPath = writeSetupScript(projectRoot, setupScript);

    const deployReadme = generateDeployReadme({
      projectName: project.projectName,
      domain: project.domain,
      serviceName,
    });
    const deployReadmePath = writeDeployReadme(projectRoot, deployReadme);

    const config: DeployConfig = {
      projectName: project.projectName,
      domain: project.domain,
      port: project.port,
      branch: project.branch,
      serviceName,
      serverUser: project.serverUser,
      appDir: project.appDir,
      useSsl: project.useSsl,
      hasCloudflare: cloudflare.hasCloudflare,
      hasIndexNow: cloudflare.hasIndexNow,
      githubRepoUrl,
      backend,
    };
    const configFilePath = saveConfig(projectRoot, config);

    spinner.succeed("Archivos de deploy generados");

    for (const p of [
      workflowPath,
      servicePath,
      nginxPath,
      setupScriptPath,
      deployReadmePath,
      configFilePath,
    ]) {
      logger.success(path.relative(projectRoot, p));
    }

    if (githubRepoUrl.includes("github.com/USER/")) {
      logger.warn(
        "No se detectó un remote de git — edita la URL del repo en deploy/setup-runner.sh."
      );
    }

    logger.step("Próximos pasos");
    logger.info("Lee deploy/README.md para las instrucciones paso a paso.");
  } catch (error) {
    spinner.fail("Falló la generación de archivos");
    throw error;
  }
}
