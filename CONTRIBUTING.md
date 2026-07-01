# Contribuir a next-self-hosted-deploy

## Setup

```bash
npm install
npm run build --workspace=packages/cli
```

## Correr el CLI en desarrollo

```bash
cd packages/cli
npm run dev -- init
```

## Estructura

- `packages/cli/src` — código fuente del CLI (commands, prompts, generators, utils)
- `packages/cli/templates` — templates que los generators rellenan (workflow, systemd, nginx, setup-runner.sh)
- `examples/` — proyectos de ejemplo que consumen el CLI (nextjs-only, nextjs-node, nextjs-agnostic)

## Templates

Los templates usan una sintaxis propia (no Handlebars/Mustache) para evitar
colisión con la sintaxis nativa de GitHub Actions (`${{ secrets.X }}`):

- Variables: `__NOMBRE__`
- Condicionales: líneas `##IF:FLAG` ... `##ENDIF:FLAG`

Ver [packages/cli/src/utils/template.ts](packages/cli/src/utils/template.ts).

## Tests

```bash
npm test --workspace=packages/cli
```

## Pull requests

- Un PR por cambio lógico.
- Si agregas un generator o template nuevo, agrega también un ejemplo en `examples/`.
