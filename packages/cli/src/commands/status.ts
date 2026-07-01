import fs from "node:fs";
import path from "node:path";
import { loadConfig, CONFIG_FILENAME } from "../utils/config.js";
import { logger } from "../utils/logger.js";

interface CheckResult {
  label: string;
  ok: boolean;
}

export async function statusCommand(): Promise<void> {
  logger.step("next-self-hosted-deploy status");

  const projectRoot = process.cwd();
  const config = loadConfig(projectRoot);

  if (config) {
    logger.info(`Proyecto:  ${config.projectName}`);
    logger.info(`Dominio:   ${config.domain}${config.useSsl ? " (SSL)" : ""}`);
    logger.info(`Puerto:    ${config.port}`);
    logger.info(`Rama:      ${config.branch}`);
    logger.info(`Backend:   ${config.backend?.backendType ?? "none"}`);
    logger.info(`Repo:      ${config.githubRepoUrl}`);
    console.log();
  }

  const projectName = config?.projectName;
  const checks: CheckResult[] = [
    {
      label: CONFIG_FILENAME,
      ok: config !== null,
    },
    {
      label: ".github/workflows/deploy.yml",
      ok: fs.existsSync(
        path.join(projectRoot, ".github", "workflows", "deploy.yml")
      ),
    },
    {
      label: projectName
        ? `deploy/${projectName}.service`
        : "deploy/<proyecto>.service",
      ok: projectName
        ? fs.existsSync(path.join(projectRoot, "deploy", `${projectName}.service`))
        : false,
    },
    {
      label: projectName
        ? `deploy/${projectName}.nginx.conf`
        : "deploy/<proyecto>.nginx.conf",
      ok: projectName
        ? fs.existsSync(
            path.join(projectRoot, "deploy", `${projectName}.nginx.conf`)
          )
        : false,
    },
    {
      label: "deploy/setup-runner.sh",
      ok: fs.existsSync(path.join(projectRoot, "deploy", "setup-runner.sh")),
    },
    {
      label: "deploy/README.md",
      ok: fs.existsSync(path.join(projectRoot, "deploy", "README.md")),
    },
  ];

  for (const check of checks) {
    if (check.ok) {
      logger.success(check.label);
    } else {
      logger.error(`${check.label} (falta)`);
    }
  }

  const allOk = checks.every((c) => c.ok);
  if (allOk) {
    logger.step(
      "Todo listo. Corre `npx next-self-hosted-deploy add-backend` si necesitas agregar un backend."
    );
  } else {
    logger.step(
      "Corre `npx next-self-hosted-deploy init` para generar lo que falta."
    );
  }
}
