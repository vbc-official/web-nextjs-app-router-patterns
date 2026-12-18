---
name: web-nextjs-app-router-patterns
description: >-
  Use when: Designing new routes, layouts, and data-fetching topologies in Next.js 14 or 15 App Router. Architects Next.js App Router applications using React Server Components, streaming Suspense boundaries, granular caching, and validated Server Actions for optimal TTFB and security. Produces: App Router directory structure with clean Server/Client component separation. | Kích hoạt khi cần: Kiến trúc Next.js App Router, Server Components và Server Actions - Xây dựng ứng dụng Next.js App Router với React Server Components, streaming Suspense, caching chi tiết và Server Actions được kiểm tra dữ liệu để tối ưu TTFB và bảo mật..
---

# Next.js App Router, Server Components, and Server Actions (Kiến trúc Next.js App Router, Server Components và Server Actions)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Frontend & Web Engineering | **Repository:** `vbc-official/web-nextjs-app-router-patterns`
> **VI Summary:** Xây dựng ứng dụng Next.js App Router với React Server Components, streaming Suspense, caching chi tiết và Server Actions được kiểm tra dữ liệu để tối ưu TTFB và bảo mật.

## 1. When to Use / Khi nào kích hoạt
- Designing new routes, layouts, and data-fetching topologies in Next.js 14 or 15 App Router.
- Migrating legacy Pages Router data fetching (getServerSideProps/getStaticProps) to Server Components and route segment configs.
- Implementing form mutations or optimistic updates with Server Actions, Zod validation, and cache revalidation.
- Debugging stale cache behavior, accidental dynamic rendering opt-outs, or oversized client JS bundles.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Keep Server Components as the default; push `'use client'` boundaries down to the smallest interactive leaf components.
- Fetch data directly where it is consumed in Server Components and rely on request memoization rather than prop-drilling from root layouts.
- Treat every Server Action as a public HTTP POST endpoint: always authenticate, authorize, and validate inputs on the server.
- Wrap slow independent data dependencies in `<Suspense>` boundaries so the shell and fast data stream immediately.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Next.js Version & Runtime** | Exact Next.js version (14.x, 15.x, etc.) and target runtime (Node.js or Edge) for each route. |
| **Route & Layout Map** | URL hierarchy, shared layouts, parallel/intercepting route needs, and loading/error boundary requirements. |
| **Data & Auth Layer** | Database client or API endpoints, session verification mechanism, and per-user vs. public data classification. |
| **Caching & Freshness SLA** | Whether pages should be static, ISR-revalidated by time/tag, or dynamically rendered per request. |

## 4. Step-by-Step Workflow / Quy trình thực hiện
### Step 1: Partition Server vs. Client Boundaries
  - Audit components for browser-only APIs, event handlers, or React hooks (useState, useEffect) and isolate them into `'use client'` leaf files.
  - Pass serializable props only across the Server-to-Client boundary, or pass Server Components as `children` into Client wrappers.

### Step 2: Design Parallel Data Fetching and Streaming
  - Eliminate sequential waterfalls by initiating independent async fetches with `Promise.all` or separate async Server Components.
  - Place `<Suspense fallback={<Skeleton />}>` around non-critical or high-latency sections to unblock initial HTML streaming.

### Step 3: Configure Explicit Caching and Revalidation
  - Tag cached queries with `revalidateTag` keys or `unstable_cache` / `use cache` directives aligned to domain entities.
  - Verify whether reading `cookies()`, `headers()`, or `searchParams` intentionally opts the route into dynamic rendering.

### Step 4: Implement Hardened Server Actions
  - Validate FormData or JSON payloads with a schema library (e.g., Zod) and return typed field-level error states.
  - Verify user session and resource ownership inside the action before mutating data, then call `revalidatePath` or `revalidateTag`.

### Step 5: Verify Build Output and Route Behavior
  - Run `next build` and inspect the route table to confirm static, SSG, and dynamic markers match expectations.
  - Test `loading.tsx`, `error.tsx`, and `not-found.tsx` fallbacks under simulated latency and failure conditions.

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- Client Boundary Rule: never import server-only secrets, DB clients, or `server-only` modules inside a `'use client'` file or its transitive imports.
- Action Security Rule: Server Actions must never trust hidden form fields for userId, role, or price; derive identity from the verified server session.
- Waterfall Budget: sequential server awaits on independent queries must be <= 1 hop unless data B strictly depends on the result of data A.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Marking a top-level `layout.tsx` or `page.tsx` with `'use client'`, forcing the entire route tree into the client bundle.
- [!] Forgetting that Next.js 15 changed `fetch` and GET Route Handlers to uncached by default, causing unexpected DB load or assumptions.
- [!] Throwing raw errors inside Server Actions for expected validation failures instead of returning structured `{ ok: false, errors }` state.

### Verification Checklist
- [ ] App Router directory structure with clean Server/Client component separation.
- [ ] Streaming `<Suspense>` boundaries and matching `loading.tsx` / `error.tsx` segments.
- [ ] Schema-validated, auth-checked Server Actions with explicit cache invalidation tags.
- [ ] Verified `next build` output with zero server-only leaks and expected static/dynamic route flags.
