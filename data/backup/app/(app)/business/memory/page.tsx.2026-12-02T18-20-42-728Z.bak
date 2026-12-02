/*
path :           app/(app)/business/memory/page.tsx
tag :            ["memory", "page", "list", "crud", "import", "export"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Liste des listes de courses actives + panneau import/export.
                 Rendu dynamique via <Suspense> (cacheComponents: true).
flow:            MemoriesPage → <Suspense> → MemoriesList
                 (await connection() → prisma.memory.findMany →
                 MemoryCard[] → DeleteMemoryButton + MemoryImportExport)
ecosystem:       Memory = ["title", "description", "saveMemory", "deletedAt"]
relatedFiles:    ["@/lib/db", "@/components/memory/MemoryCard.tsx",
                  "@/components/memory/DeleteMemoryButton.tsx",
                  "@/components/memory/MemoryImportExport.tsx",
                  "@/lib/memory/serialize-memories"]
imports:         ["react", "next/server", "next/link", "@/lib/db",
                  "@/components/ui/button", "@/components/ui/card",
                  "@/components/memory/MemoryCard",
                  "@/components/memory/DeleteMemoryButton",
                  "@/components/memory/MemoryImportExport",
                  "@/lib/memory/serialize-memories"]
exports:         ["default MemoriesPage"]
useBy:           []

userStories:     ["*en tant que je veux lister mes listes de courses"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Mes listes
          </h1>
          <p className="text-sm text-muted-foreground">
            {memories.length} liste{memories.length > 1 ? "s" : ""}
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

      {memories.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Aucune liste</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Créez votre première liste ou importez un JSON ci-dessous.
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
              actions={<DeleteMemoryButton id={m.id} />}
            />
          ))}
        </div>
      )}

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