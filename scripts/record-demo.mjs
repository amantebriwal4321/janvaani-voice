import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";

const require = createRequire("/tmp/pw/package.json");
const { chromium } = require("playwright");

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const raw = path.join(root, "demo", "raw");
const base = process.env.BASE_URL || "http://127.0.0.1:3000";
const voice = process.env.EDGE_VOICE || "en-IN-NeerjaNeural";
const edgeTts = process.env.EDGE_TTS || "/home/ubuntu/.local/bin/edge-tts";

const SENTENCE =
  "My name is Lakshmi. I am a widow, age 62, from Mandya, Karnataka. Annual income forty thousand. I am a farm labourer. I do not own a pucca house. I have no LPG connection. Aadhaar ends with 4821.";

const lines = [
  "JanVaani is a voice front door for welfare schemes. A person speaks. The Common Service Centre gets a slip it can file from.",
  "No account and no API key. If a model key is missing, the screen says so, and a built in parser does the work.",
  "Speech recognition lives in the browser. This recording types the sentence, because the capture browser has no microphone. In Chrome, the same box fills from the mic button.",
  "Lakshmi is 62, a widow in Mandya. She gives her name, her age, an income of forty thousand, farm work, no pucca house, no gas, and the last four digits of Aadhaar.",
  "The parser fills what it heard. It asks only what she left out. Does she have a disability? She says no.",
  "The rules are local. Widow pension, a rural house, an LPG connection, and Karnataka Gruha Lakshmi. Hospital cover stays on the confirm pile, because the official list decides. She is a labourer, not a landholder, so PM KISAN stays off.",
  "It reads the application back and asks if it is right. She says yes.",
  "The slip has a reference, a masked Aadhaar, the schemes, the papers to carry, and a QR code. It prepares the visit. It is not a sanction. If the model key is empty, or the model is down, the parser and the rules still finish.",
];

mkdirSync(raw, { recursive: true });

function run(cmd, args) {
  execFileSync(cmd, args, { stdio: "inherit" });
}

function probe(file) {
  const out = execFileSync("ffprobe", [
    "-v", "error",
    "-show_entries", "format=duration",
    "-of", "csv=p=0",
    file,
  ], { encoding: "utf8" }).trim();
  return Number(out);
}

const gap = 0.28;
run("ffmpeg", ["-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", String(gap), "-ac", "1", "-ar", "24000", "-c:a", "libmp3lame", path.join(raw, "gap.mp3")]);

const durations = [];
for (let i = 0; i < lines.length; i += 1) {
  const src = path.join(raw, `line-${i}.mp3`);
  const norm = path.join(raw, `norm-${i}.mp3`);
  run(edgeTts, ["--voice", voice, "--text", lines[i], "--write-media", src]);
  run("ffmpeg", ["-y", "-i", src, "-ac", "1", "-ar", "24000", "-c:a", "libmp3lame", norm]);
  durations.push(probe(norm));
}

