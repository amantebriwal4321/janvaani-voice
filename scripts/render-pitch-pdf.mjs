import fs from "node:fs";
import PDFDocument from "pdfkit";

const source = fs.readFileSync(new URL("../docs/PITCH.md", import.meta.url), "utf8");
const outPath = new URL("../docs/JanVaani-Voice-Pitch.pdf", import.meta.url);

const doc = new PDFDocument({
  size: "A4",
  margins: { top: 64, bottom: 72, left: 64, right: 64 },
  bufferPages: true,
  info: {
    Title: "JanVaani Voice",
    Author: "JanVaani Voice",
    Subject: "Pitch for a voice first welfare slip",
  },
});

const stream = fs.createWriteStream(outPath);
doc.pipe(stream);

const width = doc.page.width - doc.page.margins.left - doc.page.margins.right;

const lines = source.replace(/\r\n/g, "\n").split("\n");
let first = true;

for (const raw of lines) {
  const line = raw.trim();
  if (!line) {
    doc.moveDown(0.45);
    continue;
  }
  if (line.startsWith("# ")) {
    doc.font("Times-Bold").fontSize(22).fillColor("#9a3412");
    doc.text(line.slice(2), { width });
    doc.moveDown(0.2);
    doc.font("Times-Roman").fontSize(11).fillColor("#1c1712");
    doc.text("Scaler x Wispr Flow  ·  India Runs on Voice  ·  Round 2", { width });
    doc.moveDown(0.6);
    first = false;
    continue;
  }
  if (line.startsWith("## ")) {
    if (!first) doc.moveDown(0.4);
    doc.font("Times-Bold").fontSize(15).fillColor("#1c1712");
    doc.text(line.slice(3), { width });
    doc.moveDown(0.35);
    doc.font("Times-Roman").fontSize(11.5);
    continue;
  }
  if (line.startsWith("- ")) {
    doc.font("Times-Roman").fontSize(11).fillColor("#1c1712");
    doc.text(`•  ${line.slice(2)}`, { width, indent: 12, paragraphGap: 3 });
    continue;
  }
  doc.font("Times-Roman").fontSize(11.5).fillColor("#1c1712");
  doc.text(line, { width, align: "left", paragraphGap: 2, lineGap: 2 });
}

const range = doc.bufferedPageRange();
for (let i = 0; i < range.count; i += 1) {
  doc.switchToPage(range.start + i);
  const bottom = doc.page.margins.bottom;
  doc.page.margins.bottom = 0;
  doc.font("Times-Roman").fontSize(9).fillColor("#5c5146");
  doc.text(`JanVaani Voice          ${i + 1} of ${range.count}`, 64, doc.page.height - 40, {
    width,
    align: "center",
    lineBreak: false,
  });
  doc.page.margins.bottom = bottom;
}

doc.end();

await new Promise((resolve, reject) => {
  stream.on("finish", resolve);
  stream.on("error", reject);
});

console.log("wrote", outPath.pathname);
