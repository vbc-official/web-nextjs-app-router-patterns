#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="002"
SKILL_SLUG="web-nextjs-app-router-patterns"
REPO_URL="https://github.com/vbc-official/web-nextjs-app-router-patterns.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Next.js Version & Runtime" "Exact Next.js version (14.x, 15.x, etc.) and target runtime (Node.js or Edge) for each route."
  printf '  - %s: %s\n' "Route & Layout Map" "URL hierarchy, shared layouts, parallel/intercepting route needs, and loading/error boundary requirements."
  printf '  - %s: %s\n' "Data & Auth Layer" "Database client or API endpoints, session verification mechanism, and per-user vs. public data classification."
  printf '  - %s: %s\n' "Caching & Freshness SLA" "Whether pages should be static, ISR-revalidated by time/tag, or dynamically rendered per request."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] App Router directory structure with clean Server/Client component separation."
  printf '%s\n' "2. [ ] Streaming `<Suspense>` boundaries and matching `loading.tsx` / `error.tsx` segments."
  printf '%s\n' "3. [ ] Schema-validated, auth-checked Server Actions with explicit cache invalidation tags."
  printf '%s\n' "4. [ ] Verified `next build` output with zero server-only leaks and expected static/dynamic route flags."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
