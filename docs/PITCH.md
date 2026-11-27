# JanVaani Voice

A spoken front door for welfare schemes, built for the counter at a Common Service Centre.

## 1. Problem and solution

The person with the problem is not short of schemes. She is short of a way to say who she is, once, in her own language, and leave with a short list of what she can actually apply for.

Take Lakshmi in Mandya. She is 62, a widow, a farm labourer, yearly income about Rs 40,000, no pucca house, no LPG. On paper she may qualify for a widow pension, a rural house, a gas connection, Karnataka's Gruha Lakshmi payment, and a hospital cover that still has to be checked on the official list. Today that discovery is a pile of portals, a paper form, and a conversation in which the Village Level Entrepreneur (VLE) types while she waits. The words she already knows (name, age, widow, Mandya, forty thousand) get translated into fields by someone else, often in a language she does not read fluently.

This is frequent. The National Social Assistance Programme portal lists 2.97 crore NSAP beneficiaries: 2.21 crore on old age pension (IGNOAPS), 67.8 lakh on widow pension (IGNWPS), and 8.3 lakh on disability pension (IGNDPS). State schemes add another 1.38 crore people on that same dashboard. PM-KISAN had reached more than 11 crore farmers by 31 October 2024. Ayushman Bharat had issued over 41 crore cards by July 2025. Ujjwala had released over 10.33 crore LPG connections. These are not niche forms. They are the weekly work of a CSC.

JanVaani Voice takes one narrow job and finishes it by speech. The citizen taps one mic button, or types if the browser has no recognition. A keyless parser reads the sentence in Hindi, Kannada, English, Tamil, or Telugu, including number words such as "chaalis hazaar" and "nalavattu saavira". The app then speaks only the missing questions, one at a time. A TypeScript rules engine matches about ten real schemes and says, in plain words, why each one matched and which papers to carry. The app reads the profile back. "Haan" confirms. "Nahi, umar 63 hai" corrects it. The last step is a CSC ready slip: reference number, Aadhaar masked to the last four digits, schemes, document checklist, and a QR code. The VLE still files on the real portal. JanVaani does not pretend to sanction anything.

Voice is the better interface here because the hard part is not search. The hard part is getting a messy spoken introduction into a complete, checkable profile without a long form. People already explain their case out loud at the counter. The prototype makes that explanation the application.

## 2. Who it is for

Primary user: a citizen at a CSC or gram panchayat who is more comfortable speaking than filling a web form. First slice: women applying for widow pension, old age pension, Gruha Lakshmi, Ujjwala, or a house, in Kannada, Hindi, or Tamil districts. The same flow also covers a small farmer, a street vendor, a student, and a person with a disability, because those facts fall out of the same sentence.

Second user: the VLE. India has a network of 5.4 lakh VLEs, of which 4.35 lakh sit in gram panchayats. They already translate speech into portal fields. A slip that arrives with the facts, the likely schemes, and the document list cuts the interview down to checking originals and submitting. JanVaani is a tool for that desk, not a consumer app that replaces the centre.

How many people could this matter to? Use the public counts, not a made up TAM.

