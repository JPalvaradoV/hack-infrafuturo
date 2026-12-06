#!/usr/bin/env bash
# Pide las llaves sin mostrarlas, las guarda en .env y verifica que sirvan.
# Uso:  bash scripts/llaves.sh
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1
[ -f .env ] || cp .env.example .env

guardar() {
  local k="$1" prompt="$2" v
  printf '\n%s\n' "$prompt"
  read -r -s -p "  Pega la llave (no se verá) y Enter, o Enter solo para omitir: " v
  echo
  [ -z "$v" ] && { echo "  omitida"; return; }
  python3 - "$k" "$v" <<'PY'
import sys, pathlib, re
k, v = sys.argv[1], sys.argv[2].strip()
p = pathlib.Path(".env"); s = p.read_text(encoding="utf-8")
if re.search(rf"^{k}=", s, re.M):
    s = re.sub(rf"^{k}=.*$", f"{k}={v}", s, flags=re.M)
else:
    s = s.rstrip("\n") + f"\n{k}={v}\n"
p.write_text(s, encoding="utf-8")
print(f"  guardada en .env ({len(v)} caracteres)")
PY
}

echo "=== Guardar llaves en .env ==="
guardar ANTHROPIC_API_KEY  "ANTHROPIC  -> https://console.anthropic.com/settings/keys"
guardar ELEVENLABS_API_KEY "ELEVENLABS -> https://elevenlabs.io/app/settings/api-keys"
guardar FIRECRAWL_API_KEY  "FIRECRAWL  -> https://www.firecrawl.dev/app/api-keys"
guardar CROMA_API_KEY      "CROMA      -> https://platform.usecroma.com  (llave de ORGANIZACION, no personal)"

echo
echo "--- Modelos para trabajo masivo OFFLINE (no para el chat ni la voz) ---"
guardar VELUM_API_KEY      "VELUM      -> llave de Velum Labs (Inkling 2 Mini, creditos ilimitados)"
guardar VELUM_BASE_URL     "VELUM URL  -> base URL de Velum (ej: https://inkling.velum.sh/v1)"
guardar MISTRAL_API_KEY    "MISTRAL    -> https://console.mistral.ai/api-keys"

echo
echo "=== Verificando (ninguna llave se imprime) ==="
set -a; . ./.env; set +a
chk() { printf '  %-12s %s\n' "$1" "$2"; }

if [ -n "${ANTHROPIC_API_KEY:-}" ]; then
  c=$(curl -s -o /dev/null -w '%{http_code}' https://api.anthropic.com/v1/messages \
      -H "x-api-key: $ANTHROPIC_API_KEY" -H "anthropic-version: 2023-06-01" \
      -H "content-type: application/json" \
      -d '{"model":"claude-haiku-4-5-20251001","max_tokens":1,"messages":[{"role":"user","content":"hi"}]}')
  [ "$c" = 200 ] && chk ANTHROPIC "OK" || chk ANTHROPIC "FALLA (http $c)"
else chk ANTHROPIC "vacia"; fi

if [ -n "${ELEVENLABS_API_KEY:-}" ]; then
  c=$(curl -s -o /dev/null -w '%{http_code}' https://api.elevenlabs.io/v1/user -H "xi-api-key: $ELEVENLABS_API_KEY")
  [ "$c" = 200 ] && chk ELEVENLABS "OK" || chk ELEVENLABS "FALLA (http $c)"
else chk ELEVENLABS "vacia"; fi

if [ -n "${FIRECRAWL_API_KEY:-}" ]; then
  c=$(curl -s -o /dev/null -w '%{http_code}' https://api.firecrawl.dev/v2/team/credit-usage -H "Authorization: Bearer $FIRECRAWL_API_KEY")
  [ "$c" = 200 ] && chk FIRECRAWL "OK" || chk FIRECRAWL "revisar (http $c)"
else chk FIRECRAWL "vacia"; fi

if [ -n "${CROMA_API_KEY:-}" ]; then
  c=$(curl -s -o /dev/null -w '%{http_code}' -X POST https://api.croma.run/mcp \
      -H "Authorization: Bearer $CROMA_API_KEY" -H "Content-Type: application/json" \
      -H "Accept: application/json, text/event-stream" \
      -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}')
  [ "$c" = 200 ] && chk CROMA "OK por MCP" || chk CROMA "MCP da $c -> usar REST (issue #5)"
else chk CROMA "vacia"; fi

if [ -n "${VELUM_API_KEY:-}" ] && [ -n "${VELUM_BASE_URL:-}" ]; then
  c=$(curl -s -o /dev/null -w '%{http_code}' "${VELUM_BASE_URL%/}/models" -H "Authorization: Bearer $VELUM_API_KEY")
  [ "$c" = 200 ] && chk VELUM "OK" || chk VELUM "FALLA (http $c)"
else chk VELUM "vacia o falta VELUM_BASE_URL"; fi

if [ -n "${MISTRAL_API_KEY:-}" ]; then
  c=$(curl -s -o /dev/null -w '%{http_code}' https://api.mistral.ai/v1/models -H "Authorization: Bearer $MISTRAL_API_KEY")
  [ "$c" = 200 ] && chk MISTRAL "OK" || chk MISTRAL "FALLA (http $c)"
else chk MISTRAL "vacia"; fi

echo
echo "=== Estado del .env (sin mostrar valores) ==="
while IFS= read -r l; do
  case "$l" in ''|\#*) continue;; *=*)
    k="${l%%=*}"; v="${l#*=}"
    if [ -z "$v" ]; then printf '  %-24s vacia\n' "$k"
    elif [ "$k" = PAYKU_BASE_URL ] || [ "$k" = VELUM_BASE_URL ] || [ "$k" = VELUM_MODEL ]; then printf '  %-24s %s\n' "$k" "$v"
    else printf '  %-24s %s caracteres\n' "$k" "${#v}"; fi;;
  esac
done < .env
git check-ignore .env >/dev/null && echo "  .env ignorado por git OK"
