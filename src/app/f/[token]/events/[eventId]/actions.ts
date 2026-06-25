"use server";

import { revalidatePath } from "next/cache";
import { redirect, notFound } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireFamily } from "@/lib/family";

async function requireEvent(token: string, eventId: string) {
  const family = await requireFamily(token);
  const event = await prisma.event.findFirst({
    where: { id: eventId, baby: { familyId: family.id } },
    select: { id: true, babyId: true },
  });
  if (!event) notFound();
  return { family, event };
}

function revalidateAll(token: string, eventId: string) {
  revalidatePath(`/f/${token}/events/${eventId}`);
  revalidatePath(`/f/${token}/events`);
  revalidatePath(`/f/${token}`);
}

// =====================================================
// Event meta
// =====================================================

const updateEventSchema = z.object({
  name: z.string().trim().min(1),
  eventDate: z.string().min(1),
  location: z.string().optional(),
  notes: z.string().optional(),
  status: z.enum(["planning", "done", "cancelled"]).default("planning"),
});

export async function updateEvent(
  token: string,
  eventId: string,
  formData: FormData,
) {
  await requireEvent(token, eventId);
  const parsed = updateEventSchema.parse(Object.fromEntries(formData.entries()));
  await prisma.event.update({
    where: { id: eventId },
    data: {
      name: parsed.name,
      eventDate: new Date(parsed.eventDate),
      location: parsed.location?.trim() || null,
      notes: parsed.notes?.trim() || null,
      status: parsed.status,
    },
  });
  revalidateAll(token, eventId);
}

export async function deleteEvent(token: string, eventId: string) {
  await requireEvent(token, eventId);
  await prisma.event.delete({ where: { id: eventId } });
  revalidatePath(`/f/${token}/events`);
  revalidatePath(`/f/${token}`);
  redirect(`/f/${token}/events`);
}

// =====================================================
// Tasks
// =====================================================

const addTaskSchema = z.object({
  content: z.string().trim().min(1, "請填寫待辦內容"),
  assigneeId: z.string().optional(),
  dueDate: z.string().optional(),
});

export async function addTask(
  token: string,
  eventId: string,
  formData: FormData,
) {
  await requireEvent(token, eventId);
  const parsed = addTaskSchema.parse(Object.fromEntries(formData.entries()));
  const lastPos = await prisma.task.aggregate({
    where: { eventId },
    _max: { position: true },
  });
  await prisma.task.create({
    data: {
      eventId,
      content: parsed.content,
      assigneeId: parsed.assigneeId || null,
      dueDate: parsed.dueDate ? new Date(parsed.dueDate) : null,
      position: (lastPos._max.position ?? -1) + 1,
    },
  });
  revalidateAll(token, eventId);
}

export async function toggleTask(
  token: string,
  eventId: string,
  taskId: string,
) {
  const { event } = await requireEvent(token, eventId);
  const task = await prisma.task.findFirst({
    where: { id: taskId, eventId: event.id },
    select: { done: true },
  });
  if (!task) notFound();
  await prisma.task.update({
    where: { id: taskId },
    data: { done: !task.done },
  });
  revalidateAll(token, eventId);
}

export async function updateTask(
  token: string,
  eventId: string,
  taskId: string,
  formData: FormData,
) {
  await requireEvent(token, eventId);
  const content = (formData.get("content") || "").toString().trim();
  const assigneeId = formData.get("assigneeId");
  const dueDate = formData.get("dueDate");
  if (!content) throw new Error("待辦內容不能空白");
  await prisma.task.update({
    where: { id: taskId },
    data: {
      content,
      assigneeId: typeof assigneeId === "string" && assigneeId ? assigneeId : null,
      dueDate: typeof dueDate === "string" && dueDate ? new Date(dueDate) : null,
    },
  });
  revalidateAll(token, eventId);
}

export async function deleteTask(
  token: string,
  eventId: string,
  taskId: string,
) {
  await requireEvent(token, eventId);
  await prisma.task.delete({ where: { id: taskId } });
  revalidateAll(token, eventId);
}

// =====================================================
// Guests
// =====================================================

const addGuestSchema = z.object({
  name: z.string().trim().min(1, "請填入賓客姓名"),
  relation: z.string().optional(),
  note: z.string().optional(),
});

export async function addGuest(
  token: string,
  eventId: string,
  formData: FormData,
) {
  await requireEvent(token, eventId);
  const parsed = addGuestSchema.parse(Object.fromEntries(formData.entries()));
  await prisma.guest.create({
    data: {
      eventId,
      name: parsed.name,
      relation: parsed.relation?.trim() || null,
      note: parsed.note?.trim() || null,
    },
  });
  revalidateAll(token, eventId);
}

