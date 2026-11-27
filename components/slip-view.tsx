"use client";

import { useEffect, useState } from "react";
import { UI } from "@/lib/copy";
import { buildSlipPdf, downloadSlip } from "@/lib/pdf";
import { maskAadhaar } from "@/lib/text";
import type { Lang, Profile, SchemeMatch } from "@/lib/types";

export function SlipView({
  profile,
  matches,
  reference,
  lang,
}: {
  profile: Profile;
  matches: SchemeMatch[];
  reference: string;
  lang: Lang;
}) {
  const [qr, setQr] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancel = false;
    const payload = JSON.stringify({
      ref: reference,
      name: profile.name ?? "",
      district: profile.district ?? "",
      state: profile.state ?? "",
      aadhaarLast4: profile.aadhaarLast4 ?? "",
      schemes: matches.map((item) => item.id),
    });
    import("qrcode")
      .then((mod) => mod.default.toDataURL(payload, { margin: 0, width: 220 }))
      .then((url) => {
        if (!cancel) setQr(url);
      })
      .catch(() => {
        if (!cancel) setError("QR could not be drawn.");
      });
    return () => {
      cancel = true;
    };
  }, [matches, profile, reference]);

  async function onDownload() {
    setError("");
    try {
      await downloadSlip({ profile, matches, reference, lang });
    } catch {
      setError("PDF could not be built in this browser.");
    }
  }

  async function onPrint() {
    setError("");
    try {
      const blob = await buildSlipPdf({ profile, matches, reference, lang });
      const url = URL.createObjectURL(blob);
      const frame = document.createElement("iframe");
      frame.setAttribute("title", "JanVaani slip");
      frame.style.position = "fixed";
      frame.style.right = "0";
      frame.style.bottom = "0";
      frame.style.width = "0";
      frame.style.height = "0";
      frame.style.border = "0";
      frame.src = url;
      frame.onload = () => {
        frame.contentWindow?.focus();
        frame.contentWindow?.print();
      };
      document.body.appendChild(frame);
    } catch {
      setError("Print could not start. Download the PDF instead.");
    }
  }

  const facts = [
    ["Name", profile.name],
    ["Age", profile.age !== undefined ? String(profile.age) : ""],
    ["Place", [profile.district, profile.state].filter(Boolean).join(", ")],
    ["Income", profile.annualIncome !== undefined ? `Rs ${profile.annualIncome.toLocaleString("en-IN")}` : ""],
    ["Work", profile.occupation],
    ["Aadhaar", maskAadhaar(profile.aadhaarLast4, profile.aadhaarSkipped)],
  ].filter((row) => row[1]);

  return (
    <section data-testid="slip" className="rounded-3xl border border-ink bg-card p-4 shadow-card sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-clay">CSC Ready Slip</p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight" data-testid="reference">
            {reference}
          </h2>
        </div>
        {qr ? <img src={qr} alt="QR code for this slip" className="h-28 w-28 rounded-xl border border-line bg-white p-1" /> : null}
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</dt>
            <dd className="text-base font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-4 space-y-2">
        {matches.map((item) => (
          <li key={item.id} className="rounded-2xl bg-paper px-3 py-2">
            <p className="font-semibold">
              {item.name} <span className="text-sm font-medium text-muted">({item.status === "eligible" ? UI.eligible[lang] : UI.check[lang]})</span>
            </p>
            <p className="text-sm text-muted">{item.documents.join(", ")}</p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-muted">{UI.disclaimer[lang]}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" data-testid="download-pdf" onClick={onDownload} className="inline-flex min-h-14 items-center rounded-full bg-clay px-6 text-lg font-semibold text-white hover:bg-claydeep">
          {UI.download[lang]}
        </button>
        <button type="button" onClick={onPrint} className="inline-flex min-h-14 items-center rounded-full border border-ink px-6 text-lg font-semibold">
          {UI.print[lang]}
        </button>
      </div>
      {error ? <p className="mt-3 text-sm font-semibold text-clay">{error}</p> : null}
    </section>
  );
}
