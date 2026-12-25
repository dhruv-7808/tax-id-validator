import { TaxIdRule, taxIdRules } from "./taxIdRules";

export type ValidationStatus = "valid" | "invalid_format" | "invalid_checksum" | "empty";

export interface ValidationResult {
  status: ValidationStatus;
  message: string;
  cleaned: string;
}

export function getRule(countryCode: string): TaxIdRule | undefined {
  return taxIdRules.find((r) => r.countryCode === countryCode);
}

export function validateTaxId(countryCode: string, rawValue: string): ValidationResult {
  const rule = getRule(countryCode);
  if (!rule) {
    return { status: "invalid_format", message: "Unknown country.", cleaned: rawValue };
  }

  const trimmed = rawValue.trim();
  if (!trimmed) {
    return { status: "empty", message: "", cleaned: "" };
  }

  const cleaned = rule.clean ? rule.clean(trimmed) : trimmed.toUpperCase();

  if (!rule.regex.test(cleaned)) {
    return {
      status: "invalid_format",
      message: `Doesn't match the expected ${rule.idName} format: ${rule.format}.`,
      cleaned,
    };
  }

  if (rule.checksum && !rule.checksum(cleaned)) {
    return {
      status: "invalid_checksum",
      message: `Format looks right, but the check digit doesn't match — likely a typo.`,
      cleaned,
    };
  }

  return {
    status: "valid",
    message: rule.checksum
      ? `Valid ${rule.idName} — format and check digit both pass.`
      : `Valid ${rule.idName} format. (This country has no public checksum, so this only confirms the shape, not the exact digits.)`,
    cleaned,
  };
}
