/*
path :           lib/validations/memory.ts
tag :            ["memory", "validation", "zod", "schema"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         false

role:            Schémas Zod pour Memory : item (une ligne de liste) et
                 contenu (tableau d'items). Le titre et la description sont
                 des colonnes Prisma — pas dans le JSON.
flow:            memoryItemSchema → memoryContentSchema → createMemorySchema
                 → updateMemorySchema.
ecosystem:       Memory = ["title", "description", "saveMemory"]
relatedFiles:    ["@/lib/memory/actions", "@/components/memory/MemoryForm"]
imports:         ["zod"]
exports:         ["memoryItemSchema", "memoryContentSchema",
                  "createMemorySchema", "updateMemorySchema",
                  "MemoryItemInput", "MemoryContentInput",
                  "CreateMemoryInput", "UpdateMemoryInput"]
useBy:           ["@/lib/memory/actions", "@/components/memory/MemoryForm"]

userStories:     ["*en tant que je veux valider une liste de courses"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { z } from "zod";

export const memoryItemSchema = z.object({
  id: z.string().min(1),
  label: z.string().trim().min(1, "Le libellé est requis").max(200),
  qty: z.coerce.number().positive().optional(),
  unit: z.string().trim().max(20).optional(),
  checked: z.boolean().default(false),
  note: z.string().trim().max(500).optional(),
});

export const memoryContentSchema = z.object({
  items: z.array(memoryItemSchema).default([]),
});

export const createMemorySchema = z.object({
  title: z.string().trim().min(1, "Le titre est requis").max(200),
  description: z.string().trim().max(2000).nullable().optional(),
  content: memoryContentSchema,
});

export const updateMemorySchema = createMemorySchema.extend({
  id: z.string().min(1),
});

export type MemoryItemInput = z.infer<typeof memoryItemSchema>;
export type MemoryContentInput = z.infer<typeof memoryContentSchema>;
export type CreateMemoryInput = z.infer<typeof createMemorySchema>;
export type UpdateMemoryInput = z.infer<typeof updateMemorySchema>;