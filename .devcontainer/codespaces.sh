#!/usr/bin/env bash
set -eo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

export NVM_DIR="${NVM_DIR:-/usr/local/share/nvm}"
if [ ! -s "$NVM_DIR/nvm.sh" ] && [ -s "$HOME/.nvm/nvm.sh" ]; then
  export NVM_DIR="$HOME/.nvm"
fi
. "$NVM_DIR/nvm.sh"
export PUPPETEER_SKIP_DOWNLOAD=true

case "${1:-}" in
  install)
    nvm install 24
    nvm use 24
    npm ci
    npm run doctor
    ;;
  start)
    nvm use 24
    : "${CODESPACE_NAME:?This launcher is for GitHub Codespaces}"
    : "${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:?Missing forwarding domain}"
    export GEV_ALLOWED_HOSTS="$CODESPACE_NAME-4173.$GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN"
    export GEV_KEY_SETUP_TRUSTED_PEERS=none
    export OPENSKY_AUTH_MODE=anon
    export HOST=localhost PORT=4173
    log="$PWD/.gev-logs/codespaces-dev.log"
    mkdir -p "$(dirname "$log")"
    if curl --silent --fail --max-time 2 http://localhost:4173/ >/dev/null; then
      echo "Port 4173 is already serving HTTP."
      exit 0
    fi
    nohup npm run dev -- --strictPort >"$log" 2>&1 </dev/null &
    server_pid=$!
    for attempt in $(seq 1 60); do
      if curl --silent --fail --max-time 2 http://localhost:4173/ >/dev/null; then
        printf 'Ready: https://%s\n' "$GEV_ALLOWED_HOSTS"
        exit 0
      fi
      if ! kill -0 "$server_pid" 2>/dev/null; then break; fi
      sleep 1
    done
    echo "Server not ready; check $log" >&2
    tail -n 60 "$log" >&2 || true
    exit 1
    ;;
  *) echo "Usage: bash .devcontainer/codespaces.sh install|start" >&2; exit 2 ;;
esac
