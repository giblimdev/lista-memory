/*
path :           components/memory/MemoryCard.tsx
tag :            ["memory", "component", "card"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Carte d'affichage d'une liste. Titre, description,
                 compteur d'items, progression cochée, slot actions.
flow:            MemoryCard(props) → Link détail + actions
ecosystem:       Memory = ["title", "description", "saveMemory"]
relatedFiles:    ["@/components/ui/card", "@/lib/validations/memory"]
imports:         ["next/link", "@/components/ui/card", "@/components/ui/badge",
                  "@/lib/validations/memory"]
exports:         ["MemoryCard"]
useBy:           ["@/app/(app)/business/memory/page.tsx",
                  "@/app/(app)/business/memory/trash/page.tsx"]

userStories:     ["*en tant que je veux voir une carte de liste"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { MemoryContentInput } from "@/lib/validations/memory";

type Props = {
  id: string;
  title: string;
  description: string | null;
  saveMemory: unknown;
  actions?: React.ReactNode;
  href?: string;
};

export function MemoryCard({
  id,
  title,
  description,
  saveMemory,
  actions,
  href,
}: Props) {
  const content =
    saveMemory && typeof saveMemory === "object"
      ? (saveMemory as MemoryContentInput)
      : { items: [] };

  const total = content.items.length;
  const checked = content.items.filter((i) => i.checked).length;

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0">
        <div className="min-w-0">
          <CardTitle className="truncate text-base">
            <Link
              href={href ?? `/business/memory/${id}`}
              className="hover:underline"
            >
              {title}
            </Link>
          </CardTitle>
          {description ? (
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </CardHeader>
      <CardContent className="flex flex-wrap gap-1.5">
        <Badge variant="secondary" className="tabular-nums">
          {checked}/{total} cochés
        </Badge>
        {total > 0 && checked === total ? (
          <Badge variant="outline" className="text-emerald-600">
            Terminée
          </Badge>
        ) : null}
      </CardContent>
    </Card>
  );
}