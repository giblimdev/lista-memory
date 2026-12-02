/*
path :           components/memory/HardDeleteMemoryButton.tsx
tag :            ["memory", "component", "hard-delete", "button"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Bouton suppression définitive (prisma.delete). Confirmation.
flow:            click → hardDeleteMemory(id)
ecosystem:       Memory = ["deletedAt"]
relatedFiles:    ["@/lib/memory/actions", "@/components/ui/button"]
imports:         ["react", "@/components/ui/button", "@/lib/memory/actions"]
exports:         ["HardDeleteMemoryButton"]
useBy:           ["@/app/(app)/business/memory/trash/page.tsx"]

userStories:     ["*en tant que je veux supprimer définitivement une liste"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { hardDeleteMemory } from "@/lib/memory/actions";

export function HardDeleteMemoryButton({ id }: { id: string }) {
  const [pending, start] = React.useTransition();
  return (
    <Button
      type="button"
      variant="destructive"
      size="sm"
      disabled={pending}
      onClick={() => {
        if (!confirm("Suppression définitive. Cette action est irréversible."))
          return;
        start(async () => {
          await hardDeleteMemory(id);
        });
      }}
    >
      {pending ? "…" : "Supprimer définitivement"}
    </Button>
  );
}