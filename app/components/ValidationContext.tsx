"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { validateTaxId, type ValidationResult } from "@/lib/validateTaxId";

interface ValidationState {
  countryCode: string;
  setCountryCode: (c: string) => void;
  value: string;
  setValue: (v: string) => void;
  result: ValidationResult;
}

const ValidationContext = createContext<ValidationState | null>(null);

export function ValidationProvider({ children }: { children: ReactNode }) {
  const [countryCode, setCountryCode] = useState("IN");
  const [value, setValue] = useState("");
  const result = useMemo(() => validateTaxId(countryCode, value), [countryCode, value]);

  return (
    <ValidationContext.Provider value={{ countryCode, setCountryCode, value, setValue, result }}>
      {children}
    </ValidationContext.Provider>
  );
}

export function useValidation() {
  const ctx = useContext(ValidationContext);
  if (!ctx) throw new Error("useValidation must be used within a ValidationProvider");
  return ctx;
}
