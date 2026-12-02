/*
path :           app/(app)/business/memory/page.tsx
tag :            ["memory", "page", "list", "crud", "import", "export"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page principale des listes de courses. Explique en 3 étapes
                 le fonctionnement, affiche les cartes (Modifier / Supprimer)
                 et le panneau import/export JSON (fichier ou texte éditable).
flow:            MemoriesPage → <Suspense> → MemoriesList
ecosystem:       Memory = ["title", "description", "saveMemory", "deletedAt"]
relatedFiles:    ["@/lib/db", "@/components/memory/MemoryCard.tsx",
                  "@/components/memory/DeleteMemoryButton.tsx",
                  "@/components/memory/MemoryImportExport.tsx",
                  "@/lib/memory/serialize-memories"]
imports:         ["react", "next/server", "next/link", "@/lib/db",
                  "@/components/ui/button", "@/components/ui/card",
                  "@/components/ui/badge",
                  "@/components/memory/MemoryCard",
                  "@/components/memory/DeleteMemoryButton",
                  "@/components/memory/MemoryImportExport",
                  "@/lib/memory/serialize-memories"]
exports:         ["default MemoriesPage"]
useBy:           []

userStories:     ["*en tant que je veux lister mes listes de courses",
                  "*en tant que je veux comprendre comment l'app fonctionne",
                  "*en tant que je veux modifier ou supprimer une liste"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";
import { MemoryCard } from "@/components/memory/MemoryCard";
import { DeleteMemoryButton } from "@/components/memory/DeleteMemoryButton";
import { MemoryImportExport } from "@/components/memory/MemoryImportExport";
import { serializeMemoriesToImportJson } from "@/lib/memory/serialize-memories";

async function MemoriesList() {
  await connection();

  const memories = await prisma.memory.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      saveMemory: true,
      createdAt: true,
    },
  });

  const jsonExport = serializeMemoriesToImportJson(memories);

  return (
    <>
      {/* ── Header ────────────────────────────────── */}
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Mes listes
            </h1>
            <Badge variant="secondary" className="tabular-nums">
              {memories.length} liste{memories.length > 1 ? "s" : ""}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Créez, éditez et organisez vos listes. Chaque liste contient un
            titre, une description optionnelle et une liste d&apos;articles.
            Tout est sauvegardé automatiquement côté serveur.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/business/memory/new"
            className={buttonVariants({ size: "sm" })}
          >
            Nouvelle liste
          </Link>
          <Link
            href="/business/memory/trash"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Corbeille
          </Link>
        </div>
      </header>

      {/* ── Explication ───────────────────────────── */}
      <Card className="border-border/60 bg-muted/30">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Comment ça marche&nbsp;?</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <ol className="grid grid-cols-1 gap-3 text-sm text-muted-foreground md:grid-cols-3">
            <li className="flex gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                1
              </span>
              <span>
                <strong className="text-foreground">Créez une liste</strong>{" "}
                avec un titre, une description et les articles souhaités.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                2
              </span>
              <span>
                <strong className="text-foreground">Sauvegarde auto</strong> —
                chaque modification est stockée dans la base (titre +
                JSON&nbsp;des articles).
              </span>
            </li>
            <li className="flex gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                3
              </span>
              <span>
                <strong className="text-foreground">Import / Export</strong>{" "}
                via fichier JSON ou en collant du texte (5&nbsp;Mo max).
              </span>
            </li>
          </ol>
        </CardContent>
      </Card>

      {/* ── Liste ─────────────────────────────────── */}
      {memories.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Aucune liste pour l&apos;instant
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm text-muted-foreground">
            <p>
              Créez votre première liste, ou importez un JSON existant
              ci-dessous.
            </p>
            <Link
              href="/business/memory/new"
              className={buttonVariants({ size: "sm", className: "w-fit" })}
            >
              Créer ma première liste
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {memories.map((m) => (
            <MemoryCard
              key={m.id}
              id={m.id}
              title={m.title}
              description={m.description}
              saveMemory={m.saveMemory}
              actions={
                <div className="flex gap-1.5">
                  <Link
                    href={`/business/memory/${m.id}/edit`}
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                    })}
                  >
                    Modifier
                  </Link>
                  <DeleteMemoryButton id={m.id} />
                </div>
              }
            />
          ))}
        </div>
      )}

      {/* ── Import / Export ──────────────────────── */}
      <MemoryImportExport exportJson={jsonExport} />
    </>
  );
}

export default function MemoriesPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement des listes…
          </div>
        }
      >
        <MemoriesList />
      </Suspense>
    </main>
  );
}