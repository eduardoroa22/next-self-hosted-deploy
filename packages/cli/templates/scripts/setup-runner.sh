#!/bin/bash
# Generado por next-self-hosted-deploy
# Ejecutar UNA SOLA VEZ en el servidor Ubuntu, como el usuario que va a correr la app (no root).
set -euo pipefail

PROJECT_NAME="__PROJECT_NAME__"
GITHUB_REPO_URL="__GITHUB_REPO_URL__"
RUNNER_TOKEN="__RUNNER_TOKEN__"
RUNNER_VERSION="__RUNNER_VERSION__"
SERVICE_NAME="__SERVICE_NAME__"

echo "==> Instalando GitHub Actions self-hosted runner para ${PROJECT_NAME}"

RUNNER_DIR="$HOME/actions-runner-${PROJECT_NAME}"
mkdir -p "${RUNNER_DIR}"
cd "${RUNNER_DIR}"

# Descargar runner
if [ ! -f actions-runner-linux-x64.tar.gz ]; then
  curl -o actions-runner-linux-x64.tar.gz -L \
    "https://github.com/actions/runner/releases/download/v${RUNNER_VERSION}/actions-runner-linux-x64-${RUNNER_VERSION}.tar.gz"
fi
tar xzf actions-runner-linux-x64.tar.gz

# Configurar el runner contra el repo
./config.sh --url "${GITHUB_REPO_URL}" --token "${RUNNER_TOKEN}" --unattended --replace

# Instalar y arrancar como servicio del sistema
sudo ./svc.sh install
sudo ./svc.sh start

echo "==> Configurando sudo sin contraseña para reiniciar el servicio ${SERVICE_NAME}"
SUDOERS_LINE="$USER ALL=(ALL) NOPASSWD: /bin/systemctl restart ${SERVICE_NAME}, /bin/systemctl status ${SERVICE_NAME}"
if ! sudo grep -qF "${SUDOERS_LINE}" /etc/sudoers; then
  echo "${SUDOERS_LINE}" | sudo tee -a /etc/sudoers >/dev/null
fi

echo "==> Instalando Nginx (si no está instalado)"
if ! command -v nginx >/dev/null 2>&1; then
  sudo apt-get update -y
  sudo apt-get install -y nginx
fi

echo "==> Copiando configuración de systemd y Nginx"
sudo cp "${PROJECT_NAME}.service" /etc/systemd/system/${SERVICE_NAME}.service
sudo systemctl daemon-reload
sudo systemctl enable ${SERVICE_NAME}

sudo cp "${PROJECT_NAME}.nginx.conf" /etc/nginx/sites-available/${PROJECT_NAME}
sudo ln -sf /etc/nginx/sites-available/${PROJECT_NAME} /etc/nginx/sites-enabled/${PROJECT_NAME}
sudo nginx -t
sudo systemctl reload nginx

echo "==> Listo. El runner de ${PROJECT_NAME} está corriendo y escuchando jobs de GitHub Actions."
echo "    Próximo paso: hacer push a la rama de deploy para disparar el primer deploy."
