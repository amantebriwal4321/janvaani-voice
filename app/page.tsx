import Link from "next/link";
import { LANGS, type Lang } from "@/lib/types";

const LANG_LABEL: Record<Lang, string> = {
  en: "English",
  hi: "हिन्दी",
  kn: "ಕನ್ನಡ",
  ta: "தமிழ்",
  te: "తెలుగు",
};

const STEPS = [
  { n: "1", title: "You talk", body: "One sentence. Name, age, place, income, whatever you already know." },
  { n: "2", title: "It asks the gaps", body: "Only the missing facts, one at a time, spoken back in your language." },
  { n: "3", title: "Slip for the VLE", body: "Eligible schemes, the reason, the papers to carry, a QR and a reference." },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-6xl flex-col px-4 py-4 sm:px-6">
      <header className="flex items-center justify-between gap-3">
        <div className="text-lg font-bold tracking-tight">JanVaani</div>
        <p className="text-sm font-medium text-muted">Public infrastructure, by voice</p>
      </header>

      <section className="mt-4 grid flex-1 items-center gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-clay">India runs on voice</p>
          <h1 className="mt-2 max-w-xl text-4xl font-bold leading-tight sm:text-5xl">
            Speak the form. Walk out with a slip.
          </h1>
          <p className="mt-3 max-w-xl text-lg leading-snug text-ink">
            बोलिए, फॉर्म भर जाएगा. A widow in Mandya should not have to decode ten portals. She says her name, her age, her place and her income. JanVaani asks only what is missing, matches real schemes, and prints a slip the CSC operator can file from.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              href="/apply"
              data-testid="start-speaking"
              className="inline-flex min-h-14 items-center justify-center rounded-full bg-clay px-7 text-lg font-semibold text-white hover:bg-claydeep"
            >
              Start speaking
            </Link>
            <p className="text-sm text-muted">Hindi, Kannada, English, Tamil, Telugu.</p>
          </div>
          <ul className="mt-4 flex flex-wrap gap-2">
            {LANGS.map((lang) => (
              <li key={lang}>
                <Link
                  href={`/apply?lang=${lang}`}
                  className="inline-flex min-h-11 items-center rounded-full border border-line bg-card px-4 text-sm font-semibold"
                >
                  {LANG_LABEL[lang]}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <blockquote className="rounded-3xl border border-line bg-card p-5 shadow-card">
            <p className="text-sm font-semibold text-clay">Try this sentence</p>
            <p className="mt-2 text-lg leading-snug">
              Mera naam Lakshmi hai, main vidhwa hoon, umar 62, Mandya se, saalana aay 40 hazaar.
            </p>
          </blockquote>
          <ol className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1">
            {STEPS.map((step) => (
              <li key={step.n} className="flex gap-3 rounded-2xl border border-line bg-card px-4 py-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-bold text-paper">
                  {step.n}
                </span>
                <span>
                  <span className="block font-semibold">{step.title}</span>
                  <span className="block text-sm leading-snug text-muted">{step.body}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <footer className="mt-4 border-t border-line pt-3 text-sm leading-snug text-muted">
        <p data-testid="key-note">
          No API key is required. GROQ_API_KEY and GEMINI_API_KEY are optional. If they are not set, extraction stays on the built in parser. Speech recognition and the spoken reply use this browser. The slip is a preparation for the Common Service Centre, not a government sanction.
        </p>
      </footer>
    </main>
  );
}
