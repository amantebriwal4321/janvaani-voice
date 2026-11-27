# JanVaani Voice

A citizen speaks in Hindi, Kannada, English, Tamil, or Telugu. JanVaani fills a welfare profile, asks only for what is missing, matches a short list of real schemes, reads the application back, and prints a CSC ready slip.

This is a Round 2 prototype for the Scaler x Wispr Flow "India Runs on Voice" hackathon. One flow, end to end. Not a full enrolment product. The slip prepares a visit to a Common Service Centre. It is not a government sanction.

Wispr Flow was used while building this round, for dictation during development. The running app does not call Wispr. Speech in the product is the browser Web Speech API, with a typed fallback when the mic is missing.

## Voice flow

1. Open the app and tap **Start speaking**.
2. Tap the mic, or type. Example: `Mera naam Lakshmi hai, main vidhwa hoon, umar 62, Mandya se, saalana aay 40 hazaar`.
3. The built in parser pulls name, age, gender, district, state, income, work, widow or disability, land, house, LPG, category, and the last four digits of Aadhaar. Number words work in Hindi, Kannada, Tamil, Telugu, and English (`chaalis hazaar`, `nalavattu saavira`, `forty thousand`).
4. If `GROQ_API_KEY` or `GEMINI_API_KEY` is set, `/api/extract` asks that model first. If the key is missing, or the call fails, the same screen says so and the built in parser finishes the job.
5. The app speaks the next missing question with `speechSynthesis`, one field at a time, in the selected language. Script detection switches to Hindi, Kannada, Tamil, or Telugu when the utterance is in that script.
6. A deterministic rules engine checks PM-KISAN, IGNWPS, IGNOAPS, IGNDPS, PMAY-G, Ayushman Bharat PM-JAY, PM Ujjwala, Karnataka Gruha Lakshmi, PM SVANidhi, and the central SC/ST pre and post matric scholarship. Each card says why it matched and which papers to carry.
7. The app reads the profile back and asks if it is right. `haan` confirms. `nahi, umar 63 hai` corrects and reads it again.
8. The CSC ready slip shows a reference, a masked Aadhaar (last 4 only), the schemes, the document list, and a QR code. Download or print the PDF in the browser. A full 12 digit Aadhaar is never stored.

## Run it

Docker, from a fresh clone, with no env file:

```bash
docker compose up
```

Then open http://localhost:3000

The home screen loads with zero secrets. The banner on the apply screen says the model keys are not set and names the parser that is doing the work.

Without Docker:

```bash
npm install
npm test
npm run build
npm start
```

Dev server: `npm run dev`.

## Optional env vars

Both are optional. Leave them empty.

- `GROQ_API_KEY`: Groq chat completions, model `llama-3.1-8b-instant`, as a better extractor.
- `GEMINI_API_KEY`: Gemini `gemini-2.0-flash` if Groq is unset or fails.

Pass them to Compose by exporting them in the shell before `docker compose up`. Empty values are normal. The core path never needs them: Web Speech, the parser, the rules, and the PDF all run without a key. Speech stays in the browser. Nothing is written to a database.

Copy `.env.example` if you want a local file. Do not commit real keys.

## Scheme data

The rules follow published central (and one Karnataka) designs. Amounts are the central share unless noted. States top up pensions, and the VLE still checks the official list.

- IGNWPS widow pension. Widow, age 40 to 79, poor household. https://nsap.nic.in
- IGNOAPS old age pension. Age 60 or older, poor household. Hidden while a widow under 80 is on IGNWPS. Central share Rs 200 a month from 60 to 79, Rs 500 from 80. https://nsap.nic.in
- IGNDPS disability pension. Disability, age 18 to 79, poor household. Eligible at about 80 percent, otherwise marked confirm at the counter. https://nsap.nic.in
- PM-KISAN. Landholding farmer, Rs 6,000 a year. Not for a landless labourer. https://pmkisan.gov.in
- PMAY-G. No pucca house, poor household. About Rs 1.20 lakh, or Rs 1.30 lakh in hill areas, if the Awaas list says so. https://pmayg.nic.in
- Ayushman Bharat PM-JAY. Age 70 and above is covered. Younger poor households are marked confirm, because the PM-JAY list decides. https://pmjay.gov.in
- PM Ujjwala. Woman, 18 or older, poor household, no LPG. https://www.pmuy.gov.in
- Karnataka Gruha Lakshmi. Karnataka woman who is a widow or the family head, poor household. Rs 2,000 a month if the ration card agrees. https://gruhalakshmi.karnataka.gov.in
- PM SVANidhi. Street vendor. Loan of Rs 10,000, then 20,000, then 50,000. Not a grant. https://pmsvanidhi.mohua.gov.in
- SC/ST scholarship. Student, SC or ST, family income at or below Rs 2,50,000 a year. https://scholarships.gov.in

"Poor household" in this prototype means the person said BPL, or yearly income is at or below Rs 1,00,000 and they did not say they are APL. That is a local proxy so the voice flow can finish. The slip tells the operator to match the ration card, SECC, or portal list.

NSAP pays one pension. If two match, the screen says so.

Districts covered are a working set of major districts, not all 700. If a place is missed, the app asks again. Say the district once more, in English spelling if needed.

## Project map

- `app/page.tsx` landing
- `app/apply/page.tsx` and `components/apply-flow.tsx` the spoken flow
- `lib/parser.ts`, `lib/numbers.ts`, `lib/places.ts` keyless extraction
- `lib/schemes.ts` rules
- `app/api/extract/route.ts` optional model
- `lib/pdf.ts` client side slip
- `tests/` parser and full typed path
- `docs/PITCH.md`, `docs/DEMO_SCRIPT.md`

## Deploy

The app is a Next.js project and deploys on Vercel with no extra config. Do not set the model keys unless you want the optional extractor. `npm run build` is the production build. Docker uses `output: "standalone"` only when `DOCKER_BUILD=1`.
