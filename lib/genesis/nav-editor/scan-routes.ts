/*
path :           lib/genesis/nav-editor/scan-routes.ts
tag :            ["genesis", "nav", "scan", "fs", "server-only"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Scanne récursivement le dossier app/ pour trouver toutes les
                 routes (fichiers page.tsx). Ignore les groupes de routes (…),
                 api/, layout, loading, error. Retourne un tableau ScannedRoute
                 trié par route. Détecte les routes dynamiques [xxx].
flow:            scanAppRoutes() → walk(app/) → extraction segments →
                 ScannedRoute[]
ecosystem:       NavEditor = ["nav.json"]
relatedFiles:    ["@/lib/genesis/nav-editor/types.ts"]
imports:         ["node:fs", "node:path",
                  "@/lib/genesis/nav-editor/types"]
exports:         ["scanAppRoutes"]
useBy:           ["@/app/(app)/genesis/nav/actions.ts"]

userStories:     ["*en tant que développeur je veux lister toutes les pages de l'app"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { ScannedRoute } from "@/lib/genesis/nav-editor/types";

const IGNORED_DIRS = new Set(["api", "node_modules", ".next"]);
const IGNORED_FILES = new Set(["layout.tsx", "loading.tsx", "error.tsx"]);

function walk(
  dir: string,
  baseDir: string,
  accumulator: string[],
): void {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      walk(full, baseDir, accumulator);
    } else if (entry.isFile() && entry.name === "page.tsx") {
      if (IGNORED_FILES.has(entry.name)) continue;
      accumulator.push(path.relative(baseDir, full));
    }
  }
}

function pathToRoute(relFromApp: string): {
  route: string;
  segments: string[];
  isDynamic: boolean;
} {
  const norm = relFromApp.replace(/\\/g, "/");
  const parts = norm.split("/").slice(0, -1); // drop "page.tsx"
  const segments: string[] = [];
  let isDynamic = false;
  for (const p of parts) {
    if (p.startsWith("(") && p.endsWith(")")) continue; // route group
    if (p.startsWith("[") && p.endsWith("]")) isDynamic = true;
    if (p.startsWith("_")) continue; // private folder
    segments.push(p);
  }
  const route = segments.length === 0 ? "/" : `/${segments.join("/")}`;
  return { route, segments, isDynamic };
}

export function scanAppRoutes(): ScannedRoute[] {
  const cwd = process.cwd();
  const appDir = path.join(cwd, "app");
  if (!fs.existsSync(appDir)) {
    throw new Error("[scan] dossier app/ introuvable");
  }
  const files: string[] = [];
  walk(appDir, appDir, files);

  const routes = files.map((rel) => {
    const { route, segments, isDynamic } = pathToRoute(rel);
    const fsPath = `app/${rel.replace(/\\/g, "/")}`;
    const moduleHint = segments[0] ?? null;
    return { route, fsPath, segments, isDynamic, moduleHint };
  });

  routes.sort((a, b) => a.route.localeCompare(b.route));
  // déduplication sur route (par ex. (app)/page et (public)/page)
  const seen = new Set<string>();
  return routes.filter((r) => {
    if (seen.has(r.route)) return false;
    seen.add(r.route);
    return true;
  });
}