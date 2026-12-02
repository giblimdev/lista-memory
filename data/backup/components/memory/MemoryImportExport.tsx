/*
path :           components/memory/MemoryImportExport.tsx
tag :            ["memory", "component", "import", "export"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Panneau import/export JSON des listes. Export via download
                 Blob, import via file input (revalidate via action).
flow:            copy/export → download JSON / import → parse → importMemories
ecosystem:       Memory = ["title", "description", "saveMemory"]
relatedFiles:    ["@/lib/memory/serialize-memories", "@/lib/memory/actions"]
imports:         ["react", "sonner", "@/components/ui/*",
                  "@/lib/memory/serialize-memories", "@/lib/memory/actions"]
exports:         ["MemoryImportExport"]
useBy:           ["@/app/(app)/business/memory/page.tsx"]

userStories:     ["*en tant que je veux importer/exporter mes listes"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import type { MemoryImportFile } from "@/lib/memory/serialize-memories";
import { importMemories } from "@/lib/memory/actions";

type Props = { exportJson: MemoryImportFile };

export function MemoryImportExport({ exportJson }: Props) {
  const [pending, start] = React.useTransition();
  const fileRef = React.useRef<HTMLInputElement>(null);

  function download() {
    const blob = new Blob([JSON.stringify(exportJson, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `memories-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Export : ${exportJson.count} liste(s)`);
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const json = JSON.parse(String(reader.result)) as MemoryImportFile;
        start(async () => {
          const res = await importMemories(json);
          if (res.ok) toast.success(`${res.imported} liste(s) importée(s)`);
          else toast.error(res.error);
        });
      } catch {
        toast.error("Fichier JSON invalide");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Import / Export JSON</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={download}>
          Exporter ({exportJson.count})
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={pending}
          onClick={() => fileRef.current?.click()}
        >
          {pending ? "Import…" : "Importer un JSON"}
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={onFile}
        />
      </CardContent>
    </Card>
  );
}