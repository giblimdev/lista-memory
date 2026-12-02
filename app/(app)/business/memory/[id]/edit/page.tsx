/*
path :           app/(app)/business/memory/[id]/edit/page.tsx
tag :            ["memory", "page", "edit", "crud"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page d'édition d'une liste. Charge Memory + items, rend
                 MemoryForm mode edit.
flow:            EditMemoryPage → <Suspense> → EditMemoryContent
                 (await params → connection() → findUnique → notFound()
                  → MemoryForm mode edit)
ecosystem:       Memory = ["title", "description", "saveMemory", "deletedAt"]
relatedFiles:    ["@/lib/db", "@/components/memory/MemoryForm.tsx",
                  "@/lib/validations/memory"]
imports:         ["react", "next/server", "next/navigation", "@/lib/db",
                  "@/components/memory/MemoryForm",
                  "@/lib/validations/memory"]
exports:         ["default EditMemoryPage"]
useBy:           []

userStories:     ["*en tant que je veux éditer une liste de courses"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { MemoryForm } from "@/components/memory/MemoryForm";
import type { MemoryContentInput } from "@/lib/validations/memory";

type PageProps = { params: Promise<{ id: string }> };

async function EditMemoryContent({ params }: PageProps) {
  const { id } = await params;
  await connection();

  const memory = await prisma.memory.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      description: true,
      saveMemory: true,
      deletedAt: true,
    },
  });
  if (!memory || memory.deletedAt) notFound();

  const content =
    memory.saveMemory && typeof memory.saveMemory === "object"
      ? (memory.saveMemory as MemoryContentInput)
      : { items: [] };

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Éditer la liste
      </h1>
      <MemoryForm
        mode="edit"
        initial={{
          id: memory.id,
          title: memory.title,
          description: memory.description,
          items: content.items,
        }}
      />
    </>
  );
}

export default function EditMemoryPage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement de la liste…
          </div>
        }
      >
        <EditMemoryContent params={params} />
      </Suspense>
    </main>
  );
}