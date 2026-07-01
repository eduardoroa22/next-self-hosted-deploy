import ora from "ora";
import { askBackendQuestions } from "../prompts/backend.js";
import { generateWorkflow, writeWorkflow } from "../generators/workflow.js";
import { loadConfig, saveConfig } from "../utils/config.js";
import { logger } from "../utils/logger.js";

/**
 * Agrega (o cambia) el backend de un proyecto ya inicializado, reutilizando
 * la configuración guardada por `init` — solo pregunta lo relativo al backend.
 */
export async function addBackendCommand(): Promise<void> {
  logger.step("next-self-hosted-deploy add-backend");

  const projectRoot = process.cwd();
  const config = loadConfig(projectRoot);

  if (!config) {
    logger.error(
      "No se encontró next-deploy.config.json. Corre primero `npx next-self-hosted-deploy init`."
    );
    process.exitCode = 1;
    return;
  }

  const backend = await askBackendQuestions(config.projectName);

  const spinner = ora("Regenerando .github/workflows/deploy.yml...").start();

  try {
    const workflow = generateWorkflow({
      projectName: config.projectName,
      serviceName: config.serviceName,
      branch: config.branch,
      domain: config.domain,
      backend,
      hasCloudflare: config.hasCloudflare,
      hasIndexNow: config.hasIndexNow,
    });
    const workflowPath = writeWorkflow(projectRoot, workflow);

    saveConfig(projectRoot, { ...config, backend });

    spinner.succeed(`Workflow actualizado: ${workflowPath}`);
    logger.info("next-deploy.config.json actualizado con el nuevo backend.");

    if (backend.backendType !== "none") {
      logger.warn(
        `Recuerda crear el servicio systemd del backend (${backend.backendServiceName}) en el servidor.`
      );
    }
  } catch (error) {
    spinner.fail("Falló la actualización del workflow");
    throw error;
  }
}
