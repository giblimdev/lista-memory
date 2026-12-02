/*
path :           app/(app)/genesis/nav/page.tsx
tag :            ["genesis", "nav", "page", "editor"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Éditeur visuel de la navigation. Scanne les pages de l'app,
                 permet d'inclure/exclure des routes, de choisir l'icône et
                 le module, puis régénère data/nav.json + data/nav.ts.
flow:            NavEditorPage → <Suspense> → NavEditorContent
                 (connection() → prisma-free → scan initial → NavEditor)
ecosystem:       NavEditor = ["nav.json", "nav.ts"]
relatedFiles:    ["@/app/(app)/genesis/nav/NavEditor.tsx",
                  "@/app/(app)/genesis/nav/actions.ts",
                  "@/lib/genesis/nav-editor/scan-routes.ts",
                  "@/data/nav.json"]
imports:         ["react", "next/server",
                  "@/data/nav.json",
                  "@/app/(app)/genesis/nav/NavEditor",
                  "@/lib/genesis/nav-editor/scan-routes",
                  "@/lib/genesis/nav-editor/types"]
exports:         ["default NavEditorPage"]
useBy:           []

userStories:     ["*en tant que développeur je veux éditer la nav depuis l'UI"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import navJson from "@/data/nav.json";
import { NavEditor } from "@/app/(app)/genesis/nav/NavEditor";
import { scanAppRoutes } from "@/lib/genesis/nav-editor/scan-routes";
import type { EditableModule } from "@/lib/genesis/nav-editor/types";

async function NavEditorContent() {
  await connection();

  const scannedRoutes = scanAppRoutes();
  const initialModules = navJson as unknown as EditableModule[];

  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Éditeur de navigation
        </h1>
        <p className="text-sm text-muted-foreground">
          Scanne automatiquement <code>app/</code>, permet de choisir les
          routes à exposer, l&apos;icône et le module, puis réécrit
          <code> data/nav.json</code> et <code>data/nav.ts</code>.
        </p>
      </header>

      <NavEditor
        initialModules={initialModules}
        scannedRoutes={scannedRoutes}
      />
    </>
  );
}

export default function NavEditorPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement de l&apos;éditeur de navigation…
          </div>
        }
      >
        <NavEditorContent />
      </Suspense>
    </main>
  );
}