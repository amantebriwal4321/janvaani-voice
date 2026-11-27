import { UI } from "@/lib/copy";
import type { Lang } from "@/lib/types";

const KEYS = ["speak", "details", "schemes", "confirm", "slip"] as const;

export function StepBar({ index, lang }: { index: number; lang: Lang }) {
  return (
    <ol className="grid grid-cols-5 gap-1" aria-label="Progress">
      {KEYS.map((key, step) => {
        const state = step < index ? "done" : step === index ? "current" : "upcoming";
        return (
          <li key={key} className="min-w-0" aria-current={state === "current" ? "step" : undefined}>
            <div
              className={`flex h-1.5 overflow-hidden rounded-full ${
                state === "upcoming" ? "bg-line" : "bg-clay"
              }`}
            />
            <p
              className={`mt-1 truncate text-center text-xs font-semibold sm:text-sm ${
                state === "upcoming" ? "text-muted" : "text-ink"
              }`}
            >
              {UI[key][lang]}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
