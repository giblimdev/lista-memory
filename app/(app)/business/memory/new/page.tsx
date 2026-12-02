/*
path :           app/(app)/business/memory/new/page.tsx
tag :            ["memory", "page", "create", "crud"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page de création d'une liste. Rend MemoryForm mode create.
flow:            NewMemoryPage → <Suspense> → NewMemoryContent
                 (await connection() → header → MemoryForm create)
ecosystem:       Memory = ["title", "description", "saveMemory"]
relatedFiles:    ["@/components/memory/MemoryForm.tsx"]
imports:         ["react", "next/server", "@/components/memory/MemoryForm"]
exports:         ["default NewMemoryPage"]
useBy:           []

userStories:     ["*en tant que je veux créer une liste de courses"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import { MemoryForm } from "@/components/memory/MemoryForm";

async function NewMemoryContent() {
  await connection();
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Nouvelle liste
      </h1>
      <MemoryForm mode="create" />
    </>
  );
}

export default function NewMemoryPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement du formulaire…
          </div>
        }
      >
        <NewMemoryContent />
      </Suspense>
    </main>
  );
}