<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# baby-grow

寶寶成長育兒平台 — 以單一寶寶為中心、以家庭為單位的成長紀錄與華人傳統習俗（滿月、收涎、周歲、抓週）籌備工具。

## Tech stack
- Next.js 16 (App Router, Turbopack default), React 19
- TailwindCSS 4（透過 `@theme` 定義 design tokens；不使用 `tailwind.config`）
- Prisma 6 + SQLite (file-based, easy local dev)
- Server Actions for all mutations
- 中文（繁體）介面為主

## Conventions
- Identifiers (DB columns, route segments, code) 用英文；UI 文案用繁體中文。
- 路由：
  - `/` — 介紹頁
  - `/family/create` — 建立家庭
  - `/f/[token]/...` — 家庭內所有頁面（token = 家庭編輯權限）
- 一個 token 可以分享給家人共同編輯（簡化版權限：擁有連結即可編輯）。
- 寶寶的習俗日期（滿月、收涎、周歲、抓週）一律由 `src/lib/date-utils.ts` 推算，UI 不要重複計算。
- 習俗知識庫是靜態內容，定義在 `src/lib/customs-kb.ts`，便於版本控管。
