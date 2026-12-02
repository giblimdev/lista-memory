/*
path :           app/(app)/genesis/nav/page.tsx
tag :            ["genesis", "nav", "page", "editor", "help"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Éditeur visuel de la navigation + mode d'emploi en haut de
                 page (5 étapes). Scanne les pages de l'app, permet de
                 choisir routes / icônes / modules, puis régénère
                 data/nav.json + data/nav.ts.
flow:            NavEditorPage → <Suspense> → NavEditorContent
                 (connection() → scan initial → mode d'emploi → NavEditor)
ecosystem:       NavEditor = ["nav.json", "nav.ts"]
relatedFiles:    ["@/app/(app)/genesis/nav/NavEditor.tsx",
                  "@/app/(app)/genesis/nav/actions.ts",
                  "@/lib/genesis/nav-editor/scan-routes.ts",
                  "@/data/nav.json"]
imports:         ["react", "next/server",
                  "@/data/nav.json",
                  "@/app/(app)/genesis/nav/NavEditor",
                  "@/lib/genesis/nav-editor/scan-routes",
                  "@/lib/genesis/nav-editor/types",
                  "@/components/ui/card", "@/components/ui/badge"]
exports:         ["default NavEditorPage"]
useBy:           []

userStories:     ["*en tant que développeur je veux éditer la nav depuis l'UI",
                  "*en tant que développeur je veux comprendre l'ordre des étapes"]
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
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

async function NavEditorContent() {
  await connection();

  const scannedRoutes = scanAppRoutes();
  const initialModules = navJson as unknown as EditableModule[];

  return (
    <>
      <header className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Éditeur de navigation
          </h1>
          <Badge variant="secondary">Genesis · outil</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Scanne <code>app/</code>, permet de choisir les routes à exposer,
          l&apos;icône et le module, puis réécrit{" "}
          <code>data/nav.json</code> et <code>data/nav.ts</code>.
        </p>
      </header>

      {/* ── Mode d'emploi ─────────────────────────── */}
      <Card className="border-border/60 bg-muted/30">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Mode d&apos;emploi</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <ol className="flex flex-col gap-3 text-sm">
            <Step n={1} title="Choisissez un module">
              Chaque carte ci-dessous = un module de la sidebar (Accueil,
              Scrum, Business…). Modifiez son <strong>label</strong>, son{" "}
              <strong>code</strong>, son <strong>href</strong> ou son{" "}
              <strong>icône</strong> directement dans la carte.
            </Step>
            <Step n={2} title="Ajoutez des routes existantes">
              La section <strong>«&nbsp;Routes disponibles&nbsp;»</strong> en
              bas liste toutes les pages détectées dans{" "}
              <code>app/</code> qui ne sont pas encore dans la nav.
              Utilisez <strong>«&nbsp;Ajouter à…&nbsp;»</strong> pour les
              placer dans le module de votre choix.
            </Step>
            <Step n={3} title="Configurez chaque item">
              Pour chaque item : <strong>cochez</strong> la case pour
              l&apos;inclure, ajustez le <strong>label</strong>, choisissez
              une <strong>icône</strong> dans le dropdown visuel, ou{" "}
              <strong>retirez-le</strong> du module.
            </Step>
            <Step n={4} title="Prévisualisez le JSON">
              Le bouton <strong>«&nbsp;Aperçu JSON&nbsp;»</strong> affiche le
              contenu exact de <code>data/nav.json</code> tel qu&apos;il sera
              écrit. Vérifiez avant de sauvegarder.
            </Step>
            <Step n={5} title="Sauvegardez">
              <strong>«&nbsp;Sauvegarder les fichiers&nbsp;»</strong> écrit{" "}
              <code>data/nav.json</code> et <code>data/nav.ts</code>. Un
              backup <code>data/nav.json.&lt;timestamp&gt;.bak</code> est
              créé automatiquement. Redémarrez Next si la sidebar ne se met
              pas à jour immédiatement.
            </Step>
          </ol>
          <p className="mt-4 text-xs text-muted-foreground">
            ⚠️ <code>data/nav.ts</code> est <strong>généré</strong>. Toute
            modification manuelle sera écrasée à la prochaine sauvegarde.
            Pour ajouter un helper, éditez le template dans{" "}
            <code>lib/genesis/nav-editor/generate-nav.ts</code>.
          </p>
        </CardContent>
      </Card>

      <NavEditor
        initialModules={initialModules}
        scannedRoutes={scannedRoutes}
      />
    </>
  );
}

function Step({
  n,
  title,
  children,
}: {
  n: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex gap-3">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
        {n}
      </span>
      <span className="text-muted-foreground">
        <strong className="text-foreground">{title} — </strong>
        {children}
      </span>
    </li>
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