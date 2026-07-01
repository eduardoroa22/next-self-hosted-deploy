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
}

export async function askProjectQuestions(): Promise<ProjectAnswers> {
  const answers = await inquirer.prompt<{
    projectName: string;
    domain: string;
    port: string;
    branch: string;
  }>([
    {
      type: "input",
      name: "projectName",
      message: "Nombre del proyecto:",
      default: "my-app",
      validate: (value: string) =>
        isValidProjectName(value) ||
        "Usa minúsculas, números y guiones (ej: my-app)",
    },
    {
      type: "input",
      name: "domain",
      message: "Dominio:",
      default: "myapp.com",
      validate: (value: string) => isValidDomain(value) || "Dominio inválido",
    },
    {
      type: "input",
      name: "port",
      message: "Puerto local de Next.js:",
      default: "3000",
      validate: (value: string) => isValidPort(value) || "Puerto inválido",
    },
    {
      type: "input",
      name: "branch",
      message: "¿Rama de deploy?:",
      default: "main",
      validate: (value: string) => isValidBranch(value) || "Rama inválida",
    },
  ]);

  return {
    projectName: answers.projectName.trim(),
    domain: answers.domain.trim(),
    port: Number(answers.port),
    branch: answers.branch.trim(),
  };
}
