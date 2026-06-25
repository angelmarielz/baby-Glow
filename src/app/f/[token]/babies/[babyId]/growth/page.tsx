import { notFound } from "next/navigation";
import { requireFamily } from "@/lib/family";
import { prisma } from "@/lib/db";
import { FamilyShell } from "@/components/family/shell";
import { BabyHeader } from "@/components/baby/baby-header";
import { Card } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { BackLink } from "@/components/ui/back-link";
import { formatDateZh, ageDisplay } from "@/lib/date-utils";
import { addGrowthMetric, deleteGrowthMetric } from "./actions";

interface PageProps {
  params: Promise<{ token: string; babyId: string }>;
}

export const metadata = { title: "成長數據" };

export default async function GrowthPage({ params }: PageProps) {
  const { token, babyId } = await params;
  const family = await requireFamily(token);
  const baby = await prisma.baby.findFirst({
    where: { id: babyId, familyId: family.id },
    include: {
      growthMetrics: { orderBy: { measuredAt: "asc" } },
    },
  });
  if (!baby) notFound();

  const today = new Date().toISOString().slice(0, 10);

  const addAction = async (formData: FormData) => {
    "use server";
    await addGrowthMetric(token, babyId, formData);
  };
  const removeAction = async (formData: FormData) => {
    "use server";
    const id = formData.get("id");
    if (typeof id === "string") {
      await deleteGrowthMetric(token, babyId, id);
    }
  };

  const heightSeries = baby.growthMetrics
    .filter((m) => m.heightCm !== null)
    .map((m) => ({ date: m.measuredAt, value: m.heightCm! }));
  const weightSeries = baby.growthMetrics
    .filter((m) => m.weightG !== null)
    .map((m) => ({ date: m.measuredAt, value: m.weightG! / 1000 }));

  // 「最新一筆」做為大數字呈現
  const latest = baby.growthMetrics[baby.growthMetrics.length - 1];

  return (
    <FamilyShell familyName={family.name} token={token} current="dashboard">
      <BackLink href={`/f/${token}/babies/${babyId}`}>
        返回 {baby.nickname || baby.name} 的檔案
      </BackLink>
      <div className="mt-2" />
      <BabyHeader token={token} baby={baby} current="growth" />

      {/* Latest big-number stats */}
      <div className="grid sm:grid-cols-3 gap-3 mb-8">
        <BigStat
          label="目前身高"
          value={latest?.heightCm ? `${latest.heightCm} cm` : "—"}
          measuredAt={latest?.measuredAt}
        />
        <BigStat
          label="目前體重"
          value={latest?.weightG ? `${(latest.weightG / 1000).toFixed(2)} kg` : "—"}
          measuredAt={latest?.measuredAt}
        />
        <BigStat
          label="頭圍"
          value={latest?.headCircCm ? `${latest.headCircCm} cm` : "—"}
          measuredAt={latest?.measuredAt}
        />
      </div>

      {/* Charts */}
      <section className="grid lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <div className="flex items-baseline justify-between mb-3">
            <h3 className="font-serif text-lg">身高趨勢</h3>
            <span className="text-xs text-ink-mute">cm</span>
          </div>
          {heightSeries.length === 0 ? (
            <p className="text-sm text-ink-soft text-center py-10">尚未紀錄</p>
          ) : (
            <LineChart
              data={heightSeries}
              color="var(--color-terracotta)"
              unit="cm"
            />
          )}
        </Card>

        <Card>
          <div className="flex items-baseline justify-between mb-3">
            <h3 className="font-serif text-lg">體重趨勢</h3>
            <span className="text-xs text-ink-mute">kg</span>
          </div>
          {weightSeries.length === 0 ? (
            <p className="text-sm text-ink-soft text-center py-10">尚未紀錄</p>
          ) : (
            <LineChart
              data={weightSeries}
              color="var(--color-sage)"
              unit="kg"
              decimals={2}
            />
          )}
        </Card>
      </section>

      <section className="grid lg:grid-cols-3 gap-6">
        {/* Add form */}
        <Card className="lg:col-span-1">
          <p className="eyebrow text-[10px]">ADD · 新增量測</p>
          <h3 className="font-serif text-lg mt-1 mb-4">紀錄一筆新數據</h3>
          <form action={addAction} className="space-y-4">
            <Field label="量測日期">
              <Input
                type="date"
                name="measuredAt"
                required
                defaultValue={today}
                max={today}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="身高 (cm)">
                <Input
                  type="number"
                  inputMode="decimal"
                  name="heightCm"
                  step="0.1"
                  min="0"
                  max="200"
                  placeholder="例：62.5"
                />
              </Field>
              <Field label="體重 (kg)">
                <Input
                  type="number"
                  inputMode="decimal"
                  name="weightKg"
                  step="0.01"
                  min="0"
                  max="50"
                  placeholder="例：6.8"
                />
              </Field>
            </div>
            <Field label="頭圍 (cm)" hint="不一定要量">
              <Input
                type="number"
                inputMode="decimal"
                name="headCircCm"
                step="0.1"
                min="0"
                max="100"
                placeholder="例：41"
              />
            </Field>
            <Field label="備註" hint="如：兒童健康中心、第幾次健檢">
              <Textarea name="note" rows={2} placeholder="（選填）" />
            </Field>
            <Button type="submit" className="w-full">
              新增紀錄
            </Button>
          </form>
        </Card>

        {/* History */}
        <Card className="lg:col-span-2">
          <p className="eyebrow text-[10px]">HISTORY · 歷次紀錄</p>
          <h3 className="font-serif text-lg mt-1 mb-3">完整紀錄</h3>
          {baby.growthMetrics.length === 0 ? (
            <EmptyState
              icon="📈"
              title="尚未紀錄成長數據"
              description="第一次健兒門診回來就可以馬上紀錄一筆。"
            />
          ) : (
            <div className="overflow-x-auto thin-scroll -mx-2">
              <table className="w-full text-sm min-w-[440px]">
                <thead>
                  <tr className="text-left text-xs text-ink-mute">
                    <th className="px-2 py-2 font-medium">日期</th>
                    <th className="px-2 py-2 font-medium text-right">身高</th>
                    <th className="px-2 py-2 font-medium text-right">體重</th>
                    <th className="px-2 py-2 font-medium text-right">頭圍</th>
                    <th className="px-2 py-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {[...baby.growthMetrics].reverse().map((m) => (
                    <tr key={m.id} className="border-t border-line-soft">
                      <td className="px-2 py-2.5 align-top">
                        <p className="text-ink">{formatDateZh(m.measuredAt)}</p>
                        <p className="text-[11px] text-ink-mute">
                          {ageDisplay(baby.birthDate, m.measuredAt)}
                        </p>
                        {m.note && (
                          <p className="text-[11px] text-ink-soft mt-0.5 italic">
                            {m.note}
                          </p>
                        )}
                      </td>
                      <td className="px-2 py-2.5 text-right text-ink">
                        {m.heightCm ? `${m.heightCm} cm` : "—"}
                      </td>
                      <td className="px-2 py-2.5 text-right text-ink">
                        {m.weightG
                          ? `${(m.weightG / 1000).toFixed(2)} kg`
                          : "—"}
                      </td>
                      <td className="px-2 py-2.5 text-right text-ink">
                        {m.headCircCm ? `${m.headCircCm} cm` : "—"}
                      </td>
                      <td className="px-2 py-2.5 text-right">
                        <form action={removeAction} className="inline">
                          <input type="hidden" name="id" value={m.id} />
                          <button
                            type="submit"
                            className="text-[11px] text-ink-mute hover:text-red-600 transition"
                            aria-label="刪除這筆紀錄"
                          >
                            刪除
                          </button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </section>
    </FamilyShell>
  );
}

function BigStat({
  label,
  value,
  measuredAt,
}: {
  label: string;
  value: string;
  measuredAt?: Date | null;
}) {
  return (
    <div className="card-soft p-5">
      <p className="text-xs text-ink-soft">{label}</p>
      <p className="font-serif text-3xl mt-1 text-ink">{value}</p>
      <p className="text-[11px] text-ink-mute mt-1">
        {measuredAt ? `量測於 ${formatDateZh(measuredAt)}` : "尚未紀錄"}
      </p>
    </div>
  );
}

// Minimal SVG line chart — no external library needed.
function LineChart({
  data,
  color,
  unit,
  decimals = 1,
}: {
  data: Array<{ date: Date; value: number }>;
  color: string;
  unit: string;
  decimals?: number;
}) {
  const W = 320;
  const H = 160;
  const PAD = 28;

  if (data.length === 0) return null;

  const xs = data.map((d) => d.date.getTime());
  const ys = data.map((d) => d.value);
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const xRange = Math.max(1, xMax - xMin);
  const yMin = Math.min(...ys);
  const yMax = Math.max(...ys);
  const yRange = Math.max(0.1, yMax - yMin);

  // Pad y range a little so the line isn't flush against the edges
  const yLo = yMin - yRange * 0.1;
  const yHi = yMax + yRange * 0.1;
  const yDisplay = Math.max(0.1, yHi - yLo);

  const points = data.map((d) => {
    const x =
      data.length === 1
        ? W / 2
        : PAD + ((d.date.getTime() - xMin) / xRange) * (W - PAD * 2);
    const y = H - PAD - ((d.value - yLo) / yDisplay) * (H - PAD * 2);
    return { x, y, value: d.value, date: d.date };
  });

  const path = points
    .map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`))
    .join(" ");

  // 3 horizontal grid lines + labels
  const gridLines = [0, 0.5, 1].map((t) => {
    const value = yLo + yDisplay * (1 - t);
    return { y: PAD + (H - PAD * 2) * t, value };
  });

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-auto"
      role="img"
      aria-label={`${data.length} 筆${unit}紀錄圖表`}
    >
      {gridLines.map((g, i) => (
        <g key={i}>
          <line
            x1={PAD}
            x2={W - PAD}
            y1={g.y}
            y2={g.y}
            stroke="var(--color-line)"
            strokeDasharray="2 4"
          />
          <text
            x={PAD - 4}
            y={g.y + 3}
            textAnchor="end"
            fontSize="9"
            fill="var(--color-ink-mute)"
          >
            {g.value.toFixed(decimals)}
          </text>
        </g>
      ))}
      <path d={path} fill="none" stroke={color} strokeWidth="1.6" />
      {points.map((p, i) => (
        <g key={i}>
          <circle
            cx={p.x}
            cy={p.y}
            r={3}
            fill="var(--color-surface)"
            stroke={color}
            strokeWidth="1.5"
          />
          <title>{`${p.date.toLocaleDateString("zh-TW")} · ${p.value.toFixed(decimals)} ${unit}`}</title>
        </g>
      ))}
    </svg>
  );
}
