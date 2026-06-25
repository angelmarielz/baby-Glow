import type { CustomSlug } from "./date-utils";

/**
 * 華人傳統育兒習俗知識庫
 *
 * 設計原則：
 *   - 內容平實、好懂，避免艱澀。
 *   - 提供「傳統版」與「現代簡化版」，讓不同家庭自行取捨。
 *   - 各地區、各家族的細節不盡相同；內容以「參考」為主。
 */

export interface CustomEntry {
  slug: CustomSlug;
  title: string;
  /** 短副標：時間點 */
  whenLabel: string;
  /** Eyebrow 標籤色 */
  tone: "terracotta" | "gold" | "sage" | "sky" | "blush";
  /** 一句話描述 */
  oneLiner: string;
  /** 由來 */
  origin: string;
  /** 傳統做法 */
  traditional: string[];
  /** 現代簡化版 */
  modern: string[];
  /** 建議準備項目（可一鍵帶入活動待辦） */
  checklist: string[];
  /** 特殊備註（例如抓週物品列表會另外給） */
  notes?: string;
}

export const CUSTOMS_KB: CustomEntry[] = [
  {
    slug: "san_chao",
    title: "三朝（報喜）",
    whenLabel: "出生後第 3 天",
    tone: "sky",
    oneLiner: "向親友、雙方長輩正式報告寶寶平安出生。",
    origin:
      "「三朝」原指嬰兒出生第三天為祂洗澡並向親友報喜。古時嬰兒夭折率高，能平安度過頭三天才算「站穩了」，因此特別慎重。",
    traditional: [
      "由產婦娘家或夫家備油飯、雞酒回禮給來探望的親友。",
      "外婆家準備「頭尾禮」（從帽子到鞋子整套衣物），祝福寶寶從頭到腳順利長大。",
      "正式向祖先稟告新成員加入。",
    ],
    modern: [
      "在家族群組或社群上發出生報喜訊息，附上寶寶照片與基本資訊。",
      "若有親友想來探望，事先約好時間，避免母嬰過度疲憊。",
      "外婆家送的「頭尾禮」可改為實用衣物或現金禮。",
    ],
    checklist: [
      "整理寶寶出生資訊（姓名、出生時間、身高體重）",
      "拍攝幾張寶寶正式照片",
      "擬定家族與好友的通知名單",
      "撰寫報喜訊息（中文版 / 英文版）",
      "安排親友探訪的時段與動線",
    ],
  },
  {
    slug: "man_yue",
    title: "滿月",
    whenLabel: "出生滿 30 天",
    tone: "terracotta",
    oneLiner: "慶祝寶寶平安度過第一個月，正式向親友宣告。",
    origin:
      "古時嬰兒過了一個月才算真正脫離高風險期。滿月禮源自此一里程碑，象徵寶寶「站穩了」，可以開始接受親友祝福。",
    traditional: [
      "剃胎髮（剃頭儀式）— 由舅舅或長輩執行，剃下的胎髮可製成胎毛筆紀念。",
      "送彌月禮 — 油飯、麻油雞、紅蛋、紅龜粿、蛋糕等致贈親友。",
      "辦滿月酒 — 宴請親友，正式向大家介紹寶寶。",
    ],
    modern: [
      "彌月禮多改為彌月禮盒（蛋糕、收涎餅乾、果乾等），方便宅配。",
      "滿月酒可改為小型家庭聚會或在家拍紀念照即可。",
      "胎毛筆改為紀念性質，許多家庭直接收藏胎髮、不再製筆。",
    ],
    checklist: [
      "預訂彌月禮盒（提早 2 週訂）",
      "整理收禮名單（親友地址、聯絡方式）",
      "安排剃胎髮 / 拍滿月紀念照",
      "若辦滿月酒：訂餐廳、訂菜單、確認賓客名單",
      "撰寫滿月感謝訊息",
      "胎毛紀念盒 / 胎毛筆（如需要）",
    ],
  },
  {
    slug: "bai_ri",
    title: "百日",
    whenLabel: "出生滿 100 天",
    tone: "gold",
    oneLiner: "祝福寶寶健康成長、百歲長命。",
    origin:
      "「百」象徵圓滿、長久。慶祝百日有「祝福寶寶長命百歲」之意，是繼滿月之後的另一個成長里程碑。",
    traditional: [
      "戴百家鎖 / 長命鎖 — 由親朋好友湊錢打造銀鎖，祝寶寶長命百歲。",
      "拍百日照、留下成長紀念。",
      "部分地區會做「百日宴」，性質類似簡化版滿月酒。",
    ],
    modern: [
      "百日寫真攝影是最常見的紀念方式，棚拍或居家拍均可。",
      "若無百家鎖傳統，可改為購買有紀念意義的小飾品或玩具。",
      "與家人小型聚餐慶祝即可，不一定辦宴會。",
    ],
    checklist: [
      "預約百日寫真攝影（提早 1 個月）",
      "準備拍照服裝、配件、道具",
      "決定是否辦小型家庭聚餐",
      "整理出生至 100 天的成長紀錄（身高體重、里程碑）",
    ],
  },
  {
    slug: "shou_xian",
    title: "收涎（做四月日）",
    whenLabel: "出生滿 4 個月",
    tone: "blush",
    oneLiner: "祝福寶寶不再流口水，順利長大、口齒清晰。",
    origin:
      "「收涎」原意為「收去口水」。嬰兒約四個月開始長牙、口水增多，傳統習俗以儀式祝福寶寶過了流口水期，能順利進入下一階段。",
    traditional: [
      "用紅線串「收涎餅」（中空的酥餅，可掛於頸上），由長輩拿餅在寶寶嘴邊輕擦並念吉祥話。",
      "常見吉祥話：「收涎收離離，囝仔來年好搖飼」、「收涎收離離，明年招小弟」等。",
      "由親友（特別是長輩）每人輪流為寶寶收涎，象徵眾人祝福。",
    ],
    modern: [
      "收涎餅多改為訂購精緻造型餅乾，搭配紅線、緞帶當禮品。",
      "可拍攝「收涎照」留念，請親友每人來「收涎」並拍照。",
      "場地通常選自家，氣氛輕鬆。",
    ],
    checklist: [
      "預訂收涎餅（提早 2-3 週）",
      "準備紅線 / 緞帶 / 收涎場地佈置",
      "邀請親友 — 確認到場名單",
      "準備吉祥話卡片給長輩",
      "安排攝影 / 自拍紀錄",
    ],
  },
  {
    slug: "zhou_sui",
    title: "周歲（度晬）",
    whenLabel: "出生滿 1 歲",
    tone: "terracotta",
    oneLiner: "慶祝寶寶滿週歲，常與抓週同日舉行。",
    origin:
      "「度晬」即「度過一歲」之意。古時嬰兒能順利活到一歲是極大的喜事，全家會盛大慶祝，並常於同日舉行「抓週」儀式預測未來。",
    traditional: [
      "準備周歲蛋糕、紅龜粿、紅蛋等吉祥食物。",
      "宴請家族親友，象徵寶寶「滿一歲、邁向新階段」。",
      "與抓週、剃頭、戴金飾等儀式合併進行。",
    ],
    modern: [
      "改為較小型的家族聚會，蛋糕造型可選寶寶喜歡的角色。",
      "拍周歲寫真，留下「一歲生日」紀念。",
      "抓週多在家中進行，搭配生日派對形式。",
    ],
    checklist: [
      "決定周歲慶祝形式（聚餐 / 派對 / 寫真）",
      "預訂周歲蛋糕、餐點",
      "佈置場地、生日裝飾",
      "拍攝寫真 / 攝影師預約",
      "整理 0-1 歲成長相簿做為紀念",
      "若同日抓週：另見「抓週」清單",
    ],
  },
  {
    slug: "zhua_zhou",
    title: "抓週",
    whenLabel: "通常與周歲同日",
    tone: "gold",
    oneLiner: "擺放象徵不同職業的物品，觀察寶寶抓取的順序，趣味預測未來。",
    origin:
      "「抓週」起源於南北朝。古人相信周歲嬰兒所抓之物與未來志向相關，是預測寶寶天賦與興趣的儀式。如今多為娛樂與紀念性質，不必認真。",
    traditional: [
      "在大盤或地墊上擺放 12 種以上象徵物品。",
      "由長輩在旁念吉祥話，讓寶寶自由爬向喜歡的物品。",
      "通常記錄前 3 樣抓取的物品，作為未來方向參考。",
    ],
    modern: [
      "物品可自選，融入現代職業（聽診器、麥克風、滑鼠等）。",
      "拍攝過程錄影，是長大後的珍貴回憶。",
      "可邀請家族長輩共同見證，氣氛溫馨。",
    ],
    checklist: [
      "決定抓週日期與場地（家中或餐廳）",
      "準備抓週物品（建議 10-15 樣，見下方建議）",
      "佈置場地（地墊、背景布、紅色裝飾）",
      "準備寶寶當天穿的衣服（傳統會穿紅色）",
      "安排攝影 / 錄影紀錄",
      "準備記錄表格：紀錄寶寶抓取順序",
    ],
    notes: "下方為常見抓週物品與象徵意義，可作為佈置參考。",
  },
];

