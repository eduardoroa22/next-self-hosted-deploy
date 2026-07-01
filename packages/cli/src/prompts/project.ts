import inquirer from "inquirer";
import {
  isValidDomain,
  isValidPort,
  isValidProjectName,
  isValidBranch,
} from "../utils/validate.js";

export interface ProjectAnswers {
  projectName: string;
  domain: string;
  port: number;
  branch: string;
  serverUser: string;
  appDir: string;
  useSsl: boolean;
}

export const PROJECT_DEFAULTS: ProjectAnswers = {
  projectName: "my-app",
  domain: "myapp.com",
  port: 3000,
  branch: "main",
  serverUser: "deploy",
  appDir: "", // se deriva de serverUser + projectName si queda vacío
  useSsl: true,
};

export function deriveAppDir(serverUser: string, projectName: string): string {
  return `/home/${serverUser}/${projectName}`;
}

export async function askProjectQuestions(
  defaults: Partial<ProjectAnswers> = {}
): Promise<ProjectAnswers> {
  const d = { ...PROJECT_DEFAULTS, ...defaults };

  const answers = await inquirer.prompt<{
    projectName: string;
    domain: string;
    port: string;
    branch: string;
    serverUser: string;
    appDir: string;
    useSsl: boolean;
  }>([
    {
      type: "input",
      name: "projectName",
      message: "Nombre del proyecto:",
      default: d.projectName,
      validate: (value: string) =>
        isValidProjectName(value) ||
        "Usa minúsculas, números y guiones (ej: my-app)",
    },
    {
      type: "input",
      name: "domain",
      message: "Dominio:",
      default: d.domain,
      validate: (value: string) => isValidDomain(value) || "Dominio inválido",
    },
    {
      type: "input",
      name: "port",
      message: "Puerto local de Next.js:",
      default: String(d.port),
      validate: (value: string) => isValidPort(value) || "Puerto inválido",
    },
    {
      type: "input",
      name: "branch",
      message: "¿Rama de deploy?:",
      default: d.branch,
      validate: (value: string) => isValidBranch(value) || "Rama inválida",
    },
    {
      type: "input",
      name: "serverUser",
      message: "Usuario del servidor (el que corre la app):",
      default: d.serverUser,
    },
    {
      type: "input",
      name: "appDir",
      message: "Directorio de la app en el servidor:",
      default: (current: { serverUser: string; projectName: string }) =>
        d.appDir || deriveAppDir(current.serverUser, current.projectName),
    },
    {
      type: "confirm",
      name: "useSsl",
      message: "¿Generar config de Nginx con SSL (certbot)?",
      default: d.useSsl,
    },
  ]);

  return {
    projectName: answers.projectName.trim(),
    domain: answers.domain.trim(),
    port: Number(answers.port),
    branch: answers.branch.trim(),
    serverUser: answers.serverUser.trim(),
    appDir: answers.appDir.trim(),
    useSsl: answers.useSsl,
  };
}
