const DOMAIN_RE = /^(?!-)[A-Za-z0-9-]{1,63}(?<!-)(\.[A-Za-z0-9-]{1,63})+$/;
const PROJECT_NAME_RE = /^[a-z0-9][a-z0-9-]*$/;

export function isValidDomain(value: string): boolean {
  return DOMAIN_RE.test(value.trim());
}

export function isValidPort(value: string | number): boolean {
  const port = Number(value);
  return Number.isInteger(port) && port > 0 && port < 65536;
}

export function isValidProjectName(value: string): boolean {
  return PROJECT_NAME_RE.test(value.trim());
}

export function isValidBranch(value: string): boolean {
  return value.trim().length > 0 && !value.includes(" ");
}

export function serviceNameFromProject(projectName: string): string {
  return projectName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
