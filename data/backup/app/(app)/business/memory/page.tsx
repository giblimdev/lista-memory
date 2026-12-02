import React from 'react'

function page() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-emerald-50 to-white text-slate-800">
      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-12 text-center">
        <span className="inline-block bg-emerald-100 text-emerald-700 text-xs font-semibold px-3 py-1 rounded-full mb-4">
          🛒 Application de liste de courses
        </span>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
          Vos courses, <span className="text-emerald-600">simplement.</span>
        </h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          Créez, organisez et retrouvez vos listes de courses en un clin d&apos;œil.
          Chaque liste est sauvegardée automatiquement dans votre espace personnel,
          accessible à tout moment, depuis n&apos;importe quel appareil.
        </p>
      </section>

      {/* Fonctionnalités */}
      <section className="max-w-5xl mx-auto px-6 py-12">
        <h2 className="text-2xl font-bold text-center mb-10">Pourquoi utiliser cette app ?</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <Feature
            icon="⚡"
            title="Rapide & intuitif"
            text="Ajoutez un article en une ligne, cochez-le d'un tap, réorganisez votre liste sans effort."
          />
          <Feature
            icon="💾"
            title="Sauvegarde automatique"
            text="Chaque modification est enregistrée côté serveur. Rechargez la page, rien n'est perdu."
          />
          <Feature
            icon="🔑"
            title="Stockage clé/valeur"
            text="La liste est stockée sous forme de tableau clé/valeur (JSONB), ce qui rend la structure souple et évolutive."
          />
          <Feature
            icon="📦"
            title="Multi-listes"
            text="Plusieurs listes possibles : hebdomadaire, fête, bricolage… chacune gardée séparément."
          />
          <Feature
            icon="🔒"
            title="Privé par défaut"
            text="Chaque mémoire est liée à son auteur. Vos listes restent les vôtres."
          />
          <Feature
            icon="📱"
            title="Responsive"
            text="Interface pensée mobile d'abord : parfaite en magasin, sur tablette ou sur desktop."
          />
        </div>
      </section>

      {/* Comment ça marche */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <h2 className="text-2xl font-bold text-center mb-10">Comment ça marche</h2>
        <ol className="space-y-6">
          <Step n="1" title="Créez votre liste">
            Un champ unique : tapez le nom d&apos;un article, appuyez sur Entrée. C&apos;est ajouté.
          </Step>
          <Step n="2" title="Sauvegarde en mémoire">
            La liste est stockée dans une <code className="bg-slate-100 px-1.5 py-0.5 rounded text-sm">Memory</code>{' '}
            sous forme de tableau <code className="bg-slate-100 px-1.5 py-0.5 rounded text-sm">[&#123; id, label, checked &#125;]</code>{' '}
            dans un champ JSONB.
          </Step>
          <Step n="3" title="Retrouvez-la plus tard">
            À la reconnexion, vos mémoires sont chargées automatiquement. Vous reprenez exactement où vous en étiez.
          </Step>
        </ol>
      </section>

      {/* Schéma technique */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <div className="bg-slate-900 text-slate-100 rounded-2xl p-6 overflow-x-auto">
          <p className="text-sm text-slate-400 mb-3">Modèle de données (Prisma)</p>
          <pre className="text-xs md:text-sm leading-relaxed">
{`model Memory {
  id          String    @id @default(cuid())
  saveMemory  Json?     @db.JsonB      // tableau clé/valeur
  authorId    String?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  deletedAt   DateTime?
  author      User?     @relation(...)
}`}
          </pre>
          <p className="mt-4 text-xs text-slate-400">
            Exemple de <code className="bg-slate-800 px-1 rounded">saveMemory</code> :
          </p>
          <pre className="mt-2 text-xs md:text-sm text-emerald-300">
{`[
  { "id": "a1", "label": "Pain",     "qty": 1, "checked": false },
  { "id": "a2", "label": "Lait",     "qty": 2, "checked": true  },
  { "id": "a3", "label": "Fromage",  "qty": 1, "checked": false }
]`}
          </pre>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-6 py-16 text-center">
        <h2 className="text-2xl md:text-3xl font-bold mb-4">Prêt à simplifier vos courses ?</h2>
        <p className="text-slate-600 mb-8">
          Ouvrez l&apos;application, créez votre première liste et laissez la sauvegarde faire le reste.
        </p>
        <a
          href="/courses"
          className="inline-block bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-8 py-3 rounded-xl transition"
        >
          Commencer ma liste →
        </a>
      </section>

      <footer className="text-center text-sm text-slate-400 pb-10">
        Fait avec ❤️ — vos listes, vos données.
      </footer>
    </main>
  )
}

export default page

/* ---------- Petits composants ---------- */

function Feature({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition">
      <div className="text-2xl mb-2">{icon}</div>
      <h3 className="font-semibold mb-1">{title}</h3>
      <p className="text-sm text-slate-600">{text}</p>
    </div>
  )
}

function Step({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-4">
      <div className="shrink-0 w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold">
        {n}
      </div>
      <div>
        <h3 className="font-semibold">{title}</h3>
        <p className="text-slate-600 text-sm">{children}</p>
      </div>
    </li>
  )
}