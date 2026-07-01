import inquirer from "inquirer";

export interface CloudflareAnswers {
  hasCloudflare: boolean;
  hasIndexNow: boolean;
}

export async function askCloudflareQuestions(): Promise<CloudflareAnswers> {
  const answers = await inquirer.prompt<{
    hasCloudflare: boolean;
    hasIndexNow: boolean;
  }>([
    {
      type: "confirm",
      name: "hasCloudflare",
      message: "¿Tienes Cloudflare? (para purgar caché)",
      default: false,
    },
    {
      type: "confirm",
      name: "hasIndexNow",
      message: "¿Deseas agregar IndexNow (Bing)?",
      default: false,
    },
  ]);

  return answers;
}
