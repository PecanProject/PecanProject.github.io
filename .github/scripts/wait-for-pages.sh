#!/usr/bin/env bash
set -eu

url=$1
expected=$2
download=$(mktemp)
trap 'rm -f "$download"' EXIT

# A successful push can precede the Pages build. Compare the actual document
# because the previous deployment also returns HTTP 200 at the same URL.
for ((attempt = 1; attempt <= 60; attempt++)); do
  if curl --fail --silent --show-error --max-time 10 \
      "${url}?build=${GITHUB_RUN_ID}-${GITHUB_RUN_ATTEMPT}-$attempt" -o "$download" &&
      cmp -s "$expected" "$download"; then
    exit 0
  fi
  sleep 10
done

echo "GitHub Pages did not serve $expected at $url in time." >&2
exit 1