export async function toggleGuestNotified(
  token: string,
  eventId: string,
  guestId: string,
) {
  const { event } = await requireEvent(token, eventId);
  const guest = await prisma.guest.findFirst({
    where: { id: guestId, eventId: event.id },
    select: { notified: true },
  });
  if (!guest) notFound();
  await prisma.guest.update({
    where: { id: guestId },
    data: { notified: !guest.notified },
  });
  revalidateAll(token, eventId);
}

export async function setGuestAttending(
  token: string,
  eventId: string,
  guestId: string,
  attending: string,
) {
  await requireEvent(token, eventId);
  await prisma.guest.update({
    where: { id: guestId },
    data: { attending },
  });
  revalidateAll(token, eventId);
}

export async function deleteGuest(
  token: string,
  eventId: string,
  guestId: string,
) {
  await requireEvent(token, eventId);
  await prisma.guest.delete({ where: { id: guestId } });
  revalidateAll(token, eventId);
}

// =====================================================
// Expenses
// =====================================================

const addExpenseSchema = z.object({
  item: z.string().trim().min(1, "請填入花費項目"),
  plannedTwd: z.string().optional(),
  actualTwd: z.string().optional(),
  note: z.string().optional(),
});

export async function addExpense(
  token: string,
  eventId: string,
  formData: FormData,
) {
  await requireEvent(token, eventId);
  const parsed = addExpenseSchema.parse(Object.fromEntries(formData.entries()));
  const planned = parsed.plannedTwd ? Math.round(parseFloat(parsed.plannedTwd) * 100) : 0;
  const actual = parsed.actualTwd ? Math.round(parseFloat(parsed.actualTwd) * 100) : 0;
  await prisma.expense.create({
    data: {
      eventId,
      item: parsed.item,
      plannedCents: Number.isFinite(planned) ? planned : 0,
      actualCents: Number.isFinite(actual) ? actual : 0,
      note: parsed.note?.trim() || null,
    },
  });
  revalidateAll(token, eventId);
}

export async function updateExpenseActual(
  token: string,
  eventId: string,
  expenseId: string,
  actualTwd: string,
) {
  await requireEvent(token, eventId);
  const actual = Math.round(parseFloat(actualTwd) * 100);
  await prisma.expense.update({
    where: { id: expenseId },
    data: { actualCents: Number.isFinite(actual) ? actual : 0 },
  });
  revalidateAll(token, eventId);
}

export async function deleteExpense(
  token: string,
  eventId: string,
  expenseId: string,
) {
  await requireEvent(token, eventId);
  await prisma.expense.delete({ where: { id: expenseId } });
  revalidateAll(token, eventId);
}

// =====================================================
// Zhua Zhou items
// =====================================================

const addZhuaZhouSchema = z.object({
  name: z.string().trim().min(1),
  symbolism: z.string().optional(),
});

export async function addZhuaZhouItem(
  token: string,
  eventId: string,
  formData: FormData,
) {
  await requireEvent(token, eventId);
  const parsed = addZhuaZhouSchema.parse(
    Object.fromEntries(formData.entries()),
  );
  const lastPos = await prisma.zhuaZhouItem.aggregate({
    where: { eventId },
    _max: { position: true },
  });
  await prisma.zhuaZhouItem.create({
    data: {
      eventId,
      name: parsed.name,
      symbolism: parsed.symbolism?.trim() || null,
      position: (lastPos._max.position ?? -1) + 1,
    },
  });
  revalidateAll(token, eventId);
}

export async function recordPick(
  token: string,
  eventId: string,
  itemId: string,
) {
  await requireEvent(token, eventId);
  const item = await prisma.zhuaZhouItem.findFirst({
    where: { id: itemId, eventId },
    select: { picked: true },
  });
  if (!item) notFound();
  if (item.picked) {
    await prisma.zhuaZhouItem.update({
      where: { id: itemId },
      data: { picked: false, pickOrder: null },
    });
  } else {
    const next = await prisma.zhuaZhouItem.aggregate({
      where: { eventId, picked: true },
      _max: { pickOrder: true },
    });
    await prisma.zhuaZhouItem.update({
      where: { id: itemId },
      data: { picked: true, pickOrder: (next._max.pickOrder ?? 0) + 1 },
    });
  }
  revalidateAll(token, eventId);
}

export async function deleteZhuaZhouItem(
  token: string,
  eventId: string,
  itemId: string,
) {
  await requireEvent(token, eventId);
  await prisma.zhuaZhouItem.delete({ where: { id: itemId } });
  revalidateAll(token, eventId);
}
