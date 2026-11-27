"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { SchemeList } from "@/components/scheme-list";
import { SlipView } from "@/components/slip-view";
import { StepBar } from "@/components/step-bar";
import { EXAMPLES, LANG_LABEL, QUESTIONS, UI, confirmAsk, readback } from "@/lib/copy";
import { interpretConfirm } from "@/lib/confirm";
import { extractField, extractProfile } from "@/lib/parser";
import { applyInferences, mergeProfiles, nextMissing } from "@/lib/profile";
import { makeReference } from "@/lib/reference";
import { hasNsapOverlap, matchSchemes } from "@/lib/schemes";
import { listen, speak, speechSupport, stopSpeaking } from "@/lib/speech";
import { detectScript, formatInr } from "@/lib/text";
import { LANGS, type FieldId, type Lang, type Profile, type SchemeMatch } from "@/lib/types";

type Mode = "capture" | "ask" | "schemes" | "confirm" | "slip";

const STEP: Record<Mode, number> = {
  capture: 0,
  ask: 1,
  schemes: 2,
  confirm: 3,
  slip: 4,
};

const KEY_OFF = "GROQ_API_KEY and GEMINI_API_KEY are not set. Extraction uses the built in parser.";

export function ApplyFlow() {
  const [lang, setLang] = useState<Lang>("en");
  const [mode, setMode] = useState<Mode>("capture");
  const [field, setField] = useState<FieldId | null>(null);
  const [profile, setProfile] = useState<Profile>({});
  const [schemes, setSchemes] = useState<SchemeMatch[]>([]);
  const [draft, setDraft] = useState("");
  const [heard, setHeard] = useState("");
  const [note, setNote] = useState("");
  const [listening, setListening] = useState(false);
  const [canListen, setCanListen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [llm, setLlm] = useState(false);
  const [llmMessage, setLlmMessage] = useState(KEY_OFF);
  const [reference, setReference] = useState("");
  const mic = useRef<{ stop: () => void } | null>(null);
  const finalText = useRef("");

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("lang");
    if (initial && (LANGS as readonly string[]).includes(initial)) setLang(initial as Lang);
    setCanListen(speechSupport().recognition);
    fetch("/api/extract")
      .then((response) => response.json())
      .then((body: { llm?: boolean; message?: string }) => {
        setLlm(Boolean(body.llm));
        if (body.message) setLlmMessage(body.message);
      })
      .catch(() => setLlmMessage(KEY_OFF));
    return () => {
      mic.current?.stop();
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  function stopMic() {
    mic.current?.stop();
    mic.current = null;
    setListening(false);
  }

  function chooseLang(next: Lang) {
    setLang(next);
    if (mode === "schemes" || mode === "confirm" || mode === "slip") {
      setSchemes(matchSchemes(profile, next));
    }
  }

  function reset() {
    stopMic();
    stopSpeaking();
    setMode("capture");
    setField(null);
    setProfile({});
    setSchemes([]);
    setDraft("");
    setHeard("");
    setNote("");
    setReference("");
  }

  function goAsk(next: Profile, useLang: Lang) {
    const missing = nextMissing(next);
    if (missing) {
      setField(missing);
      setMode("ask");
      setDraft("");
      setNote("");
      speak(QUESTIONS[missing][useLang], useLang);
      return;
    }
    setField(null);
    setSchemes(matchSchemes(next, useLang));
    setMode("schemes");
    setDraft("");
    setNote("");
  }

  async function onCapture(text: string) {
    const detected = detectScript(text);
    const useLang = detected ?? lang;
    if (detected) setLang(detected);
    let local = extractProfile(text);
    if (llm) {
      setBusy(true);
      try {
        const response = await fetch("/api/extract", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ transcript: text }),
          signal: AbortSignal.timeout(9000),
        });
        const body = (await response.json()) as {
          ok?: boolean;
          code?: string;
          message?: string;
          profile?: Partial<Profile>;
        };
        if (body.code === "KEY_NOT_SET") {
          setLlm(false);
          if (body.message) setLlmMessage(body.message);
        } else if (body.ok && body.profile) {
          local = mergeProfiles(local, body.profile);
        }
      } catch {
        setNote("");
      } finally {
        setBusy(false);
      }
    }
    const next = applyInferences(local);
    setProfile(next);
    setHeard(text);
    goAsk(next, useLang);
  }

  function onAnswer(text: string) {
    if (!field) return;
    const patch = extractField(field, text);
    if (!patch) {
      setNote(UI.missed[lang]);
      speak(UI.missed[lang], lang);
      return;
    }
    const next = applyInferences(mergeProfiles(profile, patch));
    setProfile(next);
    setHeard(text);
    goAsk(next, lang);
  }

  function onConfirm(text: string) {
    const read = interpretConfirm(text);
    if (read.accept) {
      const ref = reference || makeReference(profile);
      setReference(ref);
      setMode("slip");
      setDraft("");
      setNote("");
      return;
    }
    if (read.correction && hasPatch(read.patch)) {
      const next = applyInferences(mergeProfiles(profile, read.patch));
      setProfile(next);
      setSchemes(matchSchemes(next, lang));
      setDraft("");
      setNote("");
      speak(`${readback(next, lang)} ${confirmAsk(lang)}`, lang);
      return;
    }
    if (read.correction) {
      setNote(UI.changeWhat[lang]);
      speak(UI.changeWhat[lang], lang);
      return;
    }
    setNote(UI.notHeard[lang]);
  }

  function submit(text: string) {
    const value = text.trim();
    if (!value) {
      setNote(UI.empty[lang]);
      return;
    }
    setNote("");
    if (mode === "capture") void onCapture(value);
    else if (mode === "ask") onAnswer(value);
    else if (mode === "confirm") onConfirm(value);
  }

  function onForm(event: FormEvent) {
    event.preventDefault();
    stopMic();
    submit(draft);
  }

  function toggleMic() {
    if (listening) {
      stopMic();
      return;
    }
    finalText.current = "";
    const handle = listen(lang, {
      onPartial: (text) => setDraft(text),
      onFinal: (text) => {
        finalText.current = text;
        setDraft(text);
      },
      onError: () => setListening(false),
      onEnd: () => {
        setListening(false);
        const text = finalText.current.trim();
        finalText.current = "";
        if (text) submit(text);
      },
    });
    if (!handle) {
      setCanListen(false);
      return;
    }
    mic.current = handle;
    setListening(true);
    setNote("");
  }

  function goConfirm() {
    setMode("confirm");
    setDraft("");
    setNote("");
    speak(`${readback(profile, lang)} ${confirmAsk(lang)}`, lang);
  }

  const question = field ? QUESTIONS[field][lang] : "";
  const example = field ? EXAMPLES[field][lang] : "Mera naam Lakshmi hai, main vidhwa hoon, umar 62, Mandya se, saalana aay 40 hazaar";
  const prompt = mode === "confirm" ? `${readback(profile, lang)} ${confirmAsk(lang)}` : question;

  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col px-4 py-4 sm:px-6">
      <header className="no-print flex items-center justify-between gap-3">
        <Link href="/" className="text-lg font-bold">
          JanVaani
        </Link>
        <Link href="/" className="text-sm font-semibold text-muted">
          {UI.home[lang]}
        </Link>
      </header>
      <div className="no-print mt-3">
        <StepBar index={STEP[mode]} lang={lang} />
      </div>
      <p data-testid="llm-status" role="status" className="no-print mt-3 rounded-2xl border border-line bg-card px-4 py-2 text-sm leading-snug">
        {llmMessage}
      </p>
      <div className="no-print mt-3 flex flex-wrap gap-2" role="group" aria-label="Language">
        {LANGS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => chooseLang(item)}
            aria-pressed={item === lang}
            className={`min-h-11 rounded-full px-3 text-sm font-semibold ${
              item === lang ? "bg-ink text-paper" : "border border-line bg-card"
            }`}
          >
            {LANG_LABEL[item]}
          </button>
        ))}
      </div>

      {!canListen ? <p className="no-print mt-3 text-sm text-muted">{UI.noSpeech[lang]}</p> : null}

      {mode === "schemes" ? <h1 className="mt-4 text-3xl font-bold leading-tight">{UI.schemes[lang]}</h1> : null}

      {mode === "capture" || mode === "ask" || mode === "confirm" ? (
        <form onSubmit={onForm} className="no-print mt-4">
          {prompt ? (
            <h1 data-testid="question" className="text-3xl font-bold leading-tight">
              {prompt}
            </h1>
          ) : (
            <h1 className="text-3xl font-bold leading-tight">{UI.tapMic[lang]}</h1>
          )}
          <p className="mt-2 text-sm text-muted">
            {UI.exampleLead[lang]}: {example}
          </p>
          <div className="mt-4 flex items-center gap-4">
            <button
              type="button"
              data-testid="mic"
              onClick={toggleMic}
              disabled={!canListen}
              aria-pressed={listening}
              aria-label={listening ? UI.listening[lang] : UI.tapMic[lang]}
              className={`relative flex h-24 w-24 items-center justify-center rounded-full bg-clay text-white disabled:cursor-not-allowed disabled:bg-line disabled:text-muted ${
                listening ? "mic-live" : ""
              }`}
            >
              <MicIcon />
            </button>
            <p className="text-lg font-semibold">{listening ? UI.listening[lang] : UI.typeInstead[lang]}</p>
          </div>
          <label htmlFor="utterance" className="sr-only">
            {UI.typeInstead[lang]}
          </label>
          <textarea
            id="utterance"
            data-testid="transcript"
            value={draft}
            rows={3}
            placeholder={example}
            onChange={(event) => setDraft(event.target.value)}
            className="mt-3 w-full rounded-2xl border border-line bg-card px-4 py-3 text-lg"
          />
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="submit"
              data-testid="submit-transcript"
              disabled={busy}
              className="inline-flex min-h-14 items-center rounded-full bg-ink px-6 text-lg font-semibold text-paper disabled:opacity-60"
            >
              {busy ? UI.working[lang] : UI.useThis[lang]}
            </button>
            {prompt ? (
              <button type="button" onClick={() => speak(prompt, lang)} className="inline-flex min-h-14 items-center rounded-full border border-ink px-5 text-base font-semibold">
                {UI.replay[lang]}
              </button>
            ) : null}
            {mode === "confirm" ? (
              <button type="button" data-testid="say-yes" onClick={() => onConfirm("haan")} className="inline-flex min-h-14 items-center rounded-full bg-leaf px-5 text-base font-semibold text-white">
                {UI.yesSlip[lang]}
              </button>
            ) : null}
          </div>
          {note ? (
            <p role="status" className="mt-3 text-base font-semibold text-clay">
              {note}
            </p>
          ) : null}
        </form>
      ) : null}

      {heard && mode !== "capture" ? (
        <p className="no-print mt-4 text-sm text-muted">
          <span className="font-semibold text-ink">{UI.caught[lang]}: </span>
          {heard}
        </p>
      ) : null}

      {mode !== "capture" ? <Facts profile={profile} lang={lang} /> : null}

      {mode === "schemes" ? (
        <div id="schemes-panel" className="mt-4">
          <SchemeList matches={schemes} lang={lang} overlap={hasNsapOverlap(schemes)} />
          <button
            type="button"
            data-testid="go-confirm"
            onClick={goConfirm}
            className="no-print mt-4 inline-flex min-h-14 items-center rounded-full bg-clay px-6 text-lg font-semibold text-white hover:bg-claydeep"
          >
            {UI.readBack[lang]}
          </button>
        </div>
      ) : null}

      {mode === "confirm" ? (
        <section data-testid="confirm-summary" className="mt-4 rounded-3xl border border-line bg-card p-4">
          <h2 className="text-lg font-bold">{UI.yourDetails[lang]}</h2>
          <p className="mt-2 text-lg leading-snug">{readback(profile, lang)}</p>
        </section>
      ) : null}

      {mode === "slip" ? (
        <div className="mt-4">
          <SlipView profile={profile} matches={schemes} reference={reference} lang={lang} />
          <button type="button" onClick={reset} className="no-print mt-4 inline-flex min-h-12 items-center text-base font-semibold underline">
            {UI.another[lang]}
          </button>
        </div>
      ) : null}
      <p className="no-print mb-6 mt-6 text-xs leading-snug text-muted">{UI.disclaimer[lang]}</p>
    </main>
  );
}

