#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
node scripts/validate-visa-edition.cjs
mkdir -p dist/server
node scripts/embed.mjs
