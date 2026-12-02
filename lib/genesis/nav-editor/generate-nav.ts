/*
path :           lib/genesis/nav-editor/generate-nav.ts
tag :            ["genesis", "nav", "generate", "write", "server-only"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Génère et écrit data/nav.json + data/nav.ts à partir d'un
                 EditableModule[]. Backup (.bak) avant écriture. nav.ts est
                 régénéré avec les imports lucide réellement utilisés +
                 helpers invariants (getNavItemByPath, filterNavForRole).
flow:            writeNavFiles(modules) → buildNavTs(modules) →
                 fs.writeFileSync(data/nav.json) + fs.writeFileSync(data/nav.ts)
ecosystem:       NavEditor = ["nav.json", "nav.ts"]
relatedFiles:    ["@/lib/genesis/nav-editor/types.ts",
                  "@/lib/genesis/nav-editor/icon-registry.ts"]
imports:         ["node:fs", "node:path",
                  "@/lib/genesis/nav-editor/types"]
exports:         ["writeNavFiles"]
useBy:           ["@/app/(app)/genesis/nav/actions.ts"]

userStories:     ["*en tant que développeur je veux régénérer nav.json et nav.ts"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { EditableModule } from "@/lib/genesis/nav-editor/types";

/** Sérialisation JSON sans les champs UI-only (included). */
function toSerializableModules(modules: EditableModule[]) {
  return modules.map((m) => ({
    id: m.id,
    code: m.code,
    label: m.label,
    href: m.href,
    icon: m.icon,
    accent: m.accent,
    ...(m.requiresPlatformRole
      ? { requiresPlatformRole: m.requiresPlatformRole }
      : {}),
    items: m.items
      .filter((it) => it.included !== false)
      .map((it) => ({
        label: it.label,
        href: it.href,
        icon: it.icon,
        status: it.status,
        ...(it.description ? { description: it.description } : {}),
      })),
  }));
}

/** Extrait la liste triée et dédupliquée des icônes utilisées. */
function collectIcons(modules: ReturnType<typeof toSerializableModules>): string[] {
  const set = new Set<string>();
  for (const m of modules) {
    set.add(m.icon);
    for (const it of m.items) set.add(it.icon);
  }
  return Array.from(set).sort();
}

function buildNavTs(modules: ReturnType<typeof toSerializableModules>): string {
  const icons = collectIcons(modules);
  const importIcons = icons.length > 0 ? icons.join(", ") : "ShieldCheck";

  return `/*
path :           data/nav.ts
tag :            ["nav", "config", "navigation", "generated"]
projectId:       <UltimateBaseApp>
type:            config
generic:         true

role:            ⚠️ FICHIER GÉNÉRÉ par /genesis/nav. Ne pas éditer à la main :
                 toute modification sera écrasée à la prochaine sauvegarde.
                 Source de vérité = data/nav.json. Ce module mappe les noms
                 d'icônes vers les composants lucide-react, valide les types,
                 et expose NAV_MODULES, getNavItemByPath, filterNavForRole.
flow:            data/nav.json → import navJson → resolveIcon → NAV_MODULES
ecosystem:       Navigation = ["@/data/nav.json", "@/components/layout/*"]
relatedFiles:    ["@/data/nav.json",
                  "@/app/(app)/genesis/nav/page.tsx"]
imports:         ["lucide-react", "@/modules/rbac/platform-role", "./nav.json"]
exports:         ["NAV_MODULES", "NavModule", "NavItem", "NavStatus",
                  "getNavItemByPath", "filterNavForRole"]
useBy:           ["@/components/layout/AppSidebar.tsx",
                  "@/components/layout/AppHeader.tsx"]

userStories:     ["*en tant que développeur je veux une navigation centralisée"]
status:          ready
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
import type { LucideIcon } from "lucide-react";
import { ${importIcons} } from "lucide-react";
import {
  hasPlatformRole,
  type PlatformRole,
} from "@/modules/rbac/platform-role";
import navJson from "./nav.json";

export type NavStatus = "ready" | "planned";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  status: NavStatus;
  description?: string;
};

export type NavModule = {
  id: string;
  code: string;
  label: string;
  href: string;
  icon: LucideIcon;
  accent: string;
  requiresPlatformRole?: PlatformRole;
  items: NavItem[];
};

const ICONS = {
  ${importIcons},
} satisfies Record<string, LucideIcon>;

type IconName = keyof typeof ICONS;

type RawNavItem = {
  label: string;
  href: string;
  icon: IconName;
  status: NavStatus;
  description?: string;
};

type RawNavModule = {
  id: string;
  code: string;
  label: string;
  href: string;
  icon: IconName;
  accent: string;
  requiresPlatformRole?: PlatformRole;
  items: RawNavItem[];
};

function resolveIcon(name: string): LucideIcon {
  const icon = ICONS[name as IconName];
  if (!icon) {
    throw new Error(
      \`[nav] Icône inconnue "\${name}" dans data/nav.json. \` +
        \`Ajoutez-la au registre ICONS dans data/nav.ts.\`,
    );
  }
  return icon;
}

export const NAV_MODULES: NavModule[] = (navJson as RawNavModule[]).map(
  (module) => ({
    ...module,
    icon: resolveIcon(module.icon),
    items: module.items.map((item) => ({
      ...item,
      icon: resolveIcon(item.icon),
    })),
  }),
);

export function getNavItemByPath(pathname: string): {
  module: NavModule;
  item: NavItem | null;
} | null {
  for (const navModule of NAV_MODULES) {
    if (pathname === navModule.href) {
      return { module: navModule, item: null };
    }
    for (const item of navModule.items) {
      if (pathname === item.href || pathname.startsWith(item.href + "/")) {
        return { module: navModule, item };
      }
    }
  }
  return null;
}

export function filterNavForRole(
  modules: NavModule[],
  role: PlatformRole | null | undefined,
): NavModule[] {
  return modules.filter((navModule) => {
    if (!navModule.requiresPlatformRole) return true;
    return hasPlatformRole(role, navModule.requiresPlatformRole);
  });
}
`;
}

export function writeNavFiles(input: EditableModule[]): {
  jsonPath: string;
  tsPath: string;
  backupPath: string | null;
} {
  const cwd = process.cwd();
  const dataDir = path.join(cwd, "data");
  const jsonPath = path.join(dataDir, "nav.json");
  const tsPath = path.join(dataDir, "nav.ts");

  if (!fs.existsSync(dataDir)) {
    throw new Error("[nav-write] dossier data/ introuvable");
  }

  const serializable = toSerializableModules(input);
  const navJsonString = JSON.stringify(serializable, null, 2) + "\n";
  const navTsString = buildNavTs(serializable);

  let backupPath: string | null = null;
  if (fs.existsSync(jsonPath)) {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    backupPath = path.join(dataDir, `nav.json.${stamp}.bak`);
    fs.copyFileSync(jsonPath, backupPath);
  }

  fs.writeFileSync(jsonPath, navJsonString, "utf8");
  fs.writeFileSync(tsPath, navTsString, "utf8");

  return { jsonPath, tsPath, backupPath };
}