function hasPatch(patch: Partial<Profile>): boolean {
  return Object.values(patch).some((value) => value !== undefined && value !== "");
}

function Facts({ profile, lang }: { profile: Profile; lang: Lang }) {
  const rows: [string, string][] = [];
  if (profile.name) rows.push([QUESTIONS.name[lang], profile.name]);
  if (profile.age !== undefined) rows.push([QUESTIONS.age[lang], String(profile.age)]);
  if (profile.gender) rows.push([QUESTIONS.gender[lang], profile.gender]);
  if (profile.district || profile.state) rows.push([QUESTIONS.district[lang], [profile.district, profile.state].filter(Boolean).join(", ")]);
  if (profile.annualIncome !== undefined) rows.push([QUESTIONS.annualIncome[lang], formatInr(profile.annualIncome)]);
  if (profile.occupation) rows.push([QUESTIONS.occupation[lang], profile.occupation]);
  if (!rows.length) return null;
  return (
    <dl data-testid="facts" className="mt-4 grid gap-2 sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <div key={label} className="rounded-2xl border border-line bg-card px-3 py-2">
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</dt>
          <dd className="text-base font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function MicIcon() {
  return (
    <svg width="36" height="36" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" stroke="none" />
      <path d="M6 11a6 6 0 0 0 12 0" strokeLinecap="round" />
      <path d="M12 17v4M8 21h8" strokeLinecap="round" />
    </svg>
  );
}
