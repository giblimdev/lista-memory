/*
path :           lib/genesis/nav-editor/icon-registry.ts
tag :            ["genesis", "nav", "icons", "registry"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Source de vérité des icônes autorisées dans la navigation.
                 Liste exhaustive des noms d'icônes lucide-react que l'éditeur
                 propose. Utilisée côté serveur (validation) et côté client
                 (select). Le nav.ts généré n'importe QUE les icônes utilisées
                 réellement dans nav.json, mais toutes doivent figurer ici.
flow:            ICON_NAMES → consommé par NavEditor et generate-nav.ts
ecosystem:       NavEditor = ["nav.json", "nav.ts", "icon-registry.ts"]
relatedFiles:    ["@/data/nav.json", "@/data/nav.ts",
                  "@/app/(app)/genesis/nav/NavEditor.tsx",
                  "@/lib/genesis/nav-editor/generate-nav.ts"]
imports:         []
exports:         ["ICON_NAMES", "IconName", "isValidIcon"]
useBy:           ["@/app/(app)/genesis/nav/NavEditor.tsx",
                  "@/lib/genesis/nav-editor/generate-nav.ts"]

userStories:     ["*en tant que développeur je veux un registre central d'icônes"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

export const ICON_NAMES = [
  "Briefcase",
  "Building2",
  "CalendarRange",
  "Database",
  "FileCode2",
  "FolderKanban",
  "GitBranch",
  "History",
  "LayoutDashboard",
  "ListChecks",
  "ListTodo",
  "Settings",
  "ShieldCheck",
  "Target",
  "Terminal",
  "Wrench",
  "FileText",
  "Home",
  "ShoppingCart",
  "Users",
  "Boxes",
  "Package",
  "ChefHat",
  "FlaskConical",
] as const;

export type IconName = (typeof ICON_NAMES)[number];

export function isValidIcon(name: string): name is IconName {
  return (ICON_NAMES as readonly string[]).includes(name);
}