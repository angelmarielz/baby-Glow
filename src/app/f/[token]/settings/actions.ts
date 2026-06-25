"use server";

import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireFamily } from "@/lib/family";

const renameSchema = z.object({
  familyName: z.string().trim().min(1),
});

export async function renameFamily(token: string, formData: FormData) {
  const family = await requireFamily(token);
  const parsed = renameSchema.parse(Object.fromEntries(formData.entries()));
  await prisma.family.update({
    where: { id: family.id },
    data: { name: parsed.familyName },
  });
  revalidatePath(`/f/${token}`);
  revalidatePath(`/f/${token}/settings`);
}

const memberSchema = z.object({
  name: z.string().trim().min(1),
  relation: z.string().optional(),
  role: z.enum(["admin", "member", "viewer"]).default("member"),
});

export async function addMember(token: string, formData: FormData) {
  const family = await requireFamily(token);
  const parsed = memberSchema.parse(Object.fromEntries(formData.entries()));
  await prisma.member.create({
    data: {
      familyId: family.id,
      name: parsed.name,
      relation: parsed.relation?.trim() || null,
      role: parsed.role,
    },
  });
  revalidatePath(`/f/${token}/settings`);
}

export async function removeMember(token: string, memberId: string) {
  const family = await requireFamily(token);
  const member = await prisma.member.findFirst({
    where: { id: memberId, familyId: family.id },
    select: { id: true },
  });
  if (!member) notFound();
  await prisma.member.delete({ where: { id: memberId } });
  revalidatePath(`/f/${token}/settings`);
}