NSAP alone is 2.97 crore current beneficiaries, and that is the stock, not the flow of new applicants and rejections. Widow pension at 67.8 lakh people is the closest single scheme to the demo. Add state pension rolls (1.38 crore on the NSAP dashboard's state funded line) and the queue at the counter is larger than the central list. PM-KISAN's 11 crore farmers, Ujjwala's 10.33 crore connections, and Ayushman Bharat's 41 crore cards show that scheme discovery is a mass behaviour, not a pilot niche. A product that only ever helped new widow pension applicants in three districts would still sit on top of a national pattern: the same five questions, asked crores of times.

Two constraints make voice more useful than another website. Rural literacy in 2023-24 was 77.50 percent for people aged seven and above, up from 67.77 percent in 2011, with rural female literacy at 70.4 percent (written reply in the Lok Sabha by the Minister of State for Education, reported 11 December 2024). A large minority still cannot comfortably read a portal, and many who can read still do not want to fight ten different forms. Connectivity is no longer the old story: by March 2024 India had 398.35 million rural internet subscribers, and by April 2024 about 95.15 percent of villages had 3G or 4G. The CSC is often the place where that connection is actually used. JanVaani assumes a phone or a centre desktop with Chrome, not a smartphone in every kitchen. That matches how these schemes are filed today.

A realistic first population is not "all of India". It is the footfall of CSCs and SHG meetings in two or three districts. Mandya, Tumakuru, and one Hindi district such as Lucknow are enough to hear whether the questions feel natural. If a centre sees 30 scheme conversations a day, 50 centres is about 1,500 conversations a day. That is a real pilot. It is also small enough to sit with VLEs and fix the phrases the parser misses.

## 3. What it depends on

The core path depends on almost nothing that can send a bill.

Speech in: the Web Speech API in the browser (`webkitSpeechRecognition` / `SpeechRecognition`), with locales `hi-IN`, `kn-IN`, `en-IN`, `ta-IN`, and `te-IN`. Chrome and Edge implement this. Firefox and a headless browser often do not. The typed box is the same function, not a demo mode. If recognition is missing, the screen says so and the flow continues.

Speech out: `speechSynthesis` in the user's language, for the next question and the readback. If the browser blocks audio, the question is already on screen in large type, and a "say it again" button retries after a click.

Understanding: a deterministic parser and a rules file in this repo. No model, no network, no key. Income words, widow and disability phrasing, district names, and yes or no answers are handled in code. The rules for the ten schemes are ordinary TypeScript. They do not call a government API, because those APIs are not ours to wrap in a hackathon prototype, and because a wrong live submission would be worse than a paper slip.

Optional model: if `GROQ_API_KEY` or `GEMINI_API_KEY` is present, the server asks Groq (`llama-3.1-8b-instant`) or Gemini (`gemini-2.0-flash`) to extract the same JSON. The screen says when a key is missing, in those words. If the key is set and the call fails, times out, or returns junk, the built in parser is what the user sees. The model never decides eligibility. That stays in the rules, so a fluent hallucination cannot invent a pension.

PDF and QR: generated in the browser with jsPDF and a QR code. The payload carries the reference, place, last four digits, and scheme ids. It does not carry a full Aadhaar. If someone speaks 12 digits, only the last four are kept.

What happens if the paid pieces get costly or go away:

- Groq or Gemini pricing jumps, or the key is revoked. Nothing in the main flow breaks. The banner already describes the keyless parser. Turn the env vars off.
- Web Speech is restricted or starts charging. Typing still completes every step. A centre can also paste a line dictated into any other tool.
- `speechSynthesis` voices for Kannada or Tamil are thin on a given laptop. The text of the question is the product. Audio is help, not a gate.
- A scheme's amount or age band changes. Edit one function in `lib/schemes.ts`. There is no prompt to retune and no vendor to migrate.
- The CSC portal itself changes. JanVaani never posted to it. The slip is a checklist for the human who does.

The dependency we accept on purpose is a modern browser at the centre. That is already how VLEs work. We do not take a dependency on a voice startup, a GPU, or a per minute API to finish the job.

## 4. Launch plan

Start where the conversation already happens. Do not start with an app store listing.

Week one is three districts, not a state. Mandya and Tumakuru for Kannada, because the demo case is a Mandya widow and Gruha Lakshmi is a Karnataka scheme the VLE already knows. Add Lucknow or Patna if the second language in the room is Hindi. Tamil can follow in one block of Coimbatore or Madurai once the Kannada phrasing has been corrected by real users. Ten to twenty CSCs in each district is enough. Pick centres the district manager already trusts, not a random sample of 5.4 lakh.

The first session is not a training course. A VLE and one self help group (SHG) meeting. The facilitator asks a woman to say, in one breath, what she would tell the operator. JanVaani asks the gaps. The group listens to the readback and argues with it. That argument is the product feedback: wrong district, a number word we missed, a scheme the state pays that we did not list. We fix the parser and the rules from those notes. Success is boring: a person who did not touch the keyboard finishes, and the VLE agrees the slip is what they would have typed.

Distribution after that stays inside existing rooms.

- CSC VLEs, as the person who prints the slip and then opens the real portal.
- Gram panchayat meetings, where pension grievances already show up.
- SHGs, especially for widow pension, Gruha Lakshmi, and Ujjwala, because the applicant is often a woman and the group will correct a bad readback out loud.

Growth, if the three districts work, is more centres in the same states before new states. Karnataka gives Kannada plus one state scheme we already model. Uttar Pradesh or Bihar gives Hindi and the largest NSAP rolls. Tamil Nadu is the third language we already speak. We do not add a new scheme until a VLE has rejected the slip for a specific missing document or a wrong age band. The list stays short on purpose.

What we will not do in a launch: store Aadhaar, file on behalf of the citizen, or claim the slip is an approval. The reference number is for the queue at that centre ("JV plus the date plus four characters"), so two people named Lakshmi do not share a printout. If a later version keeps slips, it should keep them on the centre's machine or in a system the state already runs, not in a startup database of welfare cases.

The bet is small and checkable. In two or three districts, can a person finish the main task by speaking, and can the VLE use the paper without us in the room? If yes, the same flow is how India already runs these schemes. We only removed the form.

## Sources

- NSAP beneficiary dashboard (IGNOAPS, IGNWPS, IGNDPS, and state funded totals): https://nsap.nic.in/
- CSC VLE network, 5.4 lakh VLEs of which 4.35 lakh are in gram panchayats: https://www.csc.gov.in/vle
- Rural literacy 77.50 percent in 2023-24, rural female literacy 70.4 percent, Lok Sabha reply, reported by The Indian Express, 11 December 2024: https://indianexpress.com/article/education/rural-literacy-rate-up-by-10-in-last-10-yrs-govt-in-lok-sabha-9717272/
- Rural internet subscribers 398.35 million in March 2024, and 95.15 percent of villages with 3G or 4G by April 2024, PIB, 2 August 2024: https://www.pib.gov.in/PressReleasePage.aspx?PRID=2040566
- PM-KISAN, more than 11 crore farmers benefited as of 31 October 2024, PIB on the Economic Survey, 31 January 2025: https://www.pib.gov.in/PressReleasePage.aspx?PRID=2097879
- Ayushman Bharat, over 41 crore cards, PIB, 25 July 2025: https://www.pib.gov.in/PressReleasePage.aspx?PRID=2148359
- PM Ujjwala, over 10.33 crore connections as of 2025, PIB note, 28 June 2025: https://www.pib.gov.in/PressNoteDetails.aspx?ModuleId=3&NoteId=154784
- Scheme portals used by the rules: https://pmkisan.gov.in https://pmayg.nic.in https://pmjay.gov.in https://www.pmuy.gov.in https://pmsvanidhi.mohua.gov.in https://scholarships.gov.in https://gruhalakshmi.karnataka.gov.in
