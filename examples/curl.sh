#!/usr/bin/env bash
# Three calls that show what the API exposes, in the order a new integration should make them.
set -euo pipefail

BASE="${APPSCREENDESIGN_API_URL:-https://appscreendesign.com}"
KEY="${APPSCREENDESIGN_API_KEY:-}"

echo "1. Output families (no key required)"
curl -fsS "$BASE/v1/families" | head -c 400; echo

echo
echo "2. Templates for the iPhone family (no key required)"
curl -fsS "$BASE/v1/templates?family=iphone" | head -c 400; echo

if [ -z "$KEY" ]; then
  echo
  echo "APPSCREENDESIGN_API_KEY is not set; stopping before the authenticated calls."
  exit 0
fi

echo
echo "3. What this key can touch"
curl -fsS "$BASE/v1/auth/me" -H "Authorization: Bearer $KEY"; echo

echo
echo "4. Create a project from a template"
curl -fsS -X POST "$BASE/v1/projects" \
  -H "Authorization: Bearer $KEY" \
  -H "Content-Type: application/json" \
  -d '{"name":"Launch set","templateId":"headline-device","family":"iphone"}'; echo
