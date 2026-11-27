import { LOCALE } from "./copy";
import type { Lang } from "./types";

type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechEvent) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type SpeechEvent = {
  resultIndex: number;
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
};

type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

export function speechSupport(): { recognition: boolean; synthesis: boolean } {
  if (typeof window === "undefined") return { recognition: false, synthesis: false };
  const host = window as SpeechWindow;
  return {
    recognition: Boolean(host.SpeechRecognition || host.webkitSpeechRecognition),
    synthesis: Boolean(window.speechSynthesis),
  };
}

export function speak(text: string, lang: Lang): void {
  if (typeof window === "undefined" || !window.speechSynthesis || !text.trim()) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = LOCALE[lang];
  utterance.rate = 0.96;
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
}

export function listen(
  lang: Lang,
  handlers: {
    onPartial: (text: string) => void;
    onFinal: (text: string) => void;
    onError: (message: string) => void;
    onEnd: () => void;
  },
): { stop: () => void } | null {
  if (typeof window === "undefined") return null;
  const host = window as SpeechWindow;
  const Ctor = host.SpeechRecognition || host.webkitSpeechRecognition;
  if (!Ctor) return null;
  const recognition = new Ctor();
  recognition.lang = LOCALE[lang];
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.onresult = (event) => {
    let finalText = "";
    let partial = "";
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const piece = event.results[i][0]?.transcript ?? "";
      if (event.results[i].isFinal) finalText += piece;
      else partial += piece;
    }
    if (partial) handlers.onPartial(partial);
    if (finalText.trim()) handlers.onFinal(finalText.trim());
  };
  recognition.onerror = (event) => {
    handlers.onError(event.error || "speech-error");
  };
  recognition.onend = () => handlers.onEnd();
  recognition.start();
  return {
    stop: () => {
      recognition.onend = null;
      recognition.stop();
    },
  };
}
