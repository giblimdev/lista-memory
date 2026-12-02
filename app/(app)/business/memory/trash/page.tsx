/*
path :           app/(app)/business/memory/trash/page.tsx
tag :            ["memory", "page", "trash", "crud"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Corbeille des listes (deletedAt != null). Actions :
                 restaurer, supprimer définitivement.
flow:            TrashMemoriesPage → <Suspense> → TrashMemoriesList
                 (await connection() → findMany where deletedAt != null →
                  MemoryCard + Restore/HardDelete)
ecosystem:       Memory = ["title", "description", "saveMemory", "deletedAt"]
relatedFiles:    ["@/lib/db", "@/components/memory/MemoryCard.tsx",
                  "@/components/memory/RestoreMemoryButton.tsx",
                  "@/components/memory/HardDeleteMemoryButton.tsx"]
imports:         ["react", "next/server", "@/lib/db", "@/components/ui/card",
                  "@/components/memory/MemoryCard",
                  "@/components/memory/RestoreMemoryButton",
                  "@/components/memory/HardDeleteMemoryButton"]
exports:         ["default TrashMemoriesPage"]
useBy:           []

userStories:     ["*en tant que je veux consulter la corbeille des listes"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/db";
import { MemoryCard } from "@/components/memory/MemoryCard";
import { RestoreMemoryButton } from "@/components/memory/RestoreMemoryButton";
import { HardDeleteMemoryButton } from "@/components/memory/HardDeleteMemoryButton";

async function TrashMemoriesList() {
  await connection();

  const memories = await prisma.memory.findMany({
    where: { deletedAt: { not: null } },
    orderBy: { deletedAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      saveMemory: true,
    },
  });

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Corbeille — Listes
      </h1>

      {memories.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Corbeille vide</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Aucune liste supprimée.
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
              href={`/business/memory/${m.id}`}
              actions={
                <div className="flex gap-1.5">
                  <RestoreMemoryButton id={m.id} />
                  <HardDeleteMemoryButton id={m.id} />
                </div>
              }
            />
          ))}
        </div>
      )}
    </>
  );
}

export default function TrashMemoriesPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement de la corbeille…
          </div>
        }
      >
        <TrashMemoriesList />
      </Suspense>
    </main>
  );
}