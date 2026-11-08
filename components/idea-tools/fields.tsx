"use client";

export const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
export const num = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });
export const shortDate = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

const CRORE = 10_000_000;
const LAKH = 100_000;

/** ₹ in crore or lakh once numbers get large, the way Indian founders say them. */
export function inrShort(value: number): string {
  if (Math.abs(value) >= CRORE) return `₹${num.format(value / CRORE)} crore`;
  if (Math.abs(value) >= LAKH) return `₹${num.format(value / LAKH)} lakh`;
  return inr.format(value);
}

/** Parses a text field; empty means "not filled in yet". */
export function toNumber(value: string): number {
  return value.trim() === "" ? Number.NaN : Number(value);
}

export function NumberField({ label, value, onChange, hint, placeholder, step = "any", suffix }: {
  label: string; value: string; onChange: (v: string) => void; hint?: string; placeholder?: string; step?: string; suffix?: string;
}) {
  return (
    <label className="form-field">{label}{hint && <small>{hint}</small>}
      <span className={suffix ? "tool-input-suffix" : undefined}>
        <input type="number" inputMode="decimal" min="0" step={step} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
        {suffix && <span aria-hidden="true">{suffix}</span>}
      </span>
    </label>
  );
}

export const PRIVACY_NOTE = "Nothing you enter leaves your browser.";
