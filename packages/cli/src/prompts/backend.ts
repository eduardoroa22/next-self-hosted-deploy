import inquirer from "inquirer";

export type BackendType = "none" | "node" | "agnostic";

export interface BackendAnswers {
  backendType: BackendType;
  backendDir?: string;
  backendServiceName?: string;
  backendBuildCommand?: string;
}

export async function askBackendQuestions(
  projectName: string
): Promise<BackendAnswers> {
  const { backendType } = await inquirer.prompt<{ backendType: BackendType }>(
    [
      {
        type: "list",
        name: "backendType",
        message: "¿Qué backend usas?:",
        choices: [
          { name: "None (solo Next.js)", value: "none" },
          { name: "Node + Express", value: "node" },
          { name: "Agnóstico (otro lenguaje/runtime)", value: "agnostic" },
        ],
      },
    ]
  );

  if (backendType === "none") {
    return { backendType };
  }

  if (backendType === "node") {
    const { backendDir } = await inquirer.prompt<{ backendDir: string }>([
      {
        type: "input",
        name: "backendDir",
        message: "Carpeta del backend Node/Express:",
        default: "server",
      },
    ]);
    return {
      backendType,
      backendDir,
      backendServiceName: `${projectName}-backend`,
    };
  }

  const { backendBuildCommand } = await inquirer.prompt<{
    backendBuildCommand: string;
  }>([
    {
      type: "input",
      name: "backendBuildCommand",
      message: "Comando para build/deploy del backend agnóstico:",
      default: "echo 'define tu comando de build aqui'",
    },
  ]);

  return {
    backendType,
    backendBuildCommand,
    backendServiceName: `${projectName}-backend`,
  };
}
