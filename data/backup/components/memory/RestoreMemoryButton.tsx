/*
path :           components/memory/RestoreMemoryButton.tsx
tag :            ["memory", "component", "restore", "button"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Bouton restauration d'une liste depuis la corbeille.
flow:            click → restoreMemory(id)
ecosystem:       Memory = ["deletedAt"]
relatedFiles:    ["@/lib/memory/actions", "@/components/ui/button"]
imports:         ["react", "@/components/ui/button", "@/lib/memory/actions"]
exports:         ["RestoreMemoryButton"]
useBy:           ["@/app/(app)/business/memory/trash/page.tsx"]

userStories:     ["*en tant que je veux restaurer une liste"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { restoreMemory } from "@/lib/memory/actions";

export function RestoreMemoryButton({ id }: { id: string }) {
  const [pending, start] = React.useTransition();
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await restoreMemory(id);
        })
      }
    >
      {pending ? "…" : "Restaurer"}
    </Button>
  );
}