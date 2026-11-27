import { sanitizeModelProfile } from "@/lib/profile";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const SYSTEM = `You extract a citizen profile for Indian welfare scheme matching.
Return only JSON with these keys:
name (string or null), age (number or null), gender ("female"|"male"|"other"|null),
state (string or null), district (string or null), annualIncome (number, INR per year, or null),
occupation (string or null), isWidow (boolean or null), isDisabled (boolean or null),
disabilityPercent (number or null), isFarmer (boolean or null), landAcres (number or null),
isStreetVendor (boolean or null), isStudent (boolean or null), category ("SC"|"ST"|"OBC"|"GEN"|null),
hasHouse (boolean or null), hasLpg (boolean or null), isBpl (boolean or null),
aadhaarLast4 (exactly 4 digits or null), isWomanHead (boolean or null).
Use null when the transcript does not say it. Do not invent. "40 hazaar" or "40 thousand" means 40000.
"chaalis hazaar" means 40000. Monthly income must be multiplied by 12.
A widow is female. If a 12 digit Aadhaar appears, return only the last 4 digits in aadhaarLast4.
Farm labourer is not a landholding farmer.`;

function readKey(name: string): string | undefined {
  const value = process.env[name];
  if (!value || !value.trim()) return undefined;
  return value.trim();
}

export function GET() {
  const groq = Boolean(readKey("GROQ_API_KEY"));
  const gemini = Boolean(readKey("GEMINI_API_KEY"));
  if (!groq && !gemini) {
    return Response.json({
      llm: false,
      provider: null,
      code: "KEY_NOT_SET",
      message: "GROQ_API_KEY and GEMINI_API_KEY are not set. Extraction uses the built in parser.",
    });
  }
  return Response.json({
    llm: true,
    provider: groq ? "groq" : "gemini",
    code: "KEY_SET",
    message: "A model key is set. JanVaani will try it, then fall back to the built in parser.",
  });
}

export async function POST(request: Request) {
  const groq = readKey("GROQ_API_KEY");
  const gemini = readKey("GEMINI_API_KEY");
  if (!groq && !gemini) {
    return Response.json({
      ok: false,
      code: "KEY_NOT_SET",
      message: "GROQ_API_KEY and GEMINI_API_KEY are not set. Extraction uses the built in parser.",
    });
  }

  let transcript = "";
  try {
    const body = (await request.json()) as { transcript?: unknown };
    transcript = typeof body.transcript === "string" ? body.transcript.slice(0, 4000) : "";
  } catch {
    return Response.json({ ok: false, code: "BAD_REQUEST", message: "Send a transcript string." }, { status: 400 });
  }
  if (!transcript.trim()) {
    return Response.json({ ok: false, code: "BAD_REQUEST", message: "Transcript is empty." }, { status: 400 });
  }

  const errors: string[] = [];
  if (groq) {
    const parsed = await askGroq(groq, transcript, errors);
    if (parsed) return Response.json({ ok: true, provider: "groq", profile: parsed });
  }
  if (gemini) {
    const parsed = await askGemini(gemini, transcript, errors);
    if (parsed) return Response.json({ ok: true, provider: "gemini", profile: parsed });
  }
  return Response.json({
    ok: false,
    code: "LLM_ERROR",
    message: "The model call failed. Using the built in parser.",
    detail: errors[0] ?? "unknown",
  });
}

async function askGroq(key: string, transcript: string, errors: string[]): Promise<ReturnType<typeof sanitizeModelProfile>> {
  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      signal: AbortSignal.timeout(12000),
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        temperature: 0,
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: transcript },
        ],
      }),
    });
    if (!response.ok) {
      errors.push(`groq ${response.status}`);
      return null;
    }
    const payload = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    return sanitizeModelProfile(parseJson(payload.choices?.[0]?.message?.content ?? ""));
  } catch (error) {
    errors.push(error instanceof Error ? error.message : "groq failed");
    return null;
  }
}

async function askGemini(key: string, transcript: string, errors: string[]): Promise<ReturnType<typeof sanitizeModelProfile>> {
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`;
    const response = await fetch(url, {
      method: "POST",
      signal: AbortSignal.timeout(12000),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `${SYSTEM}\n\nTranscript:\n${transcript}` }] }],
        generationConfig: { temperature: 0 },
      }),
    });
    if (!response.ok) {
      errors.push(`gemini ${response.status}`);
      return null;
    }
    const payload = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("\n") ?? "";
    return sanitizeModelProfile(parseJson(text));
  } catch (error) {
    errors.push(error instanceof Error ? error.message : "gemini failed");
    return null;
  }
}

function parseJson(raw: string): unknown {
  const trimmed = raw.trim().replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "");
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start < 0 || end < start) return null;
  try {
    return JSON.parse(trimmed.slice(start, end + 1));
  } catch {
    return null;
  }
}
