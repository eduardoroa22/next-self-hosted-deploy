# Ejemplo: nextjs-agnostic

Proyecto Next.js + backend en cualquier otro lenguaje/runtime (Go, Python,
Rust, etc). Sirve para probar el flujo de `next-self-hosted-deploy init`
eligiendo `Agnóstico` como backend, donde tú defines el comando de
build/deploy del backend.

```bash
npx create-next-app@latest .
npx next-self-hosted-deploy init
```
