#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
URL="file://${PROJECT_ROOT}/src/web/index.html"

open_browser() {
  if command -v wslview >/dev/null 2>&1; then
    wslview "$URL" >/dev/null 2>&1 &
    return 0
  fi
  if command -v google-chrome >/dev/null 2>&1; then
    google-chrome --new-window --app="$URL" --window-size=1400,900 >/dev/null 2>&1 &
    return 0
  fi
  if command -v chromium-browser >/dev/null 2>&1; then
    chromium-browser --new-window --app="$URL" --window-size=1400,900 >/dev/null 2>&1 &
    return 0
  fi
  if command -v chromium >/dev/null 2>&1; then
    chromium --new-window --app="$URL" --window-size=1400,900 >/dev/null 2>&1 &
    return 0
  fi
  if command -v brave-browser >/dev/null 2>&1; then
    brave-browser --new-window --app="$URL" --window-size=1400,900 >/dev/null 2>&1 &
    return 0
  fi
  if command -v microsoft-edge >/dev/null 2>&1; then
    microsoft-edge --new-window --app="$URL" --window-size=1400,900 >/dev/null 2>&1 &
    return 0
  fi
  if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$URL" >/dev/null 2>&1 &
    return 0
  fi
  return 1
}

if open_browser; then
  echo "Browser opened: $URL"
else
  echo "No browser opener found. Open this URL manually:"
  echo "$URL"
fi
