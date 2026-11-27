import { maskAadhaar } from "./text";
import type { Lang, Profile, SchemeMatch } from "./types";

type SlipInput = {
  profile: Profile;
  matches: SchemeMatch[];
  reference: string;
  lang: Lang;
};

const LANG_NAME: Record<Lang, string> = {
  en: "English",
  hi: "Hindi",
  kn: "Kannada",
  ta: "Tamil",
  te: "Telugu",
};

export async function buildSlipPdf(input: SlipInput): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const QRCode = (await import("qrcode")).default;
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;
  const width = pageWidth - margin * 2;
  let y = 0;

  doc.setFillColor(154, 52, 18);
  doc.rect(0, 0, pageWidth, 28, "F");
  doc.setTextColor(255, 250, 243);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("JanVaani Voice", margin, 12);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text("CSC Ready Slip", margin, 20);
  doc.setFontSize(12);
  doc.text(input.reference, pageWidth - margin, 16, { align: "right" });

  y = 36;
  doc.setTextColor(28, 23, 18);
  doc.setFontSize(10);
  const profile = input.profile;
  const rows: [string, string][] = [
    ["Name", profile.name ?? ""],
    ["Age", profile.age !== undefined ? String(profile.age) : ""],
    ["Gender", profile.gender ?? ""],
    ["Place", [profile.district, profile.state].filter(Boolean).join(", ")],
    ["Yearly income", profile.annualIncome !== undefined ? `Rs ${profile.annualIncome.toLocaleString("en-IN")}` : ""],
    ["Work", profile.occupation ?? ""],
    ["Widow", yesNo(profile.isWidow)],
    ["Disability", profile.isDisabled ? `Yes${profile.disabilityPercent ? `, ${profile.disabilityPercent} percent` : ""}` : "No"],
    ["Land", profile.landAcres !== undefined ? `${profile.landAcres} acres` : ""],
    ["Pucca house", yesNo(profile.hasHouse)],
    ["LPG", yesNo(profile.hasLpg)],
    ["Category", profile.category ?? ""],
    ["Aadhaar", maskAadhaar(profile.aadhaarLast4, profile.aadhaarSkipped)],
  ].filter((row): row is [string, string] => row[1].length > 0);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Citizen", margin, y);
  y += 6;
  doc.setFontSize(10);
  rows.forEach((row) => {
    doc.setFont("helvetica", "bold");
    doc.text(row[0], margin, y);
    doc.setFont("helvetica", "normal");
    const lines = doc.splitTextToSize(row[1], width - 36);
    doc.text(lines, margin + 36, y);
    y += Math.max(5, lines.length * 4.5);
  });

  y += 2;
  doc.setFontSize(9);
  doc.setTextColor(90, 70, 50);
  doc.text(`Spoken in ${LANG_NAME[input.lang]}. The slip is printed in English for the counter.`, margin, y);
  y += 8;
  doc.setTextColor(28, 23, 18);

  const groups: [string, SchemeMatch[]][] = [
    ["Apply for these", input.matches.filter((item) => item.status === "eligible")],
    ["Confirm on the portal", input.matches.filter((item) => item.status === "conditional")],
  ];

  for (const [heading, items] of groups) {
    if (!items.length) continue;
    y = ensureSpace(doc, y, 16);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(heading, margin, y);
    y += 6;
    for (const item of items) {
      y = ensureSpace(doc, y, 28);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text(item.name, margin, y);
      y += 5;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      const reason = doc.splitTextToSize(item.reason, width);
      doc.text(reason, margin, y);
      y += reason.length * 4.2 + 1;
      doc.setFont("helvetica", "bold");
      doc.text("Documents:", margin, y);
      doc.setFont("helvetica", "normal");
      const docs = doc.splitTextToSize(item.documents.join("; "), width - 28);
      doc.text(docs, margin + 28, y);
      y += docs.length * 4.2 + 4;
    }
  }

  if (!input.matches.length) {
    doc.setFontSize(11);
    doc.text("No scheme in this list matched. Ask the VLE about state schemes.", margin, y);
    y += 8;
  }

  y = ensureSpace(doc, y, 42);
  const payload = JSON.stringify({
    ref: input.reference,
    name: profile.name ?? "",
    district: profile.district ?? "",
    state: profile.state ?? "",
    aadhaarLast4: profile.aadhaarLast4 ?? "",
    schemes: input.matches.map((item) => ({ id: item.id, status: item.status })),
  });
  const qr = await QRCode.toDataURL(payload, { margin: 0, width: 256 });
  doc.addImage(qr, "PNG", margin, y, 32, 32);
  doc.setFontSize(8);
  doc.text("QR holds the reference, place, masked Aadhaar and scheme ids. It does not hold a full Aadhaar number.", margin + 36, y + 8);
  doc.text("This slip prepares the CSC visit. It is not a government sanction.", margin + 36, y + 16);
  doc.text(`Sources: ${uniqueSources(input.matches)}`, margin + 36, y + 24, { maxWidth: width - 36 });

  return doc.output("blob");
}

export async function downloadSlip(input: SlipInput): Promise<void> {
  const blob = await buildSlipPdf(input);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `JanVaani-${input.reference}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function yesNo(value: boolean | undefined): string {
  if (value === true) return "Yes";
  if (value === false) return "No";
  return "";
}

function uniqueSources(matches: SchemeMatch[]): string {
  return Array.from(new Set(matches.map((item) => item.source))).join(", ");
}

function ensureSpace(doc: import("jspdf").jsPDF, y: number, needed: number): number {
  const height = doc.internal.pageSize.getHeight();
  if (y + needed < height - 12) return y;
  doc.addPage();
  return 16;
}
