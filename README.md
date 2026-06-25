# 寶寶成長育兒平台 · baby-grow

> 陪寶寶從出生走過第一個成長旅程
> 以單一寶寶為中心、以家庭為單位的成長紀錄與華人傳統習俗（滿月、收涎、周歲、抓週）籌備工具。

![tech](https://img.shields.io/badge/Next.js-16-black) ![react](https://img.shields.io/badge/React-19-61dafb) ![tw](https://img.shields.io/badge/Tailwind-4-38bdf8) ![prisma](https://img.shields.io/badge/Prisma-6-2d3748) ![sqlite](https://img.shields.io/badge/SQLite-3-003b57)

---

## 為什麼做這個

市面上的育兒 App 不是太雜（社群、團購、廣告滿天飛），就是太單一（只記體重）。新手爸媽真正缺的是：
- 一個**安靜的地方**，跟全家人一起紀錄寶寶的成長
- 一份**靠譜的清單**，提醒滿月、收涎、周歲該準備什麼
- 一個**簡單到阿嬤也能用**的介面，全家共同參與

這個專案實作了 SRS 中的第一階段 + 部分第二階段功能。

## 已實作的功能

| 區塊 | 功能 |
| --- | --- |
| 家庭與寶寶 | 建立家庭、新增多位寶寶、編輯/封存、用一個分享連結讓家人共同編輯 |
| 習俗知識庫 | 內建 6 個習俗（三朝、滿月、百日、收涎、周歲、抓週）— 含由來、傳統與現代做法、籌備建議清單；抓週另含 19 樣常見物品 |
| 自動推算習俗日期 | 輸入出生日期後，系統自動算好所有習俗的日子，並在 dashboard 倒數提醒 |
| 活動籌備 | 從習俗一鍵建立活動；含待辦清單（指派家人、截止日）、賓客名單（出席狀態、通知狀態）、簡易預算記帳、抓週物品紀錄 |
| 成長紀錄 | 身高/體重/頭圍紀錄（含 SVG 趨勢圖）、里程碑（12 種預設 + 自訂）、相片日記（依月份分群） |
| 家庭設定 | 家庭名稱、成員列表（含關係標籤）、分享連結 |

**本期不包含**（避免功能蔓延）：電商/團購/金流、開放式社群、AI 影像辨識、農曆對照、PDF 匯出 — 這些保留給 v2。

## 技術棧

- **Next.js 16** — App Router、Turbopack（預設）、Server Actions
- **React 19**
- **TailwindCSS 4** — 透過 `@theme` 在 `globals.css` 定義 design tokens（不用 `tailwind.config`）
- **Prisma 6** + **PostgreSQL** — 用 Neon 或 Vercel Postgres 都行；本機開發也接同一支 Postgres（也可用 docker-compose 跑本地 Postgres）
- **Zod** — Server Action 參數驗證
- **date-fns** — 日期運算（含華人習俗的 +30 天、+4 個月、+1 年）

## 快速開始

需要一個 Postgres 連線字串（本機開發與部署都用 Postgres）。最快的方式：

- **Neon**（推薦，免費 tier 慷慨）— <https://neon.tech> 註冊 → Create project → 複製 *Pooled* connection string
- **Vercel Postgres** — 部署後在 Vercel Dashboard → Storage → Create Database 一鍵建立，自動注入 `DATABASE_URL`
- **Supabase** — <https://supabase.com> → 新專案 → Settings > Database → 複製 Transaction pooler URL

把連線字串設到 `.env`：

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require"
```

然後：

```bash
# 1. 安裝依賴
npm install

# 2. 把 schema 套到資料庫
npx prisma migrate deploy
# 第一次跑且 prisma/migrations 是空的話改用：
npx prisma db push

# 3. 灌入示範資料（可選）
npm run db:seed

# 4. 啟動 dev server
npm run dev
```

然後打開：

- 介紹頁：<http://localhost:3000>
- 示範家庭（若有 seed）：<http://localhost:3000/f/demo000baby000grow000a>
- 或自己建立：<http://localhost:3000/family/create>

## 部署到 Vercel

```bash
# 一次性：登入並 link
npm i -g vercel
vercel login
vercel link

# 部署
vercel deploy --prod
```

第一次部署前要先設好 production 的 `DATABASE_URL`：

- 用 Vercel 內建 Postgres：Dashboard → Storage → Create Database → Postgres → 連結到專案後自動注入
- 或自備 Neon：`vercel env add DATABASE_URL production` 後貼上連線字串

部署時 `npm run build` 會自動跑 `prisma migrate deploy`，第一次部署需要先在 production DB 跑過 `prisma db push` 來建表（migration 目錄是空的時候）。

## 設計系統

設計靈感取自溫暖的紙質、襯線標題、陶土橘與苔綠搭配的色票，營造「適合長輩看的雜誌感」而非「app 風格」。

主要 design tokens（定義於 `src/app/globals.css`）：
- `--color-paper` `--color-paper-deep` — 奶油米白底
- `--color-terracotta` — 主色：陶土橘
- `--color-sage` — 次要色：苔綠（完成、健康）
- `--color-gold` — 燙金（傳統喜慶）
- `--font-serif`（Cormorant Garamond + Noto Serif TC） — 標題
- `--font-sans`（Noto Sans TC） — 內文

## 目錄結構

```
src/
├── app/
│   ├── page.tsx                    # 介紹頁（landing）
│   ├── family/create/              # 建立家庭
│   └── f/[token]/                  # 家庭內所有頁面（token = 編輯權限）
│       ├── page.tsx                # 首頁 / dashboard
│       ├── babies/                 # 寶寶相關
│       │   ├── new/
│       │   └── [babyId]/
│       │       ├── page.tsx        # 寶寶總覽 + 習俗時間軸
│       │       ├── growth/         # 成長數據 + SVG 圖表
│       │       ├── milestones/     # 里程碑
│       │       ├── diary/          # 相片日記
│       │       └── edit/
│       ├── customs/                # 習俗知識庫
│       │   └── [slug]/
│       ├── events/                 # 活動籌備
│       │   ├── new/
│       │   └── [eventId]/          # 含待辦/賓客/預算/抓週/備註
│       └── settings/               # 家庭設定
├── components/
│   ├── ui/                         # 通用 primitives（Card/Button/Input/Pill 等）
│   ├── family/shell.tsx            # 家庭內共用 layout（含 sidebar）
│   └── baby/baby-header.tsx        # 寶寶頁共用 header + sub-nav
└── lib/
    ├── db.ts                       # Prisma client singleton
    ├── tokens.ts                   # nanoid token 產生
    ├── date-utils.ts               # 習俗日期推算 + 年齡顯示
    ├── customs-kb.ts               # 習俗知識庫（靜態內容）
    ├── family.ts                   # 家庭 CRUD
    ├── uploads.ts                  # 本地檔案上傳（public/uploads）
    └── utils.ts
```

## 開發約定

- DB 欄位、route segments、code identifiers 一律用英文；UI 文案用繁體中文。
- 一個 token 即為編輯權限（MVP 簡化版）— 後續會加角色分級與密碼鎖。
- 寶寶的習俗日期一律由 `src/lib/date-utils.ts` 推算，UI 不要重複計算。
- 習俗知識庫的內容版本控管在 `src/lib/customs-kb.ts`；新增習俗請同步更新 `CustomSlug` 型別。
- 所有寫入操作走 **Server Action**（`actions.ts` 放在頁面旁邊）— 用 Zod 驗證、用 `revalidatePath` 重新整理。
- 相片現階段存在 `public/uploads/`（本機開發）；上 production 時改接物件儲存。

## 常用指令

```bash
npm run dev          # 開發
npm run build        # production build
npm run start        # 跑 production build
npm run lint         # ESLint
npm run db:migrate   # 套用新的 Prisma migration（會問你 migration 名）
npm run db:reset     # 重置資料庫（會清空所有資料）
npm run db:seed      # 灌入示範資料
```

## 下一步（未實作）

短期：
- [ ] 農曆對照（部分家庭依農曆推算）
- [ ] 真正的多家庭帳號制 + Email 通知
- [ ] 「匯出成 PDF 電子相冊」
- [ ] 推播提醒（習俗日期前 2 週、1 週）

中期：
- [ ] 角色分級（admin / member / viewer）真正生效
- [ ] 抓週物品的「拖拉佈置」互動式工具
- [ ] 公開分享頁（給遠方家人看）

---

設計參考來自婚禮籌備 App「EN-VITE」的紙質、襯線、橘色系視覺語言。
