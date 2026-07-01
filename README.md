# next-self-hosted-deploy

CLI que con un solo comando `npx next-self-hosted-deploy init` genera todos los
archivos necesarios para deployar Next.js en tu propio servidor Ubuntu con
**GitHub Actions self-hosted runner**, **systemd** y **Nginx** — sin Docker,
sin plataformas de pago.

## Uso

```bash
npx next-self-hosted-deploy init
```

Te va a preguntar:

```
? Nombre del proyecto: my-app
? Dominio: myapp.com
? Puerto local de Next.js: 3000
? ¿Rama de deploy?: main
? ¿Tienes Cloudflare? (para purgar caché): Yes
? ¿Deseas agregar IndexNow (Bing)?: Yes
? ¿Qué backend usas?: None / Node+Express / Agnóstico
```

Y genera automáticamente:

```
✅ .github/workflows/deploy.yml
✅ deploy/my-app.service       ← copiar al servidor
✅ deploy/my-app.nginx.conf    ← copiar al servidor
✅ deploy/setup-runner.sh      ← correr en el servidor una sola vez
✅ deploy/README.md            ← instrucciones paso a paso
```

Otros comandos:

```bash
npx next-self-hosted-deploy add-backend   # agrega/actualiza el backend de un proyecto ya inicializado
npx next-self-hosted-deploy status        # verifica qué archivos de deploy existen
```

## Cómo funciona

1. `setup-runner.sh` se corre **una sola vez** en el servidor: instala el
   self-hosted runner de GitHub Actions, lo registra como servicio, configura
   `sudo` sin contraseña para reiniciar tu app, instala Nginx y activa la
   configuración generada.
2. Cada push a la rama de deploy dispara `.github/workflows/deploy.yml`, que
   corre en ese runner: instala dependencias, hace build de Next.js y
   reinicia el servicio vía `systemctl restart`.
3. Nginx hace de reverse proxy hacia el puerto local de Next.js (con soporte
   opcional de SSL/certbot).

## Estructura del repositorio

```
next-self-hosted-deploy/
├── packages/
│   ├── cli/                          # El paquete npm principal
│   │   ├── src/
│   │   │   ├── index.ts              # Entry point del CLI
│   │   │   ├── commands/             # init, add-backend, status
│   │   │   ├── prompts/              # Preguntas de inquirer
│   │   │   ├── generators/           # Generan los archivos finales desde templates
│   │   │   └── utils/                # Motor de templating, validaciones, logger
│   │   ├── templates/
│   │   │   ├── workflow/             # nextjs-only.yml, nextjs-node.yml, nextjs-agnostic.yml
│   │   │   ├── systemd/              # app.service
│   │   │   ├── nginx/                # basic.conf, ssl.conf
│   │   │   └── scripts/              # setup-runner.sh
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── docs/                         # (futuro) sitio de documentación
├── examples/
│   ├── nextjs-only/
│   ├── nextjs-node/
│   └── nextjs-agnostic/
├── .github/workflows/                # CI y publish del propio repo
├── README.md
├── CONTRIBUTING.md
└── LICENSE
```

## Desarrollo

Ver [CONTRIBUTING.md](CONTRIBUTING.md).

## Licencia

MIT
