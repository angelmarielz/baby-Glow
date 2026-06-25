import Link from "next/link";
import { LinkButton } from "@/components/ui/button";
import { CUSTOMS_KB } from "@/lib/customs-kb";

export const metadata = {
  title: "寶寶成長育兒平台 — 陪你紀錄每一個第一次",
};

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-paper bg-paper-grain">
      <Header />
      <main className="flex-1">
        <Hero />
        <Customs />
        <Features />
        <BeforeWeBuild />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  );
}

function Header() {
  return (
    <header className="border-b border-line-soft bg-paper/80 backdrop-blur sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="font-serif text-lg text-ink">寶寶成長</span>
          <span className="eyebrow text-[10px]">Baby · Grow</span>
        </Link>
        <nav className="flex items-center gap-1.5">
          <Link
            href="#customs"
            className="hidden sm:inline-block text-sm text-ink-soft px-3 py-1.5 hover:text-terracotta-deep"
          >
            傳統習俗
          </Link>
          <Link
            href="#features"
            className="hidden sm:inline-block text-sm text-ink-soft px-3 py-1.5 hover:text-terracotta-deep"
          >
            功能
          </Link>
          <LinkButton href="/family/create" size="sm">
            建立家庭
          </LinkButton>
        </nav>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-[420px] arc-bg opacity-70 pointer-events-none" />
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6 animate-fade-up">
          <p className="eyebrow">CELEBRATE · 紀錄 · 籌備</p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.15] text-ink">
            陪寶寶從出生<br />
            走過第一個成長旅程
          </h1>
          <p className="text-ink-soft text-base sm:text-lg max-w-xl leading-relaxed">
            寶寶成長育兒平台讓全家人一起紀錄成長、籌備傳統儀式。
            <br />
            滿月、收涎、周歲、抓週 — 系統幫你自動算好日期、列好待辦，
            連阿公阿嬤都能輕鬆參與。
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <LinkButton href="/family/create" size="lg">
              立即建立家庭
            </LinkButton>
            <Link
              href="#customs"
              className="text-sm text-ink-soft hover:text-terracotta-deep transition inline-flex items-center gap-1"
            >
              先看看會涵蓋哪些習俗
              <span aria-hidden>→</span>
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-ink-mute">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sage" /> 完全免費
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sage" /> 無需帳號
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sage" /> 編輯連結即權限
            </span>
          </div>
        </div>

        <div className="lg:col-span-5">
          <HeroCard />
        </div>
      </div>
    </section>
  );
}

function HeroCard() {
  return (
    <div className="card-soft p-6 sm:p-8 relative">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="eyebrow text-[10px]">寶寶檔案 · PREVIEW</p>
          <p className="font-serif text-2xl mt-1">小寶</p>
          <p className="text-ink-soft text-xs">2025 / 11 / 20 出生 · 3 個月 5 天</p>
        </div>
        <div className="w-14 h-14 rounded-full bg-terracotta-tint flex items-center justify-center text-2xl">
          👶
        </div>
      </div>

      <div className="divider-soft my-4" />

      <p className="eyebrow text-[10px] mb-3">UPCOMING · 即將到來</p>
      <ul className="space-y-2.5">
        <SamplePreviewRow
          color="terracotta"
          name="滿月"
          when="2025/12/20"
          countdown="已過 8 天"
        />
        <SamplePreviewRow
          color="blush"
          name="收涎"
          when="2026/03/20"
          countdown="還有 84 天"
        />
        <SamplePreviewRow
          color="gold"
          name="抓週"
          when="2026/11/20"
          countdown="還有 330 天"
        />
      </ul>

      <div className="mt-5 pt-4 border-t border-line-soft flex items-center justify-between text-xs text-ink-mute">
        <span>家人共 3 位協作中</span>
        <span>📷 12 篇日記</span>
      </div>
    </div>
  );
}

function SamplePreviewRow({
  color,
  name,
  when,
  countdown,
}: {
  color: "terracotta" | "blush" | "gold" | "sage" | "sky";
  name: string;
  when: string;
  countdown: string;
}) {
  const dotClass: Record<typeof color, string> = {
    terracotta: "bg-terracotta",
    blush: "bg-blush",
    gold: "bg-gold",
    sage: "bg-sage",
    sky: "bg-sky",
  };
  return (
    <li className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <span
          className={`w-2 h-2 rounded-full ${dotClass[color]}`}
          aria-hidden
        />
        <div className="min-w-0">
          <p className="text-sm text-ink">{name}</p>
          <p className="text-[11px] text-ink-mute">{when}</p>
        </div>
      </div>
      <span className="text-xs text-ink-soft">{countdown}</span>
    </li>
  );
}

