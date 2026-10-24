#!/usr/bin/env bash
# Drive the portfolio site for verification: its own Vite dev server on its own
# port, and its own agent-browser session. See SKILL.md for the workflow.
set -euo pipefail

HERE="$(dirname "$(readlink -f "$0")")"
REPO="$(git -C "$HERE" rev-parse --show-toplevel)"
PORT="${VERIFY_PORT:-4317}"
URL="http://127.0.0.1:${PORT}"
RUN_DIR="${REPO}/.verify/run/${PORT}"
EVIDENCE_ROOT="${REPO}/.verify/evidence"
SESSION_ROOT="verify-portofolio-${PORT}"
# VERIFY_INIT=<file.js> drives a separate session that runs that init script before
# every page loads (agent-browser only applies init scripts at browser launch).
INIT="${VERIFY_INIT:-}"
if [[ -n "$INIT" ]]; then
  [[ -f "$INIT" ]] || { echo "verify: VERIFY_INIT file not found: ${INIT}" >&2; exit 1; }
  INIT="$(readlink -f "$INIT")"
  tag="$(basename "${INIT%.*}")"
  SESSION="${SESSION_ROOT}-${tag//[^A-Za-z0-9_-]/-}"
else
  SESSION="$SESSION_ROOT"
fi
BRAND="mhmdazkanfl"

die() {
  echo "verify: $*" >&2
  exit 1
}

state() { cat "${RUN_DIR}/$1" 2>/dev/null || true; }

alive() { [[ -n "$1" ]] && kill -0 "$1" 2>/dev/null; }

ab() {
  if [[ -n "$INIT" ]]; then
    agent-browser --session "$SESSION" --init-script "$INIT" "$@"
  else
    agent-browser --session "$SESSION" "$@"
  fi
}

# Every agent-browser session this port's runs have opened, init-script ones included.
our_sessions() { agent-browser session list 2>/dev/null | awk -v r="$SESSION_ROOT" '$1 == r || index($1, r "-") == 1 { print $1 }'; }

session_open() { our_sessions | grep -qx "$SESSION"; }

# agent-browser keeps page errors for the whole session and its --clear does not
# empty them, so we remember how many we have already reported, per session.
errors_json() { agent-browser --session "$SESSION" errors --json 2>/dev/null | jq -c '.data.errors // []'; }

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

  if ! session_open; then
    echo "info browser session ${SESSION} is not open yet (the first 'open' starts it)"
  else
    local at
    at="$(agent-browser --session "$SESSION" get url 2>/dev/null || true)"
    if [[ "$at" == "${URL}"* ]]; then echo "ok   browser session ${SESSION} is on ${at}"; else
      echo "FAIL browser session ${SESSION} is on '${at}', not on ${URL}. Run 'open /'."
      ok=0
    fi
    local fresh
    fresh="$(errors_json | jq --argjson seen "$(state "errors-seen.${SESSION}" | grep -E '^[0-9]+$' || echo 0)" 'if length < $seen then length else length - $seen end')"
    if [[ "${fresh:-0}" == 0 ]]; then echo "ok   no unreported page errors"; else
      echo "FAIL ${fresh} unreported page error(s). Run 'check' to read them."
      ok=0
    fi
  fi
  [[ "$ok" == 1 ]] || exit 1
}

# Page errors since the last check, plus console errors and warnings since the
# last check. Prints them and fails if there are any; read-and-advance.
cmd_check() {
  session_open || die "browser session ${SESSION} is not open. Run 'open /' first."
  local all seen total bad=0
  all="$(errors_json)"
  total="$(jq length <<<"$all")"
  seen="$(state "errors-seen.${SESSION}" | grep -E '^[0-9]+$' || echo 0)"
  ((total < seen)) && seen=0
  echo "$total" >"${RUN_DIR}/errors-seen.${SESSION}"
  if ((total > seen)); then
    bad=1
    jq -r --argjson seen "$seen" '.[$seen:][] | "page error: " + .text' <<<"$all"
  fi
  local console
  console="$(agent-browser --session "$SESSION" console --json 2>/dev/null |
    jq -r '.data.messages // [] | .[] | select(.type == "error" or .type == "warning") | "console " + .type + ": " + .text')"
  agent-browser --session "$SESSION" console --clear >/dev/null 2>&1 || true
  if [[ -n "$console" ]]; then
    bad=1
    echo "$console"
  fi
  if ((bad)); then return 1; fi
  echo "ok   no page errors, console errors, or warnings since the last check"
}