/** 抓週常見物品與象徵意義。可作為事前列印給長輩看的參考。 */
export interface ZhuaZhouItemPreset {
  name: string;
  symbolism: string;
  emoji?: string;
  /** modern = 現代版本 */
  modern?: boolean;
}

export const ZHUA_ZHOU_PRESETS: ZhuaZhouItemPreset[] = [
  // 傳統項目
  { name: "書本", symbolism: "學者、教師、研究人員", emoji: "📚" },
  { name: "筆", symbolism: "作家、文書、記者", emoji: "🖊️" },
  { name: "印章", symbolism: "公職、律師、官員", emoji: "🔖" },
  { name: "算盤", symbolism: "商人、會計師、金融", emoji: "🧮" },
  { name: "錢幣", symbolism: "富貴、財運亨通", emoji: "🪙" },
  { name: "尺", symbolism: "設計師、建築師、工程師", emoji: "📏" },
  { name: "雞腿", symbolism: "不愁吃穿、生活富足", emoji: "🍗" },
  { name: "蔥", symbolism: "聰明（蔥/聰諧音）", emoji: "🧅" },
  { name: "芹菜", symbolism: "勤勞（芹/勤諧音）", emoji: "🌿" },
  { name: "蒜", symbolism: "會精打細算（蒜/算諧音）", emoji: "🧄" },
  { name: "聽診器", symbolism: "醫生、護理師、健康相關", emoji: "🩺" },
  // 現代項目
  { name: "麥克風", symbolism: "主持人、歌手、表演者", emoji: "🎤", modern: true },
  { name: "滑鼠 / 鍵盤", symbolism: "工程師、設計師、科技業", emoji: "🖱️", modern: true },
  { name: "畫筆", symbolism: "藝術家、插畫家、設計師", emoji: "🖌️", modern: true },
  { name: "球", symbolism: "運動員、教練、運動相關", emoji: "⚽", modern: true },
  { name: "樂器", symbolism: "音樂家、演奏者", emoji: "🎹", modern: true },
  { name: "聽筒（電話）", symbolism: "業務、客服、溝通工作", emoji: "📱", modern: true },
  { name: "刀（玩具）", symbolism: "廚師、料理工作", emoji: "🔪", modern: true },
  { name: "口紅 / 化妝品", symbolism: "美妝、時尚、藝人", emoji: "💄", modern: true },
];

