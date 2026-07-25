#!/usr/bin/env bash
#
# Avvio locale di Secret Santa.
# Prepara le dipendenze (idempotente) e lancia backend + frontend insieme.
#
#   ./dev.sh            avvia backend e frontend
#   ./dev.sh setup      installa/aggiorna soltanto le dipendenze
#   ./dev.sh backend    avvia solo il backend
#   ./dev.sh frontend   avvia solo il frontend
#   ./dev.sh clean      rimuove venv, node_modules, dist e il DB locale
#
# Variabili opzionali: BACKEND_PORT (8000), FRONTEND_PORT (5173)

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"
VENV_DIR="$BACKEND_DIR/venv"
PY="$VENV_DIR/bin/python"
# Stamp per reinstallare le dipendenze solo quando i manifest cambiano.
DEPS_STAMP="$VENV_DIR/.requirements.sha"

BACKEND_PORT="${BACKEND_PORT:-8000}"
FRONTEND_PORT="${FRONTEND_PORT:-5173}"

BOLD=$'\033[1m'; DIM=$'\033[2m'; RED=$'\033[31m'; GREEN=$'\033[32m'; RESET=$'\033[0m'

log()  { printf '%s\n' "${BOLD}▸${RESET} $*"; }
ok()   { printf '%s\n' "${GREEN}✓${RESET} $*"; }
warn() { printf '%s\n' "${DIM}!${RESET} $*"; }
die()  { printf '%s\n' "${RED}✗${RESET} $*" >&2; exit 1; }

require_cmd() {
  command -v "$1" >/dev/null 2>&1 || die "$1 non trovato. $2"
}

port_busy() {
  lsof -i ":$1" -sTCP:LISTEN -t >/dev/null 2>&1
}

# ---------------------------------------------------------------- setup

setup_backend() {
  require_cmd python3 "Installa Python 3.10+ da https://www.python.org"

  if [ ! -x "$PY" ]; then
    log "Creo il virtualenv in backend/venv"
    python3 -m venv "$VENV_DIR"
  fi

  local wanted
  wanted="$(shasum -a 256 "$BACKEND_DIR/requirements.txt" | cut -d' ' -f1)"
  if [ "$(cat "$DEPS_STAMP" 2>/dev/null || true)" != "$wanted" ]; then
    log "Installo le dipendenze Python"
    "$PY" -m pip install --quiet --upgrade pip
    "$PY" -m pip install --quiet -r "$BACKEND_DIR/requirements.txt"
    printf '%s' "$wanted" > "$DEPS_STAMP"
  fi

  if [ ! -f "$BACKEND_DIR/.env" ]; then
    cp "$BACKEND_DIR/.env.example" "$BACKEND_DIR/.env"
    warn "Creato backend/.env da .env.example"
  fi

  ok "Backend pronto"
}

setup_frontend() {
  require_cmd node "Installa Node.js 18+ da https://nodejs.org"
  require_cmd npm "npm viene installato insieme a Node.js"

  # Reinstalla se node_modules manca o se i manifest sono più recenti.
  if [ ! -d "$FRONTEND_DIR/node_modules" ] \
    || [ "$FRONTEND_DIR/package.json" -nt "$FRONTEND_DIR/node_modules" ] \
    || { [ -f "$FRONTEND_DIR/package-lock.json" ] && [ "$FRONTEND_DIR/package-lock.json" -nt "$FRONTEND_DIR/node_modules" ]; }; then
    log "Installo le dipendenze npm"
    (cd "$FRONTEND_DIR" && npm install --no-fund --no-audit)
    touch "$FRONTEND_DIR/node_modules"
  fi

  ok "Frontend pronto"
}

# ---------------------------------------------------------------- run

# Va invocata dalla shell principale: dentro un job in background un `exit`
# terminerebbe solo il sottoprocesso, lasciando proseguire lo script.
require_free_port() {
  local port="$1" label="$2" var="$3"
  if port_busy "$port"; then
    die "Porta $port ($label) già occupata da: $(lsof -i ":$port" -sTCP:LISTEN -Fc 2>/dev/null | sed -n 's/^c//p' | paste -sd, -)
   Chiudi quel processo oppure riavvia con ${var}=$((port + 1)) ./dev.sh"
  fi
}

