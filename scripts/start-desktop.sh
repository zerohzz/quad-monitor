#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_ROOT"

if ! command -v npm >/dev/null 2>&1; then
  echo "npm not found. Please install Node.js + npm first."
  exit 1
fi

if [[ ! -d "$PROJECT_ROOT/node_modules/electron" ]]; then
  echo "Installing desktop dependencies..."
  npm install
fi

echo "Starting desktop mode..."
npm run desktop
