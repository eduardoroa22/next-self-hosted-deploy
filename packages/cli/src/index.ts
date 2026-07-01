#!/usr/bin/env node
import { Command } from "commander";
import { initCommand, type InitOptions } from "./commands/init.js";
import { addBackendCommand } from "./commands/add-backend.js";
import { statusCommand } from "./commands/status.js";
import { logger } from "./utils/logger.js";

const program = new Command();

program
  .name("next-self-hosted-deploy")
  .description(
    "Genera todo lo necesario para deployar Next.js en tu propio servidor Ubuntu " +
      "con GitHub Actions self-hosted runner, systemd y Nginx — sin Docker."
  )
  .version("0.1.0");

program
  .command("init")
  .description("Genera los archivos de deploy para el proyecto actual")
  .option("-y, --yes", "modo no-interactivo: usa config existente/flags/defaults")
  .option("--name <name>", "nombre del proyecto")
  .option("--domain <domain>", "dominio (ej: myapp.com)")
  .option("--port <port>", "puerto local de Next.js")
  .option("--branch <branch>", "rama de deploy")
  .option("--ssl", "generar config de Nginx con SSL")
  .option("--no-ssl", "generar config de Nginx sin SSL")
  .action(async (options: InitOptions, cmd: Command) => {
    // Con --no-ssl definido, commander pone ssl=true por defecto; solo
    // respetamos el flag si el usuario lo pasó explícitamente.
    const sslExplicit = cmd.getOptionValueSource("ssl") === "cli";
    await initCommand({
      ...options,
      ssl: sslExplicit ? options.ssl : undefined,
    });
  });

program
  .command("add-backend")
  .description("Agrega/actualiza el backend en un proyecto ya inicializado")
  .action(async () => {
    await addBackendCommand();
  });

program
  .command("status")
  .description("Verifica qué archivos de deploy existen en el proyecto actual")
  .action(async () => {
    await statusCommand();
  });

program.parseAsync(process.argv).catch((error: unknown) => {
  logger.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
