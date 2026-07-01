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
  "scripts",
  "setup-runner.sh"
);

export interface SetupScriptOptions {
  projectName: string;
  githubRepoUrl: string;
  runnerToken: string;
  runnerVersion: string;
  serviceName: string;
}

export function generateSetupScript(options: SetupScriptOptions): string {
  return renderTemplateFile(TEMPLATE_PATH, {
    PROJECT_NAME: options.projectName,
    GITHUB_REPO_URL: options.githubRepoUrl,
    RUNNER_TOKEN: options.runnerToken,
    RUNNER_VERSION: options.runnerVersion,
    SERVICE_NAME: options.serviceName,
  });
}

export function writeSetupScript(
  projectRoot: string,
  contents: string
): string {
  const outDir = path.join(projectRoot, "deploy");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "setup-runner.sh");
  fs.writeFileSync(outPath, contents, { encoding: "utf-8", mode: 0o755 });
  return outPath;
}

export function generateDeployReadme(options: {
  projectName: string;
  domain: string;
  serviceName: string;
}): string {
  return `# Deploy de ${options.projectName}

Archivos generados por \`next-self-hosted-deploy\`. Sigue estos pasos en orden.

## 1. Copiar archivos al servidor

\`\`\`bash
scp deploy/${options.projectName}.service deploy/${options.projectName}.nginx.conf deploy/setup-runner.sh \\
  usuario@tu-servidor:~/
\`\`\`

## 2. Generar un runner token

En GitHub: \`Settings > Actions > Runners > New self-hosted runner\`, copia el token
y pégalo en \`deploy/setup-runner.sh\` (o exporta \`RUNNER_TOKEN\` antes de correrlo).

## 3. Ejecutar el setup en el servidor (una sola vez)

\`\`\`bash
chmod +x setup-runner.sh
./setup-runner.sh
\`\`\`

Esto instala el runner de GitHub Actions, lo registra como servicio, configura
sudo sin contraseña para reiniciar \`${options.serviceName}\`, instala Nginx y
deja la configuración de systemd + Nginx activa.

## 4. Configurar DNS

Apunta \`${options.domain}\` (y \`www.${options.domain}\`) al servidor.

## 5. (Opcional) Activar SSL

\`\`\`bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d ${options.domain} -d www.${options.domain}
\`\`\`

## 6. Deploy

Haz push a la rama configurada. El workflow \`.github/workflows/deploy.yml\`
se ejecutará en el self-hosted runner y reiniciará \`${options.serviceName}\`.
`;
}

export function writeDeployReadme(projectRoot: string, contents: string): string {
  const outDir = path.join(projectRoot, "deploy");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "README.md");
  fs.writeFileSync(outPath, contents, "utf-8");
  return outPath;
}
