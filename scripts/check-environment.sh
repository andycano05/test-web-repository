#!/usr/bin/env bash
set -euo pipefail

pass=0
fail=0
warn=0

ok() {
  echo "  PASS  $1"
  pass=$((pass + 1))
}

bad() {
  echo "  FAIL  $1"
  fail=$((fail + 1))
}

soft() {
  echo "  WARN  $1"
  warn=$((warn + 1))
}

echo "Website stack environment check"
echo "================================"

if command -v node >/dev/null 2>&1; then
  NODE_VERSION="$(node -v | sed 's/^v//')"
  NODE_MAJOR="${NODE_VERSION%%.*}"
  if [ "$NODE_MAJOR" -ge 18 ]; then
    ok "Node.js v${NODE_VERSION} (>= 18 required, 20+ recommended)"
  else
    bad "Node.js v${NODE_VERSION} is too old (need >= 18)"
  fi
else
  bad "Node.js not found"
fi

if command -v npm >/dev/null 2>&1; then
  ok "npm $(npm -v)"
else
  bad "npm not found"
fi

if [ -d "node_modules/next" ] && [ -d "node_modules/react" ]; then
  ok "node_modules present (next + react)"
else
  bad "Dependencies missing — run: npm install"
fi

if [ -f ".env.local" ] || [ -f ".env" ]; then
  ok "Local env file found (.env.local or .env)"
else
  soft "No .env.local yet — copy .env.example and fill keys before live probes"
fi

if command -v git >/dev/null 2>&1; then
  ok "git available"
else
  soft "git not found (optional for local run)"
fi

echo
echo "Summary: ${pass} pass · ${warn} warn · ${fail} fail"
if [ "$fail" -gt 0 ]; then
  exit 1
fi
exit 0