start_backend() {
  (cd "$BACKEND_DIR" && exec "$PY" -m uvicorn main:app --reload --host 127.0.0.1 --port "$BACKEND_PORT")
}

start_frontend() {
  # Vite legge queste variabili in vite.config.ts per il proxy verso /api.
  (cd "$FRONTEND_DIR" && BACKEND_PORT="$BACKEND_PORT" FRONTEND_PORT="$FRONTEND_PORT" exec npm run dev)
}

BACKEND_PID=""
FRONTEND_PID=""

# uvicorn --reload e vite generano sottoprocessi: senza risalire l'albero
# resterebbero in ascolto sulle porte anche dopo l'uscita.
kill_tree() {
  local pid="$1" child
  [ -n "$pid" ] || return 0
  for child in $(pgrep -P "$pid" 2>/dev/null); do
    kill_tree "$child"
  done
  kill "$pid" 2>/dev/null || true
}

cleanup() {
  trap - EXIT INT TERM
  kill_tree "$FRONTEND_PID"
  kill_tree "$BACKEND_PID"
  wait 2>/dev/null || true
  printf '\n%s\n' "${DIM}Server arrestati.${RESET}"
}

wait_for_backend() {
  local i
  for i in $(seq 1 60); do
    curl -fsS "http://127.0.0.1:$BACKEND_PORT/api/health" >/dev/null 2>&1 && return 0
    kill -0 "$BACKEND_PID" 2>/dev/null || die "Il backend si è arrestato durante l'avvio (vedi i log qui sopra)."
    sleep 0.5
  done
  die "Il backend non risponde su http://127.0.0.1:$BACKEND_PORT dopo 30s."
}

run_all() {
  require_free_port "$BACKEND_PORT" backend BACKEND_PORT
  require_free_port "$FRONTEND_PORT" frontend FRONTEND_PORT
  setup_backend
  setup_frontend

  trap cleanup EXIT INT TERM

  log "Avvio il backend su http://127.0.0.1:$BACKEND_PORT"
  start_backend &
  BACKEND_PID=$!
  wait_for_backend
  ok "API:  http://127.0.0.1:$BACKEND_PORT/api  ·  Docs: http://127.0.0.1:$BACKEND_PORT/docs"

  log "Avvio il frontend su http://localhost:$FRONTEND_PORT"
  start_frontend &
  FRONTEND_PID=$!
  printf '%s\n\n' "${DIM}Ctrl+C per fermare entrambi.${RESET}"

  # Entrambi i server sono in background: bash esegue i trap fra un comando
  # e l'altro, quindi lo `sleep` breve garantisce un arresto pulito.
  while :; do
    kill -0 "$BACKEND_PID"  2>/dev/null || { warn "Il backend si è arrestato."; break; }
    kill -0 "$FRONTEND_PID" 2>/dev/null || { warn "Il frontend si è arrestato."; break; }
    sleep 1
  done
}

clean() {
  log "Rimuovo artefatti locali"
  rm -rf "$VENV_DIR" "$FRONTEND_DIR/node_modules" "$FRONTEND_DIR/dist" "$BACKEND_DIR/secret_santa.db"
  ok "Fatto. Rilancia ./dev.sh per ricreare tutto."
}

case "${1:-all}" in
  all)      run_all ;;
  setup)    setup_backend; setup_frontend ;;
  backend)
    require_free_port "$BACKEND_PORT" backend BACKEND_PORT
    setup_backend; log "Backend su http://127.0.0.1:$BACKEND_PORT"; start_backend ;;
  frontend)
    require_free_port "$FRONTEND_PORT" frontend FRONTEND_PORT
    setup_frontend; log "Frontend su http://localhost:$FRONTEND_PORT"; start_frontend ;;
  clean)    clean ;;
  -h|--help|help)
    # Stampa il blocco di commento iniziale, saltando lo shebang.
    awk 'NR>2 && /^#/ { sub(/^# ?/, ""); print; next } NR>2 { exit }' "${BASH_SOURCE[0]}"
    ;;
  *) die "Comando sconosciuto: $1 (usa: all | setup | backend | frontend | clean)" ;;
esac