const list = path.join(raw, "audio.txt");
const parts = [];
durations.forEach((_, i) => {
  parts.push(`file 'norm-${i}.mp3'`);
  if (i < durations.length - 1) parts.push("file 'gap.mp3'");
});
writeFileSync(list, parts.join("\n"));
const voicePath = path.join(raw, "voice.mp3");
run("ffmpeg", ["-y", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", voicePath]);

let cursor = 0;
const cues = durations.map((dur, i) => {
  const start = cursor;
  const end = cursor + dur;
  cursor = end + (i < durations.length - 1 ? gap : 0);
  return { start, end, text: wrap(lines[i]) };
});
const srt = cues
  .map((cue, i) => `${i + 1}\n${stamp(cue.start)} --> ${stamp(cue.end)}\n${cue.text}\n`)
  .join("\n");
const srtPath = path.join(raw, "captions.srt");
writeFileSync(srtPath, srt);

const marks = [0];
for (let i = 0; i < durations.length - 1; i += 1) marks.push(marks[marks.length - 1] + durations[i] + gap);
const audioEnd = marks[marks.length - 1] + durations[durations.length - 1];

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1280, height: 720 },
  recordVideo: { dir: raw, size: { width: 1280, height: 720 } },
  acceptDownloads: true,
});
const page = await context.newPage();
await page.goto(base, { waitUntil: "networkidle" });
await page.getByTestId("start-speaking").waitFor();
const started = Date.now();
const until = async (seconds) => {
  const wait = seconds * 1000 - (Date.now() - started);
  if (wait > 40) await page.waitForTimeout(wait);
};
await until(marks[2]);
await page.getByTestId("start-speaking").click();
await page.getByTestId("llm-status").waitFor();
await page.getByTestId("transcript").waitFor();
await until(marks[3]);
await page.getByTestId("transcript").fill(SENTENCE);
await until(marks[4]);
await page.getByTestId("submit-transcript").click();
await page.getByTestId("question").waitFor();
const question = await page.getByTestId("question").innerText();
if (!/disab/i.test(question)) throw new Error(`Unexpected question: ${question}`);
await until(marks[4] + durations[4] * 0.62);
await page.getByTestId("transcript").fill("no");
await page.getByTestId("submit-transcript").click();
await page.locator("#schemes-panel").waitFor();
await page.locator("#schemes-panel").scrollIntoViewIfNeeded();
await until(marks[5] + durations[5] * 0.45);
const cards = page.getByTestId("scheme-card");
if (await cards.count() > 2) await cards.nth(2).scrollIntoViewIfNeeded();
await until(marks[6]);
await page.getByTestId("go-confirm").click();
await page.getByTestId("confirm-summary").waitFor();
await page.getByTestId("confirm-summary").scrollIntoViewIfNeeded();
await until(marks[6] + durations[6] * 0.72);
await page.getByTestId("say-yes").click();
await page.getByTestId("slip").waitFor();
const reference = await page.getByTestId("reference").innerText();
const slipText = await page.getByTestId("slip").innerText();
if (!/4821/.test(slipText)) throw new Error("Masked Aadhaar missing");
if (!/^JV/.test(reference)) throw new Error(`Bad reference ${reference}`);
await until(marks[7] + durations[7] * 0.35);
const downloadPromise = page.waitForEvent("download");
await page.getByTestId("download-pdf").click();
const download = await downloadPromise;
await download.saveAs(path.join(raw, "slip.pdf"));
await until(audioEnd + 0.6);

const video = page.video();
await context.close();
await browser.close();
const webm = await video.path();

const out = path.join(root, "demo", "janvaani-voice-demo.mp4");
const srtEsc = srtPath.replace(/\\/g, "\\\\").replace(/:/g, "\\:").replace(/'/g, "\\'");
run("ffmpeg", [
  "-y",
  "-i", webm,
  "-i", voicePath,
  "-vf", `scale=1280:720,setsar=1,subtitles='${srtEsc}':force_style='FontName=DejaVu Sans,FontSize=16,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,BorderStyle=3,Outline=1,Shadow=0,Alignment=2,MarginV=24'`,
  "-c:v", "libx264",
  "-pix_fmt", "yuv420p",
  "-r", "30",
  "-c:a", "aac",
  "-b:a", "160k",
  "-movflags", "+faststart",
  "-shortest",
  out,
]);

const seconds = probe(out);
console.log(JSON.stringify({ out, seconds, reference, webm }, null, 2));
if (seconds > 180) throw new Error(`Demo is ${seconds}s, over 3 minutes`);
rmSync(path.join(raw, "slip.pdf"));

function stamp(seconds) {
  const ms = Math.max(0, Math.round(seconds * 1000));
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const milli = ms % 1000;
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)},${String(milli).padStart(3, "0")}`;
}

function wrap(text) {
  const words = text.split(" ");
  const rows = [];
  let row = "";
  for (const word of words) {
    const next = row ? `${row} ${word}` : word;
    if (next.length > 68) {
      rows.push(row);
      row = word;
    } else row = next;
  }
  if (row) rows.push(row);
  return rows.join("\n");
}
