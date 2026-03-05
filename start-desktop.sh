#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

if ! command -v npm >/dev/null 2>&1; then
  echo "npm not found. Please install Node.js + npm first."
  exit 1
fi

if [[ ! -d "$ROOT_DIR/node_modules/electron" ]]; then
  echo "Installing desktop dependencies..."
  npm install
fi

echo "Starting desktop mode..."
npm run desktop
