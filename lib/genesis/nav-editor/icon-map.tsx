/*
path :           lib/genesis/nav-editor/icon-map.tsx
tag :            ["genesis", "nav", "icons", "map", "lucide"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Map statique nom → composant lucide-react. Utilisée par
                 l'UI de l'éditeur de nav pour afficher les icônes dans les
                 dropdowns. DOIT rester synchronisée avec ICON_NAMES dans
                 icon-registry.ts (un nom déclaré côté registre mais absent
                 de la map retombe sur FileText).
flow:            ICON_MAP + getIcon(name) → consommé par NavEditor
ecosystem:       NavEditor = ["icon-registry.ts", "icon-map.tsx"]
relatedFiles:    ["@/lib/genesis/nav-editor/icon-registry.ts"]
imports:         ["lucide-react"]
exports:         ["ICON_MAP", "getIcon"]
useBy:           ["@/app/(app)/genesis/nav/NavEditor.tsx"]

userStories:     ["*en tant que développeur je veux afficher les icônes dans le sélecteur"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import type { LucideIcon } from "lucide-react";
import {
  Boxes,
  Briefcase,
  Building2,
  CalendarRange,
  ChefHat,
  Database,
  FileCode2,
  FileText,
  FlaskConical,
  FolderKanban,
  GitBranch,
  History as HistoryIcon,
  Home,
  LayoutDashboard,
  ListChecks,
  ListTodo,
  Package,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Target,
  Terminal,
  Users,
  Wrench,
} from "lucide-react";

export const ICON_MAP: Record<string, LucideIcon> = {
  Boxes,
  Briefcase,
  Building2,
  CalendarRange,
  ChefHat,
  Database,
  FileCode2,
  FileText,
  FlaskConical,
  FolderKanban,
  GitBranch,
  History: HistoryIcon,
  Home,
  LayoutDashboard,
  ListChecks,
  ListTodo,
  Package,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Target,
  Terminal,
  Users,
  Wrench,
};

export function getIcon(name: string): LucideIcon {
  return ICON_MAP[name] ?? FileText;
}