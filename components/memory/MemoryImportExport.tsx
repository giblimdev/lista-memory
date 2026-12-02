/*
path :           components/memory/MemoryImportExport.tsx
tag :            ["memory", "component", "import", "export", "editor"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Panneau import/export JSON des listes. Trois sections :
                 (1) Exporter : télécharger OU charger dans l'éditeur
                 (2) Importer un fichier : file input (max 5 Mo)
                 (3) Importer du texte : textarea éditable monospace + bouton
                     Importer (validation JSON live, taille max 5 Mo).
flow:            download / loadEditor / onFile / importFromText → importMemories
ecosystem:       Memory = ["title", "description", "saveMemory"]
relatedFiles:    ["@/lib/memory/serialize-memories", "@/lib/memory/actions"]
imports:         ["react", "sonner", "@/components/ui/button",
                  "@/components/ui/card", "@/components/ui/textarea",
                  "@/lib/memory/serialize-memories", "@/lib/memory/actions"]
exports:         ["MemoryImportExport"]
useBy:           ["@/app/(app)/business/memory/page.tsx"]

userStories:     ["*en tant que je veux importer un fichier JSON",
                  "*en tant que je veux coller/éditer du JSON à la main",
                  "*en tant que je veux exporter mes listes"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import type { MemoryImportFile } from "@/lib/memory/serialize-memories";
import { importMemories } from "@/lib/memory/actions";

/** Doit rester aligné sur next.config.ts → experimental.serverActions.bodySizeLimit */
const MAX_BYTES = 5 * 1024 * 1024; // 5 Mo

type Props = { exportJson: MemoryImportFile };

/** Estimation de la taille en octets (UTF-8) d'une string. */
function textByteSize(text: string): number {
  if (typeof TextEncoder !== "undefined") {
    return new TextEncoder().encode(text).length;
  }
  // Fallback navigateur (jamais utilisé en pratique)
  return new Blob([text]).size;
}

function formatMo(bytes: number): string {
  return `${(bytes / 1024 / 1024).toFixed(2)} Mo`;
}

export function MemoryImportExport({ exportJson }: Props) {
  const [pending, start] = React.useTransition();
  const fileRef = React.useRef<HTMLInputElement>(null);

  // Texte éditable (null = vide ; string = contenu du textarea)
  const [editorText, setEditorText] = React.useState<string>("");

  // Validation live : JSON parsable ?
  const editorValidation = React.useMemo(() => {
    const trimmed = editorText.trim();
    if (!trimmed) {
      return { status: "empty" as const, bytes: 0 };
    }
    const bytes = textByteSize(editorText);
    if (bytes > MAX_BYTES) {
      return { status: "too-large" as const, bytes };
    }
    try {
      JSON.parse(trimmed);
      return { status: "valid" as const, bytes };
    } catch {
      return { status: "invalid" as const, bytes };
    }
  }, [editorText]);

  /* ── Exporter : download ─────────────────────── */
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

  /* ── Exporter : charger dans l'éditeur ───────── */
  function loadEditor() {
    const pretty = JSON.stringify(exportJson, null, 2);
    setEditorText(pretty);
    toast.success("JSON chargé dans l'éditeur");
  }

  /* ── Importer : depuis un fichier ────────────── */
  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_BYTES) {
      toast.error(
        `Fichier trop volumineux (${formatMo(file.size)}). Maximum : ${formatMo(MAX_BYTES)}.`,
      );
      e.target.value = "";
      return;
    }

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
    reader.onerror = () => toast.error("Impossible de lire le fichier");
    reader.readAsText(file);
    e.target.value = "";
  }

  /* ── Importer : depuis le texte ──────────────── */
  function importFromText() {
    if (editorValidation.status !== "valid") return;
    let parsed: MemoryImportFile;
    try {
      parsed = JSON.parse(editorText) as MemoryImportFile;
    } catch {
      toast.error("JSON invalide");
      return;
    }
    start(async () => {
      const res = await importMemories(parsed);
      if (res.ok) {
        toast.success(`${res.imported} liste(s) importée(s)`);
        setEditorText("");
      } else {
        toast.error(res.error);
      }
    });
  }

  function clearEditor() {
    setEditorText("");
  }

  /* ── Badge de statut de l'éditeur ────────────── */
  function EditorStatus() {
    if (editorValidation.status === "empty") {
      return (
        <span className="text-xs text-muted-foreground">
          Éditeur vide — collez du JSON ou cliquez « Charger le JSON actuel »
        </span>
      );
    }
    if (editorValidation.status === "too-large") {
      return (
        <span className="text-xs text-rose-600">
          Trop volumineux : {formatMo(editorValidation.bytes)} (max{" "}
          {formatMo(MAX_BYTES)})
        </span>
      );
    }
    if (editorValidation.status === "invalid") {
      return (
        <span className="text-xs text-rose-600">
          JSON invalide ({formatMo(editorValidation.bytes)})
        </span>
      );
    }
    return (
      <span className="text-xs text-emerald-600">
        JSON valide ({formatMo(editorValidation.bytes)})
      </span>
    );
  }

  const canImportText =
    editorValidation.status === "valid" && !pending;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Import / Export JSON</CardTitle>
        <p className="text-xs text-muted-foreground">
          Format&nbsp;: <code>{"{ version: 1, items: [{ title, description, content }] }"}</code>
          &nbsp;— taille max {formatMo(MAX_BYTES)}.
        </p>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        {/* ── 1. Export ─────────────────────────── */}
        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">1. Exporter</h3>
          <p className="text-xs text-muted-foreground">
            {exportJson.count} liste{exportJson.count > 1 ? "s" : ""} active
            {exportJson.count > 1 ? "s" : ""} prête
            {exportJson.count > 1 ? "s" : ""} à l&apos;export.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={download}
            >
              Télécharger le fichier
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={loadEditor}
            >
              Charger dans l&apos;éditeur
            </Button>
          </div>
        </section>

        {/* ── 2. Import fichier ─────────────────── */}
        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">2. Importer un fichier</h3>
          <p className="text-xs text-muted-foreground">
            Sélectionnez un fichier <code>.json</code> exporté depuis cette
            app.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => fileRef.current?.click()}
            >
              {pending ? "Import…" : "Choisir un fichier"}
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={onFile}
            />
          </div>
        </section>

        {/* ── 3. Import texte ───────────────────── */}
        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">
            3. Importer du texte (éditable)
          </h3>
          <p className="text-xs text-muted-foreground">
            Collez votre JSON ci-dessous, ou cliquez « Charger dans l&apos;éditeur »
            pour partir du JSON actuel puis le modifier à la main.
          </p>
          <Textarea
            value={editorText}
            onChange={(e) => setEditorText(e.target.value)}
            placeholder={`{\n  "version": 1,\n  "items": [\n    {\n      "title": "Ma liste",\n      "description": null,\n      "content": { "items": [] }\n    }\n  ]\n}`}
            rows={12}
            spellCheck={false}
            className="font-mono text-xs"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <EditorStatus />
            <div className="flex gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearEditor}
                disabled={!editorText || pending}
              >
                Vider
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={!canImportText}
                onClick={importFromText}
              >
                {pending ? "Import…" : "Importer ce JSON"}
              </Button>
            </div>
          </div>
        </section>
      </CardContent>
    </Card>
  );
}