/** 預設里程碑 — 第一次的特別時刻 */
export interface MilestonePreset {
  kind: string;
  title: string;
  emoji: string;
  /** 建議出現年齡（月） — 純參考，UI 可隱藏 */
  typicalMonth?: number;
}

export const MILESTONE_PRESETS: MilestonePreset[] = [
  { kind: "first_smile",   title: "第一次微笑",     emoji: "😊", typicalMonth: 2 },
  { kind: "first_laugh",   title: "第一次大笑",     emoji: "😄", typicalMonth: 3 },
  { kind: "first_roll",    title: "第一次翻身",     emoji: "🔄", typicalMonth: 4 },
  { kind: "first_sit",     title: "第一次坐起",     emoji: "🪑", typicalMonth: 6 },
  { kind: "first_tooth",   title: "長第一顆牙",     emoji: "🦷", typicalMonth: 7 },
  { kind: "first_food",    title: "第一次吃副食品", emoji: "🥄", typicalMonth: 6 },
  { kind: "first_crawl",   title: "第一次爬行",     emoji: "🚼", typicalMonth: 9 },
  { kind: "first_stand",   title: "第一次站立",     emoji: "🧍", typicalMonth: 10 },
  { kind: "first_word",    title: "第一次說話",     emoji: "💬", typicalMonth: 12 },
  { kind: "first_walk",    title: "第一次走路",     emoji: "🦶", typicalMonth: 13 },
  { kind: "first_haircut", title: "第一次剪頭髮",   emoji: "✂️" },
  { kind: "first_travel",  title: "第一次出遠門",   emoji: "✈️" },
];

export function findCustom(slug: string): CustomEntry | undefined {
  return CUSTOMS_KB.find((c) => c.slug === slug);
}
