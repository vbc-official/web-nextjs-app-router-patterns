#!/usr/bin/env python3
"""Python runner and input validator for web-nextjs-app-router-patterns."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "002",
  "slug": "web-nextjs-app-router-patterns",
  "title": "Next.js App Router, Server Components, and Server Actions",
  "description": "Architects Next.js App Router applications using React Server Components, streaming Suspense boundaries, granular caching, and validated Server Actions for optimal TTFB and security.",
  "category": "Frontend & Web Engineering",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Next.js Version & Runtime",
      "detail": "Exact Next.js version (14.x, 15.x, etc.) and target runtime (Node.js or Edge) for each route."
    },
    {
      "field": "Route & Layout Map",
      "detail": "URL hierarchy, shared layouts, parallel/intercepting route needs, and loading/error boundary requirements."
    },
    {
      "field": "Data & Auth Layer",
      "detail": "Database client or API endpoints, session verification mechanism, and per-user vs. public data classification."
    },
    {
      "field": "Caching & Freshness SLA",
      "detail": "Whether pages should be static, ISR-revalidated by time/tag, or dynamically rendered per request."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Partition Server vs. Client Boundaries",
      "actions": [
        "Audit components for browser-only APIs, event handlers, or React hooks (useState, useEffect) and isolate them into `'use client'` leaf files.",
        "Pass serializable props only across the Server-to-Client boundary, or pass Server Components as `children` into Client wrappers."
      ]
    },
    {
      "stepTitle": "Design Parallel Data Fetching and Streaming",
      "actions": [
        "Eliminate sequential waterfalls by initiating independent async fetches with `Promise.all` or separate async Server Components.",
        "Place `<Suspense fallback={<Skeleton />}>` around non-critical or high-latency sections to unblock initial HTML streaming."
      ]
    },
    {
      "stepTitle": "Configure Explicit Caching and Revalidation",
      "actions": [
        "Tag cached queries with `revalidateTag` keys or `unstable_cache` / `use cache` directives aligned to domain entities.",
        "Verify whether reading `cookies()`, `headers()`, or `searchParams` intentionally opts the route into dynamic rendering."
      ]
    },
    {
      "stepTitle": "Implement Hardened Server Actions",
      "actions": [
        "Validate FormData or JSON payloads with a schema library (e.g., Zod) and return typed field-level error states.",
        "Verify user session and resource ownership inside the action before mutating data, then call `revalidatePath` or `revalidateTag`."
      ]
    },
    {
      "stepTitle": "Verify Build Output and Route Behavior",
      "actions": [
        "Run `next build` and inspect the route table to confirm static, SSG, and dynamic markers match expectations.",
        "Test `loading.tsx`, `error.tsx`, and `not-found.tsx` fallbacks under simulated latency and failure conditions."
      ]
    }
  ],
  "rules": [
    "Client Boundary Rule: never import server-only secrets, DB clients, or `server-only` modules inside a `'use client'` file or its transitive imports.",
    "Action Security Rule: Server Actions must never trust hidden form fields for userId, role, or price; derive identity from the verified server session.",
    "Waterfall Budget: sequential server awaits on independent queries must be <= 1 hop unless data B strictly depends on the result of data A."
  ],
  "pitfalls": [
    "Marking a top-level `layout.tsx` or `page.tsx` with `'use client'`, forcing the entire route tree into the client bundle.",
    "Forgetting that Next.js 15 changed `fetch` and GET Route Handlers to uncached by default, causing unexpected DB load or assumptions.",
    "Throwing raw errors inside Server Actions for expected validation failures instead of returning structured `{ ok: false, errors }` state."
  ],
  "checklist": [
    "App Router directory structure with clean Server/Client component separation.",
    "Streaming `<Suspense>` boundaries and matching `loading.tsx` / `error.tsx` segments.",
    "Schema-validated, auth-checked Server Actions with explicit cache invalidation tags.",
    "Verified `next build` output with zero server-only leaks and expected static/dynamic route flags."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
