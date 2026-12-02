/*
path :           lib/memory/actions.ts
tag :            ["memory", "actions", "server", "crud"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         false

role:            Server actions CRUD pour Memory : create, update,
                 softDelete, restore, hardDelete, import, toggleItem.
                 Toutes les actions revalident /business/memory.
flow:            createMemory → updateMemory → softDeleteMemory →
                 restoreMemory → hardDeleteMemory → importMemories →
                 toggleMemoryItem
ecosystem:       Memory = ["title", "description", "saveMemory", "deletedAt"]
relatedFiles:    ["@/lib/db", "@/lib/validations/memory",
                  "@/components/memory/*"]
imports:         ["next/cache", "next/navigation", "@/lib/db",
                  "@/lib/validations/memory"]
exports:         ["createMemory", "updateMemory", "softDeleteMemory",
                  "restoreMemory", "hardDeleteMemory", "importMemories",
                  "toggleMemoryItem"]
useBy:           ["@/components/memory/MemoryForm",
                  "@/components/memory/DeleteMemoryButton",
                  "@/components/memory/RestoreMemoryButton",
                  "@/components/memory/HardDeleteMemoryButton",
                  "@/components/memory/MemoryImportExport"]

userStories:     ["*en tant que je veux créer/éditer/supprimer une liste"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import {
  createMemorySchema,
  updateMemorySchema,
  memoryContentSchema,
  type MemoryContentInput,
} from "@/lib/validations/memory";

const LIST_PATH = "/business/memory";

/* ---------- CREATE ---------- */
export async function createMemory(formData: FormData) {
  const raw = {
    title: formData.get("title"),
    description: formData.get("description") || null,
    content: JSON.parse((formData.get("content") as string) || '{"items":[]}'),
  };

  const parsed = createMemorySchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.flatten() };
  }

  const created = await prisma.memory.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      saveMemory: parsed.data.content,
    },
    select: { id: true },
  });

  revalidatePath(LIST_PATH);
  redirect(`${LIST_PATH}/${created.id}`);
}

/* ---------- UPDATE ---------- */
export async function updateMemory(formData: FormData) {
  const raw = {
    id: formData.get("id"),
    title: formData.get("title"),
    description: formData.get("description") || null,
    content: JSON.parse((formData.get("content") as string) || '{"items":[]}'),
  };

  const parsed = updateMemorySchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.flatten() };
  }

  await prisma.memory.update({
    where: { id: parsed.data.id },
    data: {
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      saveMemory: parsed.data.content,
    },
  });

  revalidatePath(LIST_PATH);
  revalidatePath(`${LIST_PATH}/${parsed.data.id}`);
  redirect(`${LIST_PATH}/${parsed.data.id}`);
}

/* ---------- SOFT DELETE ---------- */
export async function softDeleteMemory(id: string) {
  await prisma.memory.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
  revalidatePath(LIST_PATH);
}

/* ---------- RESTORE ---------- */
export async function restoreMemory(id: string) {
  await prisma.memory.update({
    where: { id },
    data: { deletedAt: null },
  });
  revalidatePath(LIST_PATH);
  revalidatePath(`${LIST_PATH}/trash`);
}

/* ---------- HARD DELETE ---------- */
export async function hardDeleteMemory(id: string) {
  await prisma.memory.delete({ where: { id } });
  revalidatePath(`${LIST_PATH}/trash`);
}

/* ---------- TOGGLE ITEM ---------- */
export async function toggleMemoryItem(memoryId: string, itemId: string) {
  const memory = await prisma.memory.findUnique({
    where: { id: memoryId },
    select: { saveMemory: true },
  });
  if (!memory) return;

  const content =
    memory.saveMemory && typeof memory.saveMemory === "object"
      ? (memory.saveMemory as MemoryContentInput)
      : { items: [] };

  const items = content.items.map((it) =>
    it.id === itemId ? { ...it, checked: !it.checked } : it,
  );

  await prisma.memory.update({
    where: { id: memoryId },
    data: { saveMemory: { items } },
  });
  revalidatePath(`${LIST_PATH}/${memoryId}`);
}

/* ---------- IMPORT ---------- */
type ImportPayload = {
  version: 1;
  items: Array<{
    title: string;
    description: string | null;
    content: unknown;
  }>;
};

export async function importMemories(json: ImportPayload) {
  if (json?.version !== 1 || !Array.isArray(json.items)) {
    return { ok: false as const, error: "Format d'import invalide." };
  }

  let imported = 0;
  for (const entry of json.items) {
    const parsed = createMemorySchema.safeParse({
      title: entry.title,
      description: entry.description,
      content: entry.content,
    });
    if (!parsed.success) continue;

    await prisma.memory.create({
      data: {
        title: parsed.data.title,
        description: parsed.data.description ?? null,
        saveMemory: parsed.data.content,
      },
    });
    imported++;
  }

  revalidatePath(LIST_PATH);
  return { ok: true as const, imported };
}

/* ---------- helper public ---------- */
export { memoryContentSchema };