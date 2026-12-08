"use client";

import { ReactNode } from "react";

/** Back / Next control with a one-line note for the current step. */
export function StepBar({ step, total, setStep, note }: { step: number; total: number; setStep: (n: number) => void; note: ReactNode }) {
  return (
    <div className="stepbar">
      <button className="play" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>Back</button>
      <button className="play" onClick={() => setStep(Math.min(total, step + 1))} disabled={step === total}>Next</button>
      <span className="stepnote">{note}</span>
      {step > 0 && <button className="reset" onClick={() => setStep(0)}>Start over</button>}
    </div>
  );
}

/** Reveals lines of working one at a time. */
export function StepLines({ lines, step }: { lines: ReactNode[]; step: number }) {
  return (
    <div className="steplines">
      {lines.slice(0, step + 1).map((l, i) => <div key={i} className={i === step ? "cur" : ""}>{l}</div>)}
    </div>
  );
}
