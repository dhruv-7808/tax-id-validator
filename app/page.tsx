import Hero3D from "./components/Hero3DLoader";
import TaxIdValidator from "./components/TaxIdValidator";
import { ValidationProvider } from "./components/ValidationContext";
import { countriesWithChecksum, taxIdRules } from "@/lib/taxIdRules";

const checksumDetail: Record<string, string> = {
  AU: "Weighted modulus 89",
  IN: "Luhn mod-36 over a 36-character alphabet",
  BR: "Two weighted check digits (mod 11)",
  GB: "Modulus 97, standard and legacy variants",
  DE: "ISO 7064 MOD 11-10",
  FR: "Key = (12 + 3 × SIREN mod 97) mod 97",
  IT: "Luhn-style doubling check digit",
  ES: "Letter = lookup table[number mod 23]",
};

export default function Home() {
  const checksumRules = taxIdRules.filter((r) => countriesWithChecksum.has(r.countryCode));
  const formatOnlyCount = taxIdRules.length - checksumRules.length;

  return (
    <div className="flex min-h-full flex-1 flex-col bg-paper text-ink">
      <header className="border-b border-rule">
        <div className="mx-auto flex max-w-[1240px] items-baseline justify-between px-8 py-6">
          <span className="text-[20px] font-semibold">Tax ID Validator</span>
          <span className="text-[15px] text-muted underline decoration-rule underline-offset-4 hover:text-ink hover:decoration-ink">
            Source
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1240px] flex-1 px-8">
        <ValidationProvider>
          {/* Hero — two real columns, so the width is used, not just stretched */}
          <section className="grid items-center gap-10 pt-16 pb-6 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-24">
            <div>
              <h1 className="max-w-[15ch] text-[48px] font-semibold leading-[1.06] tracking-[-0.015em] sm:text-[64px] lg:text-[76px]">
                Validate a <span className="text-verified">tax ID</span> before
                it reaches a paid registry check.
              </h1>
              <p className="mt-7 max-w-[52ch] text-[19px] leading-[1.65] text-muted lg:text-[20px]">
                Onboarding forms usually send every tax ID straight to a KYB
                provider&apos;s registry lookup — slow for the applicant, and
                billed per call. This checks the shape for {taxIdRules.length}{" "}
                countries, and the real check digit for {checksumRules.length} of
                them, the instant someone finishes typing.
              </p>
            </div>

            <div
              className="-mx-8 lg:mx-0"
              style={{
                background:
                  "radial-gradient(65% 85% at 50% 35%, rgba(14,110,93,0.18), rgba(14,110,93,0) 72%)",
              }}
            >
              <Hero3D />
            </div>
          </section>

          {/* The demo, framed as a ledger entry — kept to a usable form width */}
          <section className="mt-10 border-y border-rule py-10">
            <div className="mx-auto max-w-[760px]">
              <TaxIdValidator />
            </div>
          </section>
        </ValidationProvider>

        {/* How it works — a genuine sequence, so numbers earn their place */}
        <section className="grid gap-10 py-16 sm:grid-cols-3 sm:gap-10 lg:gap-16">
          {[
            { n: "01", title: "Type the ID", body: "Country prefixes, spaces, and punctuation are stripped automatically." },
            { n: "02", title: "Format is checked", body: "Every country is matched against its real-world ID shape before anything else runs." },
            { n: "03", title: "Checksum is verified", body: "Where a country publishes one, the check digit is recomputed — not just pattern-matched." },
          ].map((step) => (
            <div key={step.n}>
              <p className="font-mono text-[15px] text-verified">{step.n}</p>
              <p className="mt-2 text-[19px] font-medium">{step.title}</p>
              <p className="mt-1.5 text-[16px] leading-relaxed text-muted">{step.body}</p>
            </div>
          ))}
        </section>

        {/* The registry — real technical content, not decorative bullets */}
        <section className="border-t border-rule py-16">
          <h2 className="text-[30px] font-semibold">Checksum registry</h2>
          <p className="mt-3 max-w-[62ch] text-[17px] leading-relaxed text-muted">
            These {checksumRules.length} countries have a documented check-digit algorithm, implemented
            and tested against known-valid IDs. The remaining {formatOnlyCount} are
            format-only — confirmed shape, unconfirmed digits.
          </p>

          <div className="mt-8 grid divide-y divide-rule border-y border-rule lg:grid-cols-2 lg:divide-y-0 lg:gap-x-10">
            {checksumRules.map((r, i) => (
              <div
                key={r.countryCode}
                className={`flex items-baseline justify-between gap-6 border-l-2 border-transparent py-4 pl-4 transition-colors hover:border-verified hover:bg-verified/5 lg:border-b lg:border-rule ${
                  i === checksumRules.length - 1 && checksumRules.length % 2 === 1 ? "lg:border-b-0" : ""
                }`}
              >
                <div>
                  <span className="text-[17px]">{r.countryName}</span>
                  <span className="ml-2.5 font-mono text-[13px] text-muted">{r.idName}</span>
                </div>
                <span className="shrink-0 text-right text-[14.5px] text-muted">
                  {checksumDetail[r.countryCode]}
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-rule py-10">
        <div className="mx-auto max-w-[1240px] px-8 text-[15px] text-muted">
          Built as a KYB onboarding utility — validation logic lives in{" "}
          <span className="font-mono">lib/</span>, with no UI dependency.
        </div>
      </footer>
    </div>
  );
}
