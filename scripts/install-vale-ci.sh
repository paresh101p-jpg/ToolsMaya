#!/usr/bin/env bash
# Shared pinned Vale binary; no per-release compiler install or paid API.
set -euo pipefail
: "${RUNNER_TEMP:?}" "${GITHUB_PATH:?}"
work="$(mktemp -d "$RUNNER_TEMP/maya-vale.XXXXXX")"
archive="$work/vale.tar.gz"
curl --fail --silent --show-error --location --max-time 60 \
  https://github.com/vale-cli/vale/releases/download/v3.12.0/vale_3.12.0_Linux_64-bit.tar.gz -o "$archive"
printf '%s  %s\n' '3f4ea05cd1f2291b660ecf11a77cbb6b544b0f3b780604ad183f63285611321b' "$archive" | sha256sum -c -
tar -xzf "$archive" -C "$work" vale
"$work/vale" --version
echo "$work" >> "$GITHUB_PATH"
