import fs from "node:fs";
import path from "node:path";
import { logger } from "../utils/logger.js";

interface CheckResult {
  label: string;
  ok: boolean;
}

export async function statusCommand(): Promise<void> {
  logger.step("next-self-hosted-deploy status");

  const projectRoot = process.cwd();
  const checks: CheckResult[] = [
    {
      label: ".github/workflows/deploy.yml",
      ok: fs.existsSync(
        path.join(projectRoot, ".github", "workflows", "deploy.yml")
      ),
    },
    {
      label: "deploy/ (systemd + nginx + setup-runner.sh)",
      ok: fs.existsSync(path.join(projectRoot, "deploy")),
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
    logger.step("Todo listo. Corre `npx next-self-hosted-deploy add-backend` si necesitas agregar un backend.");
  } else {
    logger.step("Corre `npx next-self-hosted-deploy init` para generar lo que falta.");
  }
}
