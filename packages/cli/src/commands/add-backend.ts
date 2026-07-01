import ora from "ora";
import { askBackendQuestions } from "../prompts/backend.js";
import { generateWorkflow, writeWorkflow } from "../generators/workflow.js";
import { askProjectQuestions } from "../prompts/project.js";
import { askCloudflareQuestions } from "../prompts/cloudflare.js";
import { serviceNameFromProject } from "../utils/validate.js";
import { logger } from "../utils/logger.js";

/**
 * Regenera .github/workflows/deploy.yml agregando un backend a un proyecto
 * que ya corrió `init` sin backend.
 */
export async function addBackendCommand(): Promise<void> {
  logger.step("next-self-hosted-deploy add-backend");
  logger.warn(
    "Este comando vuelve a preguntar los datos del proyecto para regenerar el workflow."
  );

  const project = await askProjectQuestions();
  const cloudflare = await askCloudflareQuestions();
  const backend = await askBackendQuestions(project.projectName);
  const serviceName = serviceNameFromProject(project.projectName);

  const spinner = ora("Regenerando .github/workflows/deploy.yml...").start();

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
    const workflowPath = writeWorkflow(process.cwd(), workflow);
    spinner.succeed(`Workflow actualizado: ${workflowPath}`);
  } catch (error) {
    spinner.fail("Falló la actualización del workflow");
    throw error;
  }
}
