import {
  addDays,
  addMonths,
  addYears,
  differenceInCalendarDays,
  differenceInDays,
  differenceInMonths,
  differenceInYears,
  format,
  isBefore,
  startOfDay,
} from "date-fns";

export type CustomSlug =
  | "san_chao"
  | "man_yue"
  | "bai_ri"
  | "shou_xian"
  | "zhua_zhou"
  | "zhou_sui";

/**
 * 各個習俗的標準推算規則。
 * 注意：實際家庭可能用「足歲」或「虛歲」、國曆或農曆；MVP 統一用國曆 + 足歲。
 */
export const CUSTOM_OFFSETS: Record<CustomSlug, (birth: Date) => Date> = {
  san_chao: (b) => addDays(b, 3),
  man_yue: (b) => addDays(b, 30),
  bai_ri: (b) => addDays(b, 100),
  shou_xian: (b) => addMonths(b, 4),
  zhua_zhou: (b) => addYears(b, 1),
  zhou_sui: (b) => addYears(b, 1),
};

/** 計算單一習俗日期。 */
export function customDate(slug: CustomSlug, birthDate: Date): Date {
  return CUSTOM_OFFSETS[slug](birthDate);
}

/** 一次回傳全部關鍵習俗日期，方便首頁時間軸顯示。 */
export function allCustomDates(birthDate: Date): Array<{
  slug: CustomSlug;
  date: Date;
}> {
  return (Object.keys(CUSTOM_OFFSETS) as CustomSlug[]).map((slug) => ({
    slug,
    date: CUSTOM_OFFSETS[slug](birthDate),
  }));
}

/** 距離某個日期還剩 N 天（負數代表已過）。 */
export function daysUntil(target: Date, now: Date = new Date()): number {
  return differenceInCalendarDays(startOfDay(target), startOfDay(now));
}

/** 寶寶年齡：天、月、年顯示。例：「5 個月 12 天」、「1 歲 3 個月」。 */
export function ageDisplay(birth: Date, now: Date = new Date()): string {
  if (isBefore(now, birth)) {
    const days = differenceInDays(birth, now);
    return `預產還有 ${days} 天`;
  }
  const years = differenceInYears(now, birth);
  const months = differenceInMonths(now, birth) - years * 12;
  const days = differenceInCalendarDays(
    now,
    addMonths(addYears(birth, years), months),
  );

  if (years >= 1) {
    return months > 0 ? `${years} 歲 ${months} 個月` : `${years} 歲`;
  }
  if (months >= 1) {
    return days > 0 ? `${months} 個月 ${days} 天` : `${months} 個月`;
  }
  return `出生第 ${days + 1} 天`;
}

/** 格式化日期為「2025年6月25日」。 */
export function formatDateZh(date: Date): string {
  return format(date, "yyyy年M月d日");
}

/** 格式化日期為「6/25」短版。 */
export function formatDateShort(date: Date): string {
  return format(date, "M/d");
}

/** 「明天 / 後天 / 5 天後 / 已過 3 天」這種人性化的倒數文字。 */
export function humanizeCountdown(daysAway: number): string {
  if (daysAway === 0) return "就在今天";
  if (daysAway === 1) return "明天";
  if (daysAway === 2) return "後天";
  if (daysAway > 0) return `還有 ${daysAway} 天`;
  if (daysAway === -1) return "昨天";
  return `已過 ${Math.abs(daysAway)} 天`;
}
