import { UI } from "@/lib/copy";
import type { Lang, SchemeMatch } from "@/lib/types";

export function SchemeList({ matches, lang, overlap }: { matches: SchemeMatch[]; lang: Lang; overlap: boolean }) {
  if (!matches.length) {
    return <p className="rounded-2xl border border-line bg-card p-4 text-lg">{UI.none[lang]}</p>;
  }
  const eligible = matches.filter((item) => item.status === "eligible");
  const conditional = matches.filter((item) => item.status === "conditional");
  return (
    <div className="space-y-4">
      {overlap ? <p className="rounded-2xl bg-ink px-4 py-3 text-sm leading-snug text-paper">{UI.nsap[lang]}</p> : null}
      <SchemeGroup title={UI.eligible[lang]} items={eligible} lang={lang} />
      <SchemeGroup title={UI.check[lang]} items={conditional} lang={lang} />
    </div>
  );
}

function SchemeGroup({ title, items, lang }: { title: string; items: SchemeMatch[]; lang: Lang }) {
  if (!items.length) return null;
  return (
    <section>
      <h2 className="text-sm font-bold uppercase tracking-wide text-clay">{title}</h2>
      <ul className="mt-2 space-y-3">
        {items.map((item) => (
          <li key={item.id} data-testid="scheme-card" className="rounded-3xl border border-line bg-card p-4 shadow-card">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-xl font-bold">{item.name}</h3>
              <span className="rounded-full bg-paper px-3 py-1 text-xs font-semibold">{item.status === "eligible" ? UI.eligible[lang] : UI.check[lang]}</span>
            </div>
            <p className="mt-1 text-sm font-medium text-leaf">{item.benefit}</p>
            <p className="mt-2 text-base leading-snug">{item.reason}</p>
            <p className="mt-3 text-xs font-bold uppercase tracking-wide text-muted">{UI.documents[lang]}</p>
            <ul className="mt-1 flex flex-wrap gap-2">
              {item.documents.map((doc) => (
                <li key={doc} className="rounded-full border border-line bg-paper px-3 py-1 text-sm">
                  {doc}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
