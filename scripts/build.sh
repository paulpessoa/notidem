#!/usr/bin/env bash
# Build the Chrome Web Store package from extension/.
# Usage: bash scripts/build.sh   ->  dist/notidem-vX.Y.Z.zip
set -euo pipefail
exec node "$(dirname "$0")/build.mjs"
