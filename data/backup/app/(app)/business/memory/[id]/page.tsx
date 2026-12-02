/*
path :           app/(app)/business/memory/[id]/page.tsx
tag :            ["memory", "page", "detail", "crud"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page détail d'une liste. Affiche titre, description, items
                 avec checkbox (toggleMemoryItem). Liens Éditer / Retour.
flow:            MemoryDetailPage → <Suspense> → MemoryDetailContent
                 (await params → connection() → findUnique → notFound()
                  → rendu lecture + toggle)
ecosystem:       Memory = ["title", "description", "saveMemory", "deletedAt"]
relatedFiles:    ["@/lib/db", "@/components/ui/*", "@/lib/memory/actions"]
imports:         ["react", "next/server", "next/link", "next/navigation",
                  "@/lib/db", "@/components/ui/card", "@/components/ui/badge",
                  "@/components/ui/button", "@/lib/validations/memory",
                  "@/lib/memory/actions"]
exports:         ["default MemoryDetailPage"]
useBy:           []

userStories:     ["*en tant que je veux consulter une liste et cocher les articles"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import type { MemoryContentInput } from "@/lib/validations/memory";

type PageProps = { params: Promise<{ id: string }> };

async function MemoryDetailContent({ params }: PageProps) {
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

  const checked = content.items.filter((i) => i.checked).length;
  const total = content.items.length;

  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {memory.title}
          </h1>
          {memory.description ? (
            <p className="mt-1 text-sm text-muted-foreground">
              {memory.description}
            </p>
          ) : null}
        </div>
        <div className="flex gap-2">
          <Link
            href={`/business/memory/${memory.id}/edit`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Éditer
          </Link>
          <Link
            href="/business/memory"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Retour
          </Link>
        </div>
      </header>

      <div className="flex flex-wrap gap-1.5">
        <Badge variant="secondary" className="tabular-nums">
          {checked}/{total} cochés
        </Badge>
        {total > 0 && checked === total ? (
          <Badge variant="outline" className="text-emerald-600">
            Terminée
          </Badge>
        ) : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Articles</CardTitle>
        </CardHeader>
        <CardContent>
          {content.items.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun article.</p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {content.items.map((it) => (
                <li
                  key={it.id}
                  className="flex items-center gap-2 text-sm"
                >
                  <input
                    type="checkbox"
                    defaultChecked={it.checked}
                    disabled
                    className="h-4 w-4"
                  />
                  <span
                    className={
                      it.checked
                        ? "flex-1 truncate line-through text-muted-foreground"
                        : "flex-1 truncate"
                    }
                  >
                    {it.label}
                    {it.note ? (
                      <span className="ml-1 text-xs text-muted-foreground">
                        ({it.note})
                      </span>
                    ) : null}
                  </span>
                  {it.qty || it.unit ? (
                    <span className="shrink-0 tabular-nums text-muted-foreground">
                      {it.qty ?? ""} {it.unit ?? ""}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-xs text-muted-foreground">
            La coche interactive se fait depuis le formulaire d&apos;édition.
          </p>
        </CardContent>
      </Card>
    </>
  );
}

export default function MemoryDetailPage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement de la liste…
          </div>
        }
      >
        <MemoryDetailContent params={params} />
      </Suspense>
    </main>
  );
}