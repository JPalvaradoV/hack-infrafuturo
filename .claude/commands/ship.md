1. Corre `uv run ruff check .`, `uv run ruff format --check .` y `uv run pytest`
   sobre el paquete que modificaste. Si algo falla, arréglalo o avísame.
2. Si cambiaste packages/core/src/core/schemas/, regenera el contrato:
   `uv run contrato > docs/contrato.json`
   y avísame explícitamente que el contrato cambió, porque hay que decírselo
   al otro humano.
3. Agrega una línea a docs/STATUS.md.
4. Commitea con un mensaje claro en español (qué y por qué).
5. Haz push de la rama y abre un PR con `gh pr create`, con un resumen corto y
   "Closes #<issue>".
6. Dame el link del PR.
