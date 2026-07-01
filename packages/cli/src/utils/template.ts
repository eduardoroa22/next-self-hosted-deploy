import fs from "node:fs";

export type TemplateVars = Record<string, string>;
export type TemplateFlags = Record<string, boolean>;

/**
 * Motor de templating minimalista usado por todos los generators.
 * Variables:    __NOMBRE__
 * Condicionales: líneas ##IF:FLAG ... ##ENDIF:FLAG (se incluyen si FLAG es true)
 *
 * Se evita la sintaxis {{ }} a propósito porque colisiona con las
 * expresiones nativas de GitHub Actions (${{ secrets.X }}) dentro de los
 * templates de workflow.
 */
export function renderTemplate(
  raw: string,
  vars: TemplateVars,
  flags: TemplateFlags = {}
): string {
  const withConditionals = applyConditionals(raw, flags);
  return applyVars(withConditionals, vars);
}

export function renderTemplateFile(
  templatePath: string,
  vars: TemplateVars,
  flags: TemplateFlags = {}
): string {
  const raw = fs.readFileSync(templatePath, "utf-8");
  return renderTemplate(raw, vars, flags);
}

function applyVars(raw: string, vars: TemplateVars): string {
  return raw.replace(/__([A-Z0-9_]+)__/g, (match, key: string) => {
    if (key in vars) return vars[key];
    return match;
  });
}

function applyConditionals(raw: string, flags: TemplateFlags): string {
  const lines = raw.split("\n");
  const output: string[] = [];
  const stack: { flag: string; keep: boolean }[] = [];

  for (const line of lines) {
    const ifMatch = line.match(/^##IF:([A-Z0-9_]+)\s*$/);
    const endifMatch = line.match(/^##ENDIF:([A-Z0-9_]+)\s*$/);

    if (ifMatch) {
      stack.push({ flag: ifMatch[1], keep: Boolean(flags[ifMatch[1]]) });
      continue;
    }
    if (endifMatch) {
      stack.pop();
      continue;
    }

    const skip = stack.some((frame) => !frame.keep);
    if (!skip) output.push(line);
  }

  return output.join("\n");
}
