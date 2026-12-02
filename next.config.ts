/*
path :           next.config.ts
tag :            ["next", "config", "serverActions", "sizeLimit", "turbopack"]
projectId:       <UltimateBaseApp>
type:            config
generic:         false

role:            Configuration Next.js. Conserve la config existante
                 (agentFeedback, cacheComponents, partialPrefetching,
                 turbopack, outputFileTracingExcludes) et relève la limite
                 de payload des server actions à 5 Mo pour permettre
                 l'enregistrement/import de listes JSON volumineuses
                 (saveMemory Json @db.JsonB).
flow:            next dev → applique experimental.serverActions.bodySizeLimit=5mb
ecosystem:       Memory = ["saveMemory", "title", "description"]
relatedFiles:    ["lib/memory/actions.ts",
                  "components/memory/MemoryImportExport.tsx"]
imports:         ["next"]
exports:         ["default nextConfig"]
useBy:           []

userStories:     ["*en tant qu'utilisateur je veux sauvegarder des listes volumineuses"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
    // Limite du payload des server actions. Par défaut : "1mb".
    // 5 Mo ≈ 100 000 à 200 000 items de liste → très large pour
    // une liste de courses. Le plafond Postgres JSONB est ~255 Mo/valeur,
    // donc côté DB on est très loin du mur.
    serverActions: {
      bodySizeLimit: "5mb",
    },
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  outputFileTracingExcludes: {
    "*": ["./data/backup/**", "./data/app/**"],
  },
};

export default nextConfig;