function Customs() {
  return (
    <section id="customs" className="border-t border-line-soft bg-white/40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="text-center mb-10 sm:mb-14">
          <p className="eyebrow">傳統習俗 · CUSTOMS</p>
          <h2 className="font-serif text-3xl sm:text-4xl mt-2">
            從出生到周歲，每個重要時刻都不錯過
          </h2>
          <p className="text-ink-soft mt-3 max-w-xl mx-auto text-sm sm:text-base">
            內建華人育兒傳統習俗知識庫，提供「傳統版」與「現代簡化版」兩種建議，
            <br />
            讓家庭依自己的步調挑選。
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CUSTOMS_KB.map((custom) => (
            <article key={custom.slug} className="card-soft p-5">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-serif text-xl">{custom.title}</h3>
                <span className={`pill pill-${custom.tone}`}>
                  {custom.whenLabel}
                </span>
              </div>
              <p className="text-ink-soft text-sm leading-relaxed">
                {custom.oneLiner}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Features() {
  const features = [
    {
      title: "自動推算習俗日期",
      desc: "輸入寶寶出生日期，系統幫你算好滿月、收涎、周歲、抓週的日子，並在前 2 週、1 週提醒。",
      icon: "📅",
    },
    {
      title: "成長紀錄一條時間軸",
      desc: "身高體重折線圖、第一次翻身/走路/說話里程碑、日常相片日記，整合成一條完整的成長故事。",
      icon: "📈",
    },
    {
      title: "活動籌備與分工",
      desc: "每個習俗都能展開成活動專案：待辦清單、賓客名單、簡易預算記帳、指派家人分工。",
      icon: "📝",
    },
    {
      title: "全家共同編輯",
      desc: "用一個分享連結讓爸媽、阿公阿嬤、阿姨叔叔都能登錄、寫日記、留言祝福。",
      icon: "👨‍👩‍👧",
    },
    {
      title: "抓週專屬紀錄",
      desc: "內建 19 種傳統與現代抓週物品建議，現場可勾選寶寶抓取順序，留下趣味紀念。",
      icon: "✨",
    },
    {
      title: "好上手、適合長輩",
      desc: "介面簡潔、字大好讀；主要操作都在 3 層內，不熟 3C 的長輩也能輕鬆查看寶寶近況。",
      icon: "🍵",
    },
  ];

  return (
    <section id="features" className="border-t border-line-soft">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="text-center mb-10 sm:mb-14">
          <p className="eyebrow">特色 · FEATURES</p>
          <h2 className="font-serif text-3xl sm:text-4xl mt-2">
            為新手爸媽設計，全家人都能用
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f) => (
            <div key={f.title} className="card-flat p-5">
              <div className="text-2xl mb-3">{f.icon}</div>
              <h3 className="font-serif text-lg mb-1.5">{f.title}</h3>
              <p className="text-ink-soft text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function BeforeWeBuild() {
  const items = [
    "電商 / 團購 / 金流",
    "開放式公開社群、陌生人交友",
    "AI 影像辨識、自動相片整理",
    "多寶寶複雜家族樹（僅支援同一家庭多個寶寶）",
  ];
  return (
    <section className="border-t border-line-soft bg-white/40">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <p className="eyebrow text-center">本期不包含</p>
        <h2 className="font-serif text-2xl sm:text-3xl text-center mt-2 mb-6">
          以「簡潔好上手」為先，避免功能繁雜
        </h2>
        <ul className="space-y-2 text-sm text-ink-soft">
          {items.map((item) => (
            <li key={item} className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-ink-mute" />
              {item}
            </li>
          ))}
        </ul>
        <p className="text-xs text-ink-mute mt-6 text-center leading-relaxed">
          我們相信「以單一寶寶為中心、以家庭為單位」的紀錄工具，
          <br />
          比一個功能繁雜的社群 App 更能陪你走過這段珍貴的旅程。
        </p>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="border-t border-line-soft bg-terracotta-tint/50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 sm:py-20 text-center">
        <p className="eyebrow">準備好了嗎</p>
        <h2 className="font-serif text-3xl sm:text-4xl mt-2 mb-4">
          現在就開始紀錄寶寶的成長
        </h2>
        <p className="text-ink-soft mb-6 max-w-xl mx-auto">
          不需要註冊、不需要 Email — 建立家庭後會給你一個專屬連結，分享給家人即可共同編輯。
        </p>
        <LinkButton href="/family/create" size="lg">
          建立屬於我們家的紀錄
        </LinkButton>
      </div>
    </section>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-line-soft py-8 text-center">
      <p className="text-xs text-ink-mute">
        寶寶成長育兒平台 · MVP · 以家庭為單位的紀錄工具
      </p>
    </footer>
  );
}
