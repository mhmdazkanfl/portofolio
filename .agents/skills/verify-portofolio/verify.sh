#!/usr/bin/env bash
# Drive the portfolio site for verification: its own Vite dev server on its own
# port, and its own agent-browser session. See SKILL.md for the workflow.
set -euo pipefail

REPO="$(git -C "$(dirname "$(readlink -f "$0")")" rev-parse --show-toplevel)"
PORT="${VERIFY_PORT:-4317}"
URL="http://127.0.0.1:${PORT}"
RUN_DIR="${REPO}/.verify/run/${PORT}"
EVIDENCE_ROOT="${REPO}/.verify/evidence"
SESSION="verify-portofolio-${PORT}"
BRAND="mhmdazkanfl"

die() {
  echo "verify: $*" >&2
  exit 1
}

state() { cat "${RUN_DIR}/$1" 2>/dev/null || true; }

alive() { [[ -n "$1" ]] && kill -0 "$1" 2>/dev/null; }

# PIDs listening on our port.
listeners() { ss -ltnpH "sport = :${PORT}" 2>/dev/null | grep -o 'pid=[0-9]*' | cut -d= -f2 | sort -u; }

cmd_launch() {
  local pid
  pid="$(state pid)"
  if alive "$pid"; then die "an instance on port ${PORT} is already running (pid ${pid}). Run 'doctor' or 'stop'."; fi
  [[ -z "$(listeners)" ]] || die "port ${PORT} is taken by another process. Pick another with VERIFY_PORT=<port>; never drive an instance this script did not start."

  [[ -d "${REPO}/node_modules" ]] || (cd "$REPO" && bun install)

  rm -rf "$RUN_DIR"
  mkdir -p "$RUN_DIR"
  local run_id
  run_id="$(date +%Y%m%d-%H%M%S)-${PORT}"
  mkdir -p "${EVIDENCE_ROOT}/${run_id}"

  # setsid puts the server in its own process group, and the leader writes its own
  # pid, which is also the group id, so stop kills exactly what we started.
  (cd "$REPO" && setsid bash -c 'echo $$ >"$1"; exec bun run dev --host 127.0.0.1 --port "$2" --strictPort' \
    _ "${RUN_DIR}/pid" "$PORT" >"${RUN_DIR}/server.log" 2>&1 </dev/null &)
  for _ in 1 2 3 4 5 6 7 8 9 10; do
    [[ -s "${RUN_DIR}/pid" ]] && break
    sleep 0.1
  done
  echo "$run_id" >"${RUN_DIR}/run-id"
  git -C "$REPO" rev-parse --short HEAD >"${RUN_DIR}/rev"

  # Ready means the home page renders the site, not just that the port answers.
  local i
  for i in $(seq 1 60); do
    if grep -q "$BRAND" <<<"$(curl -fsS "${URL}/" 2>/dev/null)"; then
      echo "ready: ${URL}"
      echo "session: ${SESSION}"
      echo "evidence: ${EVIDENCE_ROOT}/${run_id}"
      return 0
    fi
    alive "$(state pid)" || break
    sleep 1
  done
  echo "--- server.log" >&2
  cat "${RUN_DIR}/server.log" >&2 || true
  cmd_stop >/dev/null 2>&1 || true
  die "server did not become ready on ${URL}."
}

cmd_doctor() {
  local ok=1 pid pgid lpid
  pid="$(state pid)"
  if alive "$pid"; then echo "ok   server process ${pid} is running"; else
    echo "FAIL no running instance for port ${PORT}. Run 'launch'."
    exit 1
  fi

  pgid="$(ps -o pgid= -p "$pid" | tr -d ' ')"
  lpid="$(listeners | head -n1)"
  if [[ -n "$lpid" && "$(ps -o pgid= -p "$lpid" | tr -d ' ')" == "$pgid" ]]; then
    echo "ok   port ${PORT} is held by our server (pid ${lpid})"
  else
    echo "FAIL port ${PORT} is not held by our server (listener: ${lpid:-none})"
    ok=0
  fi

  if grep -q "$BRAND" <<<"$(curl -fsS "${URL}/" 2>/dev/null)"; then echo "ok   ${URL}/ renders the site"; else
    echo "FAIL ${URL}/ does not render the site"
    ok=0
  fi

  local rev now
  rev="$(state rev)"
  now="$(git -C "$REPO" rev-parse --short HEAD)"
  echo "info launched at ${rev}, HEAD is ${now}$([[ -n "$(git -C "$REPO" status --porcelain)" ]] && echo ', working tree has changes (Vite serves them live)')"
  echo "info evidence: ${EVIDENCE_ROOT}/$(state run-id)"
  echo "info browser session: ${SESSION}"
  [[ "$ok" == 1 ]] || exit 1
}

cmd_open() {
  local path="${1:-/}"
  agent-browser --session "$SESSION" open "${URL}${path}"
  # Vite serves modules on demand; once the network is idle the page has hydrated.
  agent-browser --session "$SESSION" wait --load networkidle
}

cmd_stop() {
  agent-browser --session "$SESSION" close >/dev/null 2>&1 || true
  local pid
  pid="$(state pid)"
  if alive "$pid"; then
    kill -TERM -- "-${pid}" 2>/dev/null || kill -TERM "$pid" 2>/dev/null || true
    local i
    for i in $(seq 1 20); do
      alive "$pid" || break
      sleep 0.25
    done
    alive "$pid" && kill -KILL -- "-${pid}" 2>/dev/null || true
  fi
  local run_id
  run_id="$(state run-id)"
  rm -rf "$RUN_DIR"
  echo "stopped port ${PORT}"
  [[ -n "$run_id" ]] && echo "evidence kept: ${EVIDENCE_ROOT}/${run_id}"
  return 0
}

case "${1:-}" in
  launch) cmd_launch ;;
  doctor) cmd_doctor ;;
  url) echo "$URL" ;;
  evidence) echo "${EVIDENCE_ROOT}/$(state run-id)" ;;
  open)
    shift
    cmd_open "$@"
    ;;
  browser)
    shift
    exec agent-browser --session "$SESSION" "$@"
    ;;
  stop) cmd_stop ;;
  *)
    echo "usage: verify.sh launch | doctor | url | evidence | open [path] | browser <agent-browser args> | stop" >&2
    echo "env: VERIFY_PORT (default 4317)" >&2
    exit 2
    ;;
esac
