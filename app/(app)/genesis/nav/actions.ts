/*
path :           app/(app)/genesis/nav/actions.ts
tag :            ["genesis", "nav", "actions", "server"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         false

role:            Server actions de l'éditeur de nav : scan des routes de
                 l'app et sauvegarde des deux fichiers (nav.json + nav.ts).
                 Toutes les fonctions exportées sont async ("use server").
flow:            scanRoutesAction() → scanAppRoutes()
                 saveNavAction(modules) → validation Zod →
                 writeNavFiles → retour { ok, paths, backupPath }
ecosystem:       NavEditor = ["nav.json", "nav.ts"]
relatedFiles:    ["@/lib/genesis/nav-editor/scan-routes.ts",
                  "@/lib/genesis/nav-editor/generate-nav.ts",
                  "@/lib/genesis/nav-editor/types.ts"]
imports:         ["next/cache", "@/lib/genesis/nav-editor/scan-routes",
                  "@/lib/genesis/nav-editor/generate-nav",
                  "@/lib/genesis/nav-editor/types"]
exports:         ["scanRoutesAction", "saveNavAction"]
useBy:           ["@/app/(app)/genesis/nav/NavEditor.tsx"]

userStories:     ["*en tant que développeur je veux scanner l'app puis sauvegarder la nav"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import { revalidatePath } from "next/cache";
import { scanAppRoutes } from "@/lib/genesis/nav-editor/scan-routes";
import { writeNavFiles } from "@/lib/genesis/nav-editor/generate-nav";
import {
  navModulesSchema,
  type EditableModule,
} from "@/lib/genesis/nav-editor/types";

export async function scanRoutesAction() {
  try {
    const routes = scanAppRoutes();
    return { ok: true as const, routes };
  } catch (err) {
    return {
      ok: false as const,
      error: err instanceof Error ? err.message : "scan failed",
    };
  }
}

export async function saveNavAction(modules: EditableModule[]) {
  // validation stricte — on n'écrit jamais un fichier invalide
  const parsed = navModulesSchema.safeParse(modules);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues.map((i) => i.message).join(" · "),
    };
  }

  try {
    const result = writeNavFiles(parsed.data as EditableModule[]);
    revalidatePath("/genesis/nav");
    return { ok: true as const, ...result };
  } catch (err) {
    return {
      ok: false as const,
      error: err instanceof Error ? err.message : "write failed",
    };
  }
}