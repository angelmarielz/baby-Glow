import { prisma } from "./db";
import { newFamilyToken } from "./tokens";
import { notFound } from "next/navigation";

export async function findFamilyByToken(token: string) {
  if (!token || token.length < 8) return null;
  return prisma.family.findUnique({
    where: { editToken: token },
    include: {
      babies: {
        where: { isArchived: false },
        orderBy: { birthDate: "desc" },
      },
      members: { orderBy: { createdAt: "asc" } },
    },
  });
}

export async function requireFamily(token: string) {
  const family = await findFamilyByToken(token);
  if (!family) notFound();
  return family;
}

export async function createFamilyWithBaby(input: {
  familyName: string;
  babyName: string;
  babyNickname?: string;
  gender: string;
  birthDate: Date;
  birthTime?: string;
  birthWeightG?: number;
  birthHeightCm?: number;
  creatorName?: string;
  creatorRelation?: string;
}) {
  const token = newFamilyToken();
  const family = await prisma.family.create({
    data: {
      name: input.familyName,
      editToken: token,
      babies: {
        create: [
          {
            name: input.babyName,
            nickname: input.babyNickname || null,
            gender: input.gender,
            birthDate: input.birthDate,
            birthTime: input.birthTime || null,
            birthWeightG: input.birthWeightG || null,
            birthHeightCm: input.birthHeightCm || null,
          },
        ],
      },
      members: input.creatorName
        ? {
            create: [
              {
                name: input.creatorName,
                role: "admin",
                relation: input.creatorRelation || null,
              },
            ],
          }
        : undefined,
    },
    include: { babies: true },
  });
  return family;
}
