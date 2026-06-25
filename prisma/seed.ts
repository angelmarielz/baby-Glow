/* Seed demo data for local development. */
import { PrismaClient } from "@prisma/client";
import { customAlphabet } from "nanoid";
import { addDays, subDays, subMonths, subYears } from "date-fns";

const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz";
const newToken = customAlphabet(alphabet, 22);

const prisma = new PrismaClient();

const DEMO_TOKEN = "demo000baby000grow000a"; // 22 chars, easy to remember
const TODAY = new Date();

async function main() {
  console.log("🌱 Seeding demo data…");

  // Remove existing demo family (re-runnable)
  const existing = await prisma.family.findUnique({
    where: { editToken: DEMO_TOKEN },
  });
  if (existing) {
    await prisma.family.delete({ where: { id: existing.id } });
    console.log("  removed previous demo family");
  }

  const family = await prisma.family.create({
    data: {
      name: "陳家小寶日誌",
      editToken: DEMO_TOKEN,
      members: {
        create: [
          { name: "怡君", relation: "媽媽", role: "admin" },
          { name: "建宏", relation: "爸爸", role: "admin" },
          { name: "玉蘭", relation: "阿嬤", role: "member" },
          { name: "美華", relation: "外婆", role: "member" },
        ],
      },
    },
  });

  // 大寶（接近一歲，下個月抓週）
  const senior = await prisma.baby.create({
    data: {
      familyId: family.id,
      name: "陳家樂",
      nickname: "小樂",
      gender: "male",
      birthDate: subDays(subYears(TODAY, 1), -30), // 約 11 個月大
      birthTime: "09:24",
      birthWeightG: 3200,
      birthHeightCm: 50.5,
    },
  });

  // 小寶（剛出生兩個月）
  const junior = await prisma.baby.create({
    data: {
      familyId: family.id,
      name: "陳家樂",
      nickname: "小寶",
      gender: "female",
      birthDate: subMonths(TODAY, 2),
      birthTime: "14:50",
      birthWeightG: 2950,
      birthHeightCm: 49.0,
    },
  });

  // 大寶的成長紀錄
  const seniorMetrics = [
    { months: -10, h: 56, w: 5200, head: 38.5 },
    { months: -8,  h: 62, w: 6800, head: 40.0 },
    { months: -6,  h: 66, w: 7500, head: 41.5 },
    { months: -4,  h: 70, w: 8200, head: 43.0 },
    { months: -2,  h: 73, w: 8800, head: 44.0 },
    { months: 0,   h: 75, w: 9100, head: 45.0 },
  ];
  for (const m of seniorMetrics) {
    await prisma.growthMetric.create({
      data: {
        babyId: senior.id,
        measuredAt: subMonths(TODAY, Math.abs(m.months)),
        heightCm: m.h,
        weightG: m.w,
        headCircCm: m.head,
        note: "兒童健康中心健檢",
      },
    });
  }

  // 小寶的成長紀錄
  await prisma.growthMetric.create({
    data: {
      babyId: junior.id,
      measuredAt: subDays(TODAY, 40),
      heightCm: 52,
      weightG: 4100,
      headCircCm: 37.5,
      note: "第一次回診",
    },
  });
  await prisma.growthMetric.create({
    data: {
      babyId: junior.id,
      measuredAt: subDays(TODAY, 10),
      heightCm: 55,
      weightG: 4900,
      headCircCm: 38.5,
    },
  });

  // 大寶的里程碑
  const milestones = [
    { kind: "first_smile",   title: "第一次微笑",     monthsAgo: 10, desc: "對著媽媽笑得超開心 ❤️" },
    { kind: "first_laugh",   title: "第一次大笑",     monthsAgo: 9 },
    { kind: "first_roll",    title: "第一次翻身",     monthsAgo: 7, desc: "凌晨兩點突然在嬰兒床上翻身被嚇醒" },
    { kind: "first_sit",     title: "第一次自己坐起", monthsAgo: 5 },
    { kind: "first_tooth",   title: "長第一顆牙",     monthsAgo: 4, desc: "下排門牙先冒出來" },
    { kind: "first_food",    title: "第一次吃副食品", monthsAgo: 4, desc: "南瓜泥，整碗吃光" },
    { kind: "first_crawl",   title: "第一次爬行",     monthsAgo: 2 },
    { kind: "first_stand",   title: "第一次扶站",     monthsAgo: 1, desc: "扶著沙發站起來，自己也嚇到 :)" },
  ];
  for (const m of milestones) {
    await prisma.milestone.create({
      data: {
        babyId: senior.id,
        kind: m.kind,
        title: m.title,
        occurredAt: subMonths(TODAY, m.monthsAgo),
        description: m.desc || null,
      },
    });
  }

  // 大寶的日記
  const diaries = [
    { daysAgo: 0, text: "今天小樂自己走了 3 步！從沙發走到爸爸懷裡。立刻拍片傳給阿嬤。", author: "媽媽" },
    { daysAgo: 2, text: "小樂第一次說『阿嬤』，雖然發音不太準，但全家都聽見了 :)\n阿嬤激動到眼淚都流出來。", author: "媽媽" },
    { daysAgo: 5, text: "公園盪鞦韆，笑到打嗝。回家還在咯咯笑。", author: "爸爸" },
    { daysAgo: 8, text: "今天嘗試了酪梨泥，剛開始皺眉頭但後來吃光光！副食品又解鎖一樣。", author: "媽媽" },
    { daysAgo: 12, text: "外婆來看小樂，帶了自己做的彌月油飯（雖然早就過滿月了，純粹想做給孫子吃）。", author: "媽媽" },
  ];
  for (const d of diaries) {
    await prisma.diaryEntry.create({
      data: {
        babyId: senior.id,
        entryDate: subDays(TODAY, d.daysAgo),
        text: d.text,
        author: d.author,
      },
    });
  }

  // 小寶的日記
  await prisma.diaryEntry.create({
    data: {
      babyId: junior.id,
      entryDate: subDays(TODAY, 0),
      text: "小寶今天第一次對著哥哥（小樂）笑了！哥哥開心到一直想抱妹妹。",
      author: "媽媽",
    },
  });

  // 大寶 — 抓週活動（下個月）
  const zhuaZhouDate = addDays(subDays(subYears(TODAY, 1), -30), 365);
  const zhuaZhouEvent = await prisma.event.create({
    data: {
      babyId: senior.id,
      name: "小樂的抓週與周歲生日派對",
      customSlug: "zhua_zhou",
      eventDate: zhuaZhouDate,
      location: "家中客廳 + 大園日式料理",
      notes: "上午抓週、中午家庭聚餐。阿嬤想看小樂抓筆，希望未來當作家 :)",
      tasks: {
        create: [
          { content: "決定抓週日期與場地", position: 0, done: true, dueDate: subDays(TODAY, 14) },
          { content: "準備抓週物品（10-15 樣）", position: 1, done: true, dueDate: subDays(TODAY, 7) },
          { content: "佈置場地（地墊、紅色裝飾）", position: 2, dueDate: subDays(TODAY, -7) },
          { content: "預訂小樂當天穿的紅色衣服", position: 3, dueDate: subDays(TODAY, -3) },
          { content: "預約攝影師（外婆推薦的工作室）", position: 4, dueDate: subDays(TODAY, -10) },
          { content: "預訂周歲蛋糕（巧克力口味）", position: 5, dueDate: subDays(TODAY, -14) },
          { content: "預訂餐廳", position: 6, dueDate: subDays(TODAY, -20) },
        ],
      },
      guests: {
        create: [
          { name: "陳爺爺", relation: "爺爺",     notified: true,  attending: "yes" },
          { name: "陳奶奶", relation: "奶奶",     notified: true,  attending: "yes" },
          { name: "黃外公", relation: "外公",     notified: true,  attending: "yes" },
          { name: "黃外婆", relation: "外婆",     notified: true,  attending: "yes" },
          { name: "玉蘭姑姑", relation: "姑姑",   notified: true,  attending: "yes" },
          { name: "建興叔叔", relation: "叔叔",   notified: false, attending: "pending" },
          { name: "美華阿姨", relation: "阿姨",   notified: true,  attending: "maybe" },
        ],
      },
      expenses: {
        create: [
          { item: "餐廳訂金",       plannedCents: 500000,  actualCents: 500000 },
          { item: "餐廳尾款",       plannedCents: 1500000, actualCents: 0 },
          { item: "周歲蛋糕",       plannedCents: 180000,  actualCents: 0 },
          { item: "抓週物品採購",   plannedCents: 60000,   actualCents: 52000 },
          { item: "紅色衣服",       plannedCents: 80000,   actualCents: 68000 },
          { item: "攝影師",         plannedCents: 600000,  actualCents: 200000, note: "已付訂金 2000，尾款 4000" },
        ],
      },
      zhuaZhouItems: {
        create: [
          { name: "書本",     symbolism: "學者、教師", position: 0 },
          { name: "筆",       symbolism: "作家、文書", position: 1 },
          { name: "印章",     symbolism: "公職、律師", position: 2 },
          { name: "算盤",     symbolism: "商人、會計", position: 3 },
          { name: "錢幣",     symbolism: "富貴、財運", position: 4 },
          { name: "聽診器",   symbolism: "醫生、護理", position: 5 },
          { name: "雞腿",     symbolism: "不愁吃穿", position: 6 },
          { name: "蔥",       symbolism: "聰明", position: 7 },
          { name: "麥克風",   symbolism: "主持人、歌手", position: 8 },
          { name: "滑鼠",     symbolism: "工程師、科技業", position: 9 },
          { name: "畫筆",     symbolism: "藝術家、設計師", position: 10 },
          { name: "足球",     symbolism: "運動員", position: 11 },
        ],
      },
    },
  });

  console.log(`  created zhua zhou event: ${zhuaZhouEvent.id}`);

  // 小寶 — 已過的滿月活動
  await prisma.event.create({
    data: {
      babyId: junior.id,
      name: "小寶的滿月禮盒分送",
      customSlug: "man_yue",
      eventDate: addDays(subMonths(TODAY, 2), 30),
      location: "宅配寄送",
      status: "done",
      notes: "彌月蛋糕 + 收涎餅組合，共寄了 35 份。",
      tasks: {
        create: [
          { content: "預訂彌月禮盒（提早 2 週訂）", position: 0, done: true },
          { content: "整理收禮名單", position: 1, done: true },
          { content: "撰寫滿月感謝訊息", position: 2, done: true },
          { content: "宅配寄送（35 份）", position: 3, done: true },
        ],
      },
      expenses: {
        create: [
          { item: "彌月禮盒 x 35", plannedCents: 1750000, actualCents: 1820000 },
          { item: "宅配費用",       plannedCents: 350000,  actualCents: 380000 },
        ],
      },
    },
  });

  // 小寶 — 收涎活動（下個月）
  const shouXianDate = addDays(subMonths(TODAY, 2), 30 * 4);
  await prisma.event.create({
    data: {
      babyId: junior.id,
      name: "小寶的收涎",
      customSlug: "shou_xian",
      eventDate: shouXianDate,
      location: "家中",
      notes: "請阿嬤、外婆、姑姑、阿姨輪流收涎，留下祝福。",
      tasks: {
        create: [
          { content: "預訂收涎餅（提早 2-3 週）", position: 0 },
          { content: "準備紅線 / 緞帶", position: 1 },
          { content: "邀請親友 — 確認到場名單", position: 2 },
          { content: "準備吉祥話卡片給長輩", position: 3 },
          { content: "安排攝影紀錄", position: 4 },
        ],
      },
    },
  });

  console.log(`\n✨ Done!`);
  console.log(`\n   Open: http://localhost:3000/f/${DEMO_TOKEN}\n`);
  console.log(`   Tokens used:`);
  console.log(`     · demo family editToken: ${DEMO_TOKEN}`);
  console.log(`     · or create a fresh one: ${newToken()}\n`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
