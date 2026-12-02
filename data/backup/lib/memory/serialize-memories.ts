/*
path :           lib/memory/serialize-memories.ts
tag :            ["memory", "serialize", "json", "import", "export"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         false

role:            Sérialise les mémoires actives en JSON d'import/export.
                 Le JSON exporté peut être réimporté via importMemories.
flow:            serializeMemoriesToImportJson(memories) → { version, exportedAt, count, items[] }
ecosystem:       Memory = ["id", "title", "description", "saveMemory"]
relatedFiles:    ["@/lib/validations/memory"]
imports:         ["@/lib/validations/memory"]
exports:         ["serializeMemoriesToImportJson", "MemoryImportFile"]
useBy:           ["@/app/(app)/business/memory/page.tsx"]

userStories:     ["*en tant que je veux exporter mes listes en JSON"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import type { MemoryContentInput } from "@/lib/validations/memory";

export type MemoryImportFile = {
  version: 1;
  exportedAt: string;
  count: number;
  items: Array<{
    title: string;
    description: string | null;
    content: MemoryContentInput;
  }>;
};

type MemoryRow = {
  id: string;
  title: string;
  description: string | null;
  saveMemory: unknown;
};

export function serializeMemoriesToImportJson(
  memories: MemoryRow[],
): MemoryImportFile {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    count: memories.length,
    items: memories.map((m) => ({
      title: m.title,
      description: m.description,
      content:
        m.saveMemory && typeof m.saveMemory === "object"
          ? (m.saveMemory as MemoryContentInput)
          : { items: [] },
    })),
  };
}