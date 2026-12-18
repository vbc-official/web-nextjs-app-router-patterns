import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

export function buildDetailedAuditReport(payload: Record<string, unknown>): string {
  const summary = validateSkillInput(payload);
  const lines: string[] = [
    `# Audit Report: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `- Ready: ${summary.ready}`,
    `- Readiness: ${summary.readinessPercent}%`,
    `- Missing: ${summary.missingFields.join(", ") || "None"}`,
    "",
    "## Workflow Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. **${step.stepTitle}**`);
    step.actions.forEach((a) => lines.push(`   - ${a}`));
  });
  lines.push("", "## Guardrails");
  SKILL_SPEC.rules.forEach((r) => lines.push(`- ${r}`));
  return lines.join("\n");
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
