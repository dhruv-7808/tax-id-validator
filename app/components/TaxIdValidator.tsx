"use client";

import { useId, useMemo, useState } from "react";
import { countriesWithChecksum, taxIdRules } from "@/lib/taxIdRules";
import { AlertTriangleIcon, CheckIcon, ChevronDownIcon, CopyIcon, StampSeal, XCircleIcon } from "./icons";
import { useValidation } from "./ValidationContext";

const fieldBorderByStatus: Record<string, string> = {
  valid: "border-verified",
  invalid_format: "border-invalid",
  invalid_checksum: "border-warn",
  empty: "border-rule",
};

export default function TaxIdValidator() {
  const { countryCode, setCountryCode, value, setValue, result } = useValidation();
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const stampId = useId();
  const messageId = useId();

  const rule = useMemo(() => taxIdRules.find((r) => r.countryCode === countryCode)!, [countryCode]);
  const hasChecksum = countriesWithChecksum.has(countryCode);
  const showStamp = result.status === "valid" && hasChecksum;
  const isInvalid = result.status === "invalid_format" || result.status === "invalid_checksum";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.cleaned);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    } finally {
      setTimeout(() => setCopyState("idle"), 1500);
    }
  };

  return (
    <div className="space-y-6">
      {/* Country */}
      <div>
        <label htmlFor="country" className="mb-2 block text-[15px] text-muted">
          Country
        </label>
        <div className="relative">
          <select
            id="country"
            value={countryCode}
            onChange={(e) => {
              setCountryCode(e.target.value);
              setValue("");
            }}
            className="w-full truncate appearance-none rounded-sm border border-rule bg-transparent py-3 pl-0 pr-8 font-serif text-[16px] text-ink outline-none sm:text-[19px] focus-visible:[outline-style:solid] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verified"
          >
            {taxIdRules.map((r) => (
              <option key={r.countryCode} value={r.countryCode}>
                {r.countryName} — {r.idName}
                {countriesWithChecksum.has(r.countryCode) ? " (checksum verified)" : ""}
              </option>
            ))}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute right-1 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
        </div>
      </div>

      {/* Tax ID input, paired with its result icon so the two stay aligned */}
      <div className="grid gap-8 sm:grid-cols-[1fr_auto] sm:items-start">
        <div>
          <label htmlFor="taxid" className="block text-[15px] text-muted">
            {rule.idName}
          </label>
          <p className="mb-2 mt-1 font-mono text-[13px] text-muted">{rule.format}</p>

          <div
            className={`rounded-sm border-b-2 pb-2 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-verified ${fieldBorderByStatus[result.status]}`}
          >
            <input
              id="taxid"
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={rule.example}
              autoComplete="off"
              spellCheck={false}
              aria-invalid={isInvalid}
              aria-describedby={messageId}
              className="w-full bg-transparent font-mono text-[24px] text-ink outline-none placeholder:text-rule"
            />
          </div>

          <div id={messageId} aria-live="polite" className="mt-3 min-h-[24px] text-[16px] leading-relaxed">
            {result.status === "empty" ? (
              <span className="text-muted">
                {hasChecksum
                  ? "The check digit gets verified here, not just the shape."
                  : "Only the shape gets checked — this country has no public checksum."}
              </span>
            ) : result.status === "valid" ? (
              <span className="text-verified">{result.message}</span>
            ) : result.status === "invalid_checksum" ? (
              <span className="text-warn">{result.message}</span>
            ) : (
              <span className="text-invalid">{result.message}</span>
            )}
          </div>

          {result.status !== "empty" && (
            <div className="mt-4 flex items-center gap-3 text-[14.5px] text-muted">
              <span className="font-mono">{result.cleaned || "—"}</span>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!result.cleaned}
                className={`flex items-center gap-1.5 rounded-sm underline decoration-rule underline-offset-2 hover:decoration-ink disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verified ${
                  copyState === "error" ? "text-invalid" : ""
                }`}
              >
                {copyState === "copied" ? (
                  <CheckIcon className="h-3.5 w-3.5 text-verified" />
                ) : copyState === "error" ? (
                  <XCircleIcon className="h-3.5 w-3.5 text-invalid" />
                ) : (
                  <CopyIcon className="h-3.5 w-3.5" />
                )}
                {copyState === "copied" ? "copied" : copyState === "error" ? "couldn't copy" : "copy"}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setValue(rule.example)}
            className="mt-5 rounded-sm text-[15px] text-muted underline decoration-rule underline-offset-4 hover:text-ink hover:decoration-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verified"
          >
            Fill example value
          </button>
        </div>

        {/* The one memorable moment: a stamp lands when a real checksum passes.
            Only takes up space once there's something to show — no reserved gap while empty. */}
        {result.status !== "empty" && (
          <div className="flex h-[128px] w-[128px] shrink-0 items-center justify-start sm:h-[140px] sm:w-[140px] sm:justify-center" aria-hidden="true">
            {showStamp && (
              <StampSeal
                id={stampId}
                className="h-[128px] w-[128px] rotate-[-6deg] text-verified motion-safe:animate-[stamp-in_0.35s_ease-out]"
              />
            )}
            {result.status === "invalid_format" && (
              <XCircleIcon className="h-11 w-11 text-invalid/70" />
            )}
            {result.status === "invalid_checksum" && (
              <AlertTriangleIcon className="h-11 w-11 text-warn/70" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
