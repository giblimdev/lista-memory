/*
path :           lib/genesis/nav-editor/types.ts
tag :            ["genesis", "nav", "types", "zod"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Types et schémas Zod partagés par l'éditeur de navigation.
                 Sérialisables (pas de composants React) — utilisables
                 côté client ET côté serveur. Le champ `included` (UI-only)
                 est déclaré DANS navItemSchema comme optionnel afin que les
                 types inférés par Zod le contiennent directement et que
                 l'intersection EditableModule n'ait plus à surcharger items.
                 `included` est filtré à l'écriture (jamais présent dans
                 data/nav.json).
flow:            navStatusSchema → navItemSchema → navModuleSchema →
                 navModulesSchema
ecosystem:       NavEditor = ["nav.json", "nav.ts"]
relatedFiles:    ["@/app/(app)/genesis/nav/NavEditor.tsx",
                  "@/app/(app)/genesis/nav/actions.ts",
                  "@/lib/genesis/nav-editor/scan-routes.ts",
                  "@/lib/genesis/nav-editor/generate-nav.ts"]
imports:         ["zod", "@/lib/genesis/nav-editor/icon-registry"]
exports:         ["navStatusSchema", "navItemSchema", "navModuleSchema",
                  "navModulesSchema", "EditableItem", "EditableModule",
                  "ScannedRoute"]
useBy:           ["@/app/(app)/genesis/nav/NavEditor.tsx",
                  "@/app/(app)/genesis/nav/actions.ts",
                  "@/lib/genesis/nav-editor/scan-routes.ts",
                  "@/lib/genesis/nav-editor/generate-nav.ts"]

userStories:     ["*en tant que développeur je veux valider la nav avant écriture"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { z } from "zod";
import { ICON_NAMES } from "@/lib/genesis/nav-editor/icon-registry";

const iconNameSchema = z.enum(ICON_NAMES);

export const navStatusSchema = z.enum(["ready", "planned"]);

export const navItemSchema = z.object({
  label: z.string().trim().min(1).max(120),
  href: z.string().trim().startsWith("/"),
  icon: iconNameSchema,
  status: navStatusSchema,
  description: z.string().trim().max(300).optional(),
  /**
   * UI-only : l'item est-il coché pour l'inclusion finale ?
   * Toujours filtré à l'écriture (toSerializableModules) → jamais dans nav.json.
   * Déclaré ICI plutôt qu'ajouté par intersection pour que les types
   * inférés par Zod contiennent directement le champ.
   */
  included: z.boolean().optional(),
});

export const navModuleSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1)
    .max(60)
    .regex(/^[a-z0-9-]+$/, "id doit être en minuscules, chiffres et tirets"),
  code: z.string().trim().min(1).max(4),
  label: z.string().trim().min(1).max(80),
  href: z.string().trim().startsWith("/"),
  icon: iconNameSchema,
  accent: z.string().trim().min(1).max(120),
  requiresPlatformRole: z.enum(["USER", "ADMIN", "SUPER_ADMIN"]).optional(),
  items: z.array(navItemSchema),
});

export const navModulesSchema = z.array(navModuleSchema);

/**
 * Alias sémantiques pour l'UI. Comme `included` est désormais dans le schéma,
 * ces types sont strictement identiques aux types inférés — plus besoin de
 * surcharger `items` (ce qui cassait l'intersection avec `navModuleSchema`).
 */
export type EditableItem = z.infer<typeof navItemSchema>;
export type EditableModule = z.infer<typeof navModuleSchema>;

export type ScannedRoute = {
  /** Route Next.js finale (ex: "/business/memory") */
  route: string;
  /** Chemin FS relatif (ex: "app/(app)/business/memory/page.tsx") */
  fsPath: string;
  /** Segments après retrait des groupes (ex: ["business", "memory"]) */
  segments: string[];
  /** La route contient-elle un segment dynamique [xxx] ? */
  isDynamic: boolean;
  /** Le premier segment (module probable) */
  moduleHint: string | null;
};