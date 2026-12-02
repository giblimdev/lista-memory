/*
path :           app/(app)/genesis/nav/NavEditor.tsx
tag :            ["genesis", "nav", "component", "client", "editor"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Éditeur visuel de la nav. Liste des modules éditables
                 (label, code, href, icône via dropdown visuel, items),
                 section "Routes disponibles" pour ajouter des pages à un
                 module, aperçu JSON, sauvegarde via saveNavAction.
flow:            state modules + routes → UI modules → boutons
                 Ajouter/Retirer/Éditer → saveNavAction
ecosystem:       NavEditor = ["nav.json", "nav.ts"]
relatedFiles:    ["@/app/(app)/genesis/nav/actions.ts",
                  "@/lib/genesis/nav-editor/icon-registry.ts",
                  "@/lib/genesis/nav-editor/icon-map.tsx",
                  "@/lib/genesis/nav-editor/types.ts"]
imports:         ["react", "sonner", "@/components/ui/*",
                  "@/app/(app)/genesis/nav/actions",
                  "@/lib/genesis/nav-editor/icon-registry",
                  "@/lib/genesis/nav-editor/icon-map",
                  "@/lib/genesis/nav-editor/types"]
exports:         ["NavEditor"]
useBy:           ["@/app/(app)/genesis/nav/page.tsx"]

userStories:     ["*en tant que développeur je veux éditer la nav visuellement",
                  "*en tant que développeur je veux voir les icônes dans le sélecteur"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { toast } from "sonner";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ICON_NAMES,
  type IconName,
} from "@/lib/genesis/nav-editor/icon-registry";
import { getIcon } from "@/lib/genesis/nav-editor/icon-map";
import type {
  EditableItem,
  EditableModule,
  ScannedRoute,
} from "@/lib/genesis/nav-editor/types";
import { saveNavAction } from "@/app/(app)/genesis/nav/actions";

type Props = {
  initialModules: EditableModule[];
  scannedRoutes: ScannedRoute[];
};

export function NavEditor({ initialModules, scannedRoutes }: Props) {
  const [modules, setModules] = React.useState<EditableModule[]>(
    initialModules.map((m) => ({
      ...m,
      items: m.items.map((it) => ({ ...it, included: true })),
    })),
  );
  const [pending, start] = React.useTransition();
  const [showPreview, setShowPreview] = React.useState(false);

  /* ── Helpers ─────────────────────────────────── */

  const includedHrefs = React.useMemo(() => {
    const set = new Set<string>();
    for (const m of modules) {
      for (const it of m.items) {
        if (it.included !== false) set.add(it.href);
      }
    }
    return set;
  }, [modules]);

  const availableRoutes = React.useMemo(
    () => scannedRoutes.filter((r) => !includedHrefs.has(r.route)),
    [scannedRoutes, includedHrefs],
  );

  /* ── Mutations modules ───────────────────────── */

  function updateModule(id: string, patch: Partial<EditableModule>) {
    setModules((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    );
  }

  function updateItem(
    moduleId: string,
    href: string,
    patch: Partial<EditableItem>,
  ) {
    setModules((prev) =>
      prev.map((m) =>
        m.id === moduleId
          ? {
              ...m,
              items: m.items.map((it) =>
                it.href === href ? { ...it, ...patch } : it,
              ),
            }
          : m,
      ),
    );
  }

  function removeItem(moduleId: string, href: string) {
    setModules((prev) =>
      prev.map((m) =>
        m.id === moduleId
          ? { ...m, items: m.items.filter((it) => it.href !== href) }
          : m,
      ),
    );
  }

  function addRouteToModule(route: ScannedRoute, moduleId: string) {
    const label =
      route.route === "/"
        ? "Accueil"
        : (route.route.split("/").filter(Boolean).slice(-1)[0] ?? route.route);
    const newItem: EditableItem = {
      label: label.charAt(0).toUpperCase() + label.slice(1),
      href: route.route,
      icon: "FileText",
      status: "ready",
      included: true,
    };
    setModules((prev) =>
      prev.map((m) =>
        m.id === moduleId ? { ...m, items: [...m.items, newItem] } : m,
      ),
    );
    toast.success(`Ajouté à ${moduleId} : ${route.route}`);
  }

  function createModule() {
    const id = `module-${Date.now()}`;
    const newModule: EditableModule = {
      id,
      code: "·",
      label: "Nouveau module",
      href: "/",
      icon: "Briefcase",
      accent: "text-slate-600 dark:text-slate-400",
      items: [],
    };
    setModules((prev) => [...prev, newModule]);
    toast.success("Module ajouté — complétez ses champs");
  }

  function removeModule(id: string) {
    if (!confirm("Supprimer ce module et tous ses items ?")) return;
    setModules((prev) => prev.filter((m) => m.id !== id));
  }

  /* ── Aperçu + Sauvegarde ─────────────────────── */

  const previewJson = React.useMemo(
    () =>
      JSON.stringify(
        modules.map((m) => ({
          ...m,
          items: m.items
            .filter((it) => it.included !== false)
            .map(({ included: _ignored, ...rest }) => rest),
        })),
        null,
        2,
      ),
    [modules],
  );

  function handleSave() {
    start(async () => {
      const res = await saveNavAction(modules);
      if (res.ok) {
        toast.success(
          "Fichiers écrits : nav.json + nav.ts (backup .bak conservé)",
        );
      } else {
        toast.error(res.error);
      }
    });
  }

  /* ── Rendu ───────────────────────────────────── */

  return (
    <div className="flex flex-col gap-6">
      {/* Barre d'actions */}
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-2 pt-6">
          <div className="flex flex-wrap gap-2 text-sm">
            <Badge variant="secondary">{modules.length} modules</Badge>
            <Badge variant="secondary">
              {includedHrefs.size} items sélectionnés
            </Badge>
            <Badge variant="outline">
              {availableRoutes.length} routes disponibles
            </Badge>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={createModule}
            >
              + Nouveau module
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowPreview((v) => !v)}
            >
              {showPreview ? "Masquer l'aperçu" : "Aperçu JSON"}
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleSave}
              disabled={pending}
            >
              {pending ? "Sauvegarde…" : "Sauvegarder les fichiers"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Aperçu */}
      {showPreview ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Aperçu data/nav.json
            </CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="max-h-96 overflow-auto rounded-md border border-border/60 bg-muted/40 p-3 font-mono text-xs">
              {previewJson}
            </pre>
          </CardContent>
        </Card>
      ) : null}

      {/* Modules */}
      {modules.map((m) => (
        <Card key={m.id}>
          <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0">
            <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
              <Field label="Label">
                <Input
                  value={m.label}
                  onChange={(e) =>
                    updateModule(m.id, { label: e.target.value })
                  }
                />
              </Field>
              <Field label="Href">
                <Input
                  value={m.href}
                  onChange={(e) =>
                    updateModule(m.id, { href: e.target.value })
                  }
                />
              </Field>
              <Field label="Code">
                <Input
                  value={m.code}
                  onChange={(e) => updateModule(m.id, { code: e.target.value })}
                />
              </Field>
              <Field label="Icône">
                <IconDropdown
                  value={m.icon}
                  onChange={(icon) => updateModule(m.id, { icon })}
                />
              </Field>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeModule(m.id)}
            >
              Supprimer
            </Button>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {m.items.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Aucun item dans ce module. Ajoutez-en depuis la section
                «&nbsp;Routes disponibles&nbsp;» ci-dessous.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {m.items.map((it) => (
                  <div
                    key={it.href}
                    className="grid grid-cols-1 items-center gap-2 rounded-md border border-border/60 p-2 sm:grid-cols-[auto_1fr_1fr_auto]"
                  >
                    <input
                      type="checkbox"
                      checked={it.included !== false}
                      onChange={(e) =>
                        updateItem(m.id, it.href, {
                          included: e.target.checked,
                        })
                      }
                      className="h-4 w-4"
                    />
                    <div className="flex flex-col gap-1">
                      <Input
                        value={it.label}
                        onChange={(e) =>
                          updateItem(m.id, it.href, {
                            label: e.target.value,
                          })
                        }
                        placeholder="Label"
                      />
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {it.href}
                      </span>
                    </div>
                    <IconDropdown
                      value={it.icon}
                      onChange={(icon) =>
                        updateItem(m.id, it.href, { icon })
                      }
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeItem(m.id, it.href)}
                    >
                      Retirer
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ))}

      {/* Routes disponibles */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Routes disponibles ({availableRoutes.length})
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Ces pages existent dans <code>app/</code> mais ne sont pas
            présentes dans la nav actuelle.
          </p>
        </CardHeader>
        <CardContent>
          {availableRoutes.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Toutes les pages sont déjà présentes dans la nav. 🎉
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {availableRoutes.map((r) => (
                <div
                  key={r.route}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border/60 p-2 text-sm"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-xs">{r.route}</div>
                    <div className="truncate text-[10px] text-muted-foreground">
                      {r.fsPath}
                      {r.isDynamic ? " · dynamique" : ""}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <select
                      className="rounded-md border border-border bg-background px-2 py-1 text-xs"
                      onChange={(e) => {
                        if (e.target.value) {
                          addRouteToModule(r, e.target.value);
                          e.target.value = "";
                        }
                      }}
                      defaultValue=""
                    >
                      <option value="" disabled>
                        Ajouter à…
                      </option>
                      {modules.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/* ── Sous-composants ─────────────────────────── */

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <Label className="text-xs">{label}</Label>
      {children}
    </div>
  );
}

/**
 * Dropdown d'icônes avec aperçu visuel (SVG + nom).
 * Remplace un <select> natif : les <option> HTML ne peuvent pas contenir
 * de SVG de manière fiable cross-browser.
 */
function IconDropdown({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: IconName) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  // Ferme au clic extérieur ou sur Escape
  React.useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const Current = getIcon(value);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 rounded-md border border-border bg-background px-2 py-1.5 text-sm hover:bg-muted"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Current className="h-4 w-4 shrink-0 text-muted-foreground" />
          <span className="truncate">{value}</span>
        </span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
      </button>

      {open ? (
        <div
          className="absolute z-50 mt-1 max-h-72 w-64 overflow-auto rounded-md border border-border bg-popover p-1 shadow-md"
          role="listbox"
        >
          <div className="grid grid-cols-1 gap-0.5">
            {ICON_NAMES.map((name) => {
              const Icon = getIcon(name);
              const active = name === value;
              return (
                <button
                  key={name}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(name);
                    setOpen(false);
                  }}
                  className={
                    "flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm transition-colors " +
                    (active
                      ? "bg-accent text-accent-foreground"
                      : "hover:bg-muted")
                  }
                >
                  <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="truncate">{name}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}