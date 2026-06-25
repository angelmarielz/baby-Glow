"use server";

import { revalidatePath } from "next/cache";
import { redirect, notFound } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireFamily } from "@/lib/family";
import { findCustom, ZHUA_ZHOU_PRESETS } from "@/lib/customs-kb";

const schema = z.object({
  babyId: z.string().min(1, "請選擇寶寶"),
  name: z.string().trim().min(1, "請填入活動名稱"),
  customSlug: z.string().optional(),
  eventDate: z.string().min(1, "請選擇日期"),
  location: z.string().optional(),
  notes: z.string().optional(),
  importChecklist: z.string().optional(),
  importZhuaZhou: z.string().optional(),
});

export async function createEventAction(token: string, formData: FormData) {
  const family = await requireFamily(token);
  const parsed = schema.parse(Object.fromEntries(formData.entries()));

  const baby = await prisma.baby.findFirst({
    where: { id: parsed.babyId, familyId: family.id },
    select: { id: true },
  });
  if (!baby) notFound();

  const custom = parsed.customSlug ? findCustom(parsed.customSlug) : undefined;
  const importChecklist = parsed.importChecklist === "on" && custom;
  const importZhuaZhou =
    parsed.importZhuaZhou === "on" && custom?.slug === "zhua_zhou";

  const event = await prisma.event.create({
    data: {
      babyId: parsed.babyId,
      name: parsed.name,
      customSlug: custom?.slug || null,
      eventDate: new Date(parsed.eventDate),
      location: parsed.location?.trim() || null,
      notes: parsed.notes?.trim() || null,
      tasks: importChecklist
        ? {
            create: custom.checklist.map((content, i) => ({
              content,
              position: i,
            })),
          }
        : undefined,
      zhuaZhouItems: importZhuaZhou
        ? {
            create: ZHUA_ZHOU_PRESETS.filter((p) => !p.modern).map(
              (p, i) => ({
                name: p.name,
                symbolism: p.symbolism || null,
                position: i,
              }),
            ),
          }
        : undefined,
    },
  });

  revalidatePath(`/f/${token}/events`);
  revalidatePath(`/f/${token}`);
  redirect(`/f/${token}/events/${event.id}`);
}
