/*
path :           components/memory/DeleteMemoryButton.tsx
tag :            ["memory", "component", "delete", "button"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Bouton soft-delete d'une liste. Confirmation native.
flow:            click → softDeleteMemory(id)
ecosystem:       Memory = ["deletedAt"]
relatedFiles:    ["@/lib/memory/actions", "@/components/ui/button"]
imports:         ["react", "@/components/ui/button", "@/lib/memory/actions"]
exports:         ["DeleteMemoryButton"]
useBy:           ["@/app/(app)/business/memory/page.tsx"]

userStories:     ["*en tant que je veux supprimer une liste (soft)"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { softDeleteMemory } from "@/lib/memory/actions";

export function DeleteMemoryButton({ id }: { id: string }) {
  const [pending, start] = React.useTransition();

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() => {
        if (!confirm("Déplacer cette liste dans la corbeille ?")) return;
        start(async () => {
          await softDeleteMemory(id);
        });
      }}
    >
      {pending ? "…" : "Supprimer"}
    </Button>
  );
}