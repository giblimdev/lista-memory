/*
path :           components/memory/MemoryForm.tsx
tag :            ["memory", "component", "form", "create", "edit"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Formulaire de création/édition d'une liste. Éditeur d'items
                 dynamique (ajout, suppression, coche). Titre et description
                 sont des inputs standards.
flow:            MemoryForm(props) → inputs titre/description → éditeur items
                 → submit (createMemory | updateMemory)
ecosystem:       Memory = ["title", "description", "saveMemory"]
relatedFiles:    ["@/lib/validations/memory", "@/lib/memory/actions"]
imports:         ["react", "next/navigation", "@/components/ui/*",
                  "@/lib/validations/memory", "@/lib/memory/actions"]
exports:         ["MemoryForm"]
useBy:           ["@/app/(app)/business/memory/new/page.tsx",
                  "@/app/(app)/business/memory/[id]/edit/page.tsx"]

userStories:     ["*en tant que je veux créer une liste",
                  "*en tant que je veux éditer une liste"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { MemoryItemInput } from "@/lib/validations/memory";
import { createMemory, updateMemory } from "@/lib/memory/actions";

type CreateProps = { mode: "create" };
type EditProps = {
  mode: "edit";
  initial: {
    id: string;
    title: string;
    description: string | null;
    items: MemoryItemInput[];
  };
};

export function MemoryForm(props: CreateProps | EditProps) {
  const isEdit = props.mode === "edit";
  const initial = isEdit ? props.initial : null;

  const [title, setTitle] = React.useState(initial?.title ?? "");
  const [description, setDescription] = React.useState(
    initial?.description ?? "",
  );
  const [items, setItems] = React.useState<MemoryItemInput[]>(
    initial?.items ?? [],
  );
  const [newLabel, setNewLabel] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  function addItem() {
    const label = newLabel.trim();
    if (!label) return;
    setItems((prev) => [
      ...prev,
      { id: crypto.randomUUID(), label, checked: false },
    ]);
    setNewLabel("");
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((it) => it.id !== id));
  }

  function toggleItem(id: string) {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, checked: !it.checked } : it)),
    );
  }

async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
  setError(null);
  setSubmitting(true);

  const fd = new FormData();
  if (isEdit) fd.set("id", initial!.id);
  fd.set("title", title);
  fd.set("description", description);
  fd.set("content", JSON.stringify({ items }));

  try {
    const res = isEdit ? await updateMemory(fd) : await createMemory(fd);
    if (res && "ok" in res && !res.ok) {
      setError("Formulaire invalide — vérifie le titre.");
      setSubmitting(false);
      return;
    }
    // Succès : Next.js va rediriger automatiquement (redirect() côté serveur).
    // Rien à faire ici.
  } catch (err: unknown) {
    // Next.js utilise une exception spéciale pour les redirects.
    // On la laisse remonter (sinon le redirect ne marchera pas).
    const digest = (err as { digest?: string })?.digest;
    if (typeof digest === "string" && digest.startsWith("NEXT_REDIRECT")) {
      return;
    }
    console.error("[MemoryForm] submit failed", err);
    setError(
      err instanceof Error
        ? `${err.message}`
        : "Erreur inconnue — regarde la console serveur.",
    );
    setSubmitting(false);
  }
}
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Label htmlFor="title">Titre</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Courses du samedi"
          required
          maxLength={200}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="description">Description (optionnelle)</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Pour la semaine, magasin bio…"
          rows={2}
          maxLength={2000}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Articles ({items.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex gap-2">
            <Input
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addItem();
                }
              }}
              placeholder="Pain, Lait, Fromage…"
            />
            <Button type="button" onClick={addItem}>
              Ajouter
            </Button>
          </div>

          {items.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Aucun article. Ajoutez votre premier article ci-dessus.
            </p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {items.map((it) => (
                <li
                  key={it.id}
                  className="flex items-center gap-2 rounded-md border border-border/60 px-3 py-2 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={it.checked}
                    onChange={() => toggleItem(it.id)}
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
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeItem(it.id)}
                  >
                    Retirer
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {error ? (
        <p className="text-sm text-rose-600" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={submitting || !title.trim()}>
          {submitting
            ? "Enregistrement…"
            : isEdit
              ? "Enregistrer"
              : "Créer la liste"}
        </Button>
      </div>
    </form>
  );
}