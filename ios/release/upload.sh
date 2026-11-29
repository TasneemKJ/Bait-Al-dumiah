#!/bin/bash
# The studio's release script lives once in the shared engine (engine/toolkit/release/upload.sh, reached as
# games/tas-engine). This file only forwards to it, so every game uploads the same way.
exec "$(cd "$(dirname "$0")" && pwd)/../../../tas-engine/toolkit/release/upload.sh" "$@"
