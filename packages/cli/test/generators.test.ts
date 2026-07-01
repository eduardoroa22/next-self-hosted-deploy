import { describe, it, expect } from "vitest";
import { generateWorkflow } from "../src/generators/workflow.js";
import { generateSystemdService } from "../src/generators/systemd.js";
import { generateNginxConfig } from "../src/generators/nginx.js";
import { generateSetupScript } from "../src/generators/setup-script.js";

const base = {
  projectName: "my-app",
  serviceName: "my-app",
  branch: "main",
  domain: "myapp.com",
};

describe("generateWorkflow", () => {
  it("genera workflow nextjs-only sin extras", () => {
    const out = generateWorkflow({
      ...base,
      backend: { backendType: "none" },
      hasCloudflare: false,
      hasIndexNow: false,
    });
    expect(out).toContain("name: Deploy my-app");
    expect(out).toContain("branches: [main]");
    expect(out).toContain("sudo systemctl restart my-app");
    expect(out).not.toContain("Cloudflare");
    expect(out).not.toContain("IndexNow");
    expect(out).not.toContain("__"); // sin placeholders sin resolver
  });

  it("incluye Cloudflare e IndexNow con la sintaxis nativa de Actions", () => {
    const out = generateWorkflow({
      ...base,
      backend: { backendType: "none" },
      hasCloudflare: true,
      hasIndexNow: true,
    });
    expect(out).toContain("${{ secrets.CF_ZONE_ID }}");
    expect(out).toContain("${{ secrets.CF_API_TOKEN }}");
    expect(out).toContain("${{ secrets.INDEXNOW_KEY }}");
    expect(out).toContain("https://myapp.com");
  });

  it("genera workflow nextjs-node con backend dir y servicio", () => {
    const out = generateWorkflow({
      ...base,
      backend: {
        backendType: "node",
        backendDir: "server",
        backendServiceName: "my-app-backend",
      },
      hasCloudflare: false,
      hasIndexNow: false,
    });
    expect(out).toContain("working-directory: server");
    expect(out).toContain("sudo systemctl restart my-app-backend");
  });

  it("genera workflow agnóstico con el comando de build custom", () => {
    const out = generateWorkflow({
      ...base,
      backend: {
        backendType: "agnostic",
        backendBuildCommand: "make deploy",
        backendServiceName: "my-app-backend",
      },
      hasCloudflare: false,
      hasIndexNow: false,
    });
    expect(out).toContain("run: make deploy");
  });
});

describe("generateSystemdService", () => {
  it("genera un unit file completo", () => {
    const out = generateSystemdService({
      projectName: "my-app",
      serviceName: "my-app",
      serverUser: "deploy",
      appDir: "/home/deploy/my-app",
      port: 3000,
    });
    expect(out).toContain("User=deploy");
    expect(out).toContain("WorkingDirectory=/home/deploy/my-app");
    expect(out).toContain("Environment=PORT=3000");
    expect(out).not.toContain("__");
  });
});

describe("generateNginxConfig", () => {
  it("genera config sin SSL", () => {
    const out = generateNginxConfig({
      projectName: "my-app",
      domain: "myapp.com",
      port: 3000,
      useSsl: false,
    });
    expect(out).toContain("server_name myapp.com www.myapp.com;");
    expect(out).toContain("proxy_pass http://127.0.0.1:3000;");
    expect(out).not.toContain("443");
  });

  it("genera config con SSL", () => {
    const out = generateNginxConfig({
      projectName: "my-app",
      domain: "myapp.com",
      port: 3000,
      useSsl: true,
    });
    expect(out).toContain("listen 443 ssl");
    expect(out).toContain("/etc/letsencrypt/live/myapp.com/fullchain.pem");
    expect(out).toContain("return 301 https://$host$request_uri;");
  });
});

describe("generateSetupScript", () => {
  it("genera el script con todas las variables resueltas", () => {
    const out = generateSetupScript({
      projectName: "my-app",
      githubRepoUrl: "https://github.com/user/my-app",
      runnerToken: "TOKEN123",
      runnerVersion: "2.319.1",
      serviceName: "my-app",
    });
    expect(out).toContain('PROJECT_NAME="my-app"');
    expect(out).toContain('GITHUB_REPO_URL="https://github.com/user/my-app"');
    expect(out).toContain('RUNNER_VERSION="2.319.1"');
    expect(out).toContain('SERVICE_NAME="my-app"');
    expect(out).toContain("NOPASSWD: /bin/systemctl restart ${SERVICE_NAME}");
    expect(out).not.toContain("__PROJECT_NAME__");
  });
});