# Slow every request from the site's tab by <ms> of latency, with the cache off,
# until 'throttle off' or 'stop'. The CDP client must stay connected, so it runs in
# the background with its pid in the run folder.
cmd_throttle() {
  local arg="${1:-}"
  local pidf="${RUN_DIR}/throttle.${SESSION}.pid"
  if alive "$(cat "$pidf" 2>/dev/null)"; then kill "$(cat "$pidf")" 2>/dev/null || true; fi
  rm -f "$pidf"
  if [[ "$arg" == off ]]; then
    echo "throttle off"
    return 0
  fi
  [[ "$arg" =~ ^[0-9]+$ ]] || die "usage: throttle <latency-ms> | off"
  session_open || die "browser session ${SESSION} is not open. Run 'open /' first."
  local cdp log="${RUN_DIR}/throttle.${SESSION}.log"
  cdp="$(agent-browser --session "$SESSION" get cdp-url)"
  bun "$HERE/cdp.ts" "$cdp" "$URL" throttle "$arg" >"$log" 2>&1 </dev/null &
  echo $! >"$pidf"
  local i
  for i in $(seq 1 50); do
    grep -q '^throttling' "$log" 2>/dev/null && { cat "$log"; return 0; }
    alive "$(cat "$pidf")" || break
    sleep 0.1
  done
  cat "$log" >&2
  rm -f "$pidf"
  die "throttle did not start."
}

# One real touch tap at a viewport point. agent-browser only taps on iOS.
cmd_tap() {
  [[ "${1:-}" =~ ^[0-9]+$ && "${2:-}" =~ ^[0-9]+$ ]] || die "usage: tap <x> <y>"
  session_open || die "browser session ${SESSION} is not open. Run 'open /' first."
  bun "$HERE/cdp.ts" "$(agent-browser --session "$SESSION" get cdp-url)" "$URL" tap "$1" "$2"
}

# Screenshot, interactive accessibility snapshot, and error check, saved together.
cmd_proof() {
  local name="${1:-}"
  [[ -n "$name" ]] || die "usage: proof <name>   (saved as <name>.png, <name>.aria.txt, <name>.check.txt)"
  local dir="${EVIDENCE_ROOT}/$(state run-id)"
  [[ -d "$dir" ]] || die "no evidence folder. Run 'launch' first."
  ab screenshot "${dir}/${name}.png" >/dev/null
  ab snapshot -i >"${dir}/${name}.aria.txt"
  local rc=0
  cmd_check >"${dir}/${name}.check.txt" 2>&1 || rc=$?
  echo "saved ${dir}/${name}.{png,aria.txt,check.txt}"
  if ((rc)); then
    cat "${dir}/${name}.check.txt"
    return 1
  fi
}

cmd_open() {
  local path="${1:-/}"
  ab open "${URL}${path}"
  # Vite serves modules on demand; once the network is idle the page has hydrated.
  ab wait --load networkidle
}

cmd_stop() {
  local s f
  for f in "${RUN_DIR}"/throttle.*.pid; do [[ -f "$f" ]] && kill "$(cat "$f")" 2>/dev/null || true; done
  for s in $(our_sessions); do agent-browser --session "$s" close >/dev/null 2>&1 || true; done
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
  check) cmd_check ;;
  tap)
    shift
    cmd_tap "$@"
    ;;
  throttle)
    shift
    cmd_throttle "$@"
    ;;
  proof)
    shift
    cmd_proof "$@"
    ;;
  browser)
    shift
    ab "$@"
    ;;
  stop) cmd_stop ;;
  *)
    echo "usage: verify.sh launch | doctor | url | evidence | open [path] | check | proof <name> | throttle <ms>|off | tap <x> <y> | browser <agent-browser args> | stop" >&2
    echo "env: VERIFY_PORT (default 4317), VERIFY_INIT (init script for a separate session)" >&2
    exit 2
    ;;
esac
