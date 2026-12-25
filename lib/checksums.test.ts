import { describe, expect, it } from "vitest";
import {
  checksumAU_ABN,
  checksumBR_CNPJ,
  checksumDE_VAT,
  checksumES_NIF,
  checksumFR_VAT,
  checksumGB_VAT,
  checksumIN_GSTIN,
  checksumIT_VAT,
} from "./checksums";

describe("checksumAU_ABN", () => {
  it("accepts a real valid ABN", () => {
    expect(checksumAU_ABN("51824753556")).toBe(true);
  });
  it("rejects the same ABN with one digit changed", () => {
    expect(checksumAU_ABN("51824753557")).toBe(false);
  });
  it("rejects the wrong length", () => {
    expect(checksumAU_ABN("5182475355")).toBe(false);
    expect(checksumAU_ABN("518247535567")).toBe(false);
  });
  it("rejects non-digit input", () => {
    expect(checksumAU_ABN("5182475355A")).toBe(false);
  });
});

describe("checksumIN_GSTIN", () => {
  it("accepts a real valid GSTIN", () => {
    expect(checksumIN_GSTIN("27AAPFU0939F1ZV")).toBe(true);
  });
  it("rejects a wrong check character", () => {
    expect(checksumIN_GSTIN("27AAPFU0939F1ZA")).toBe(false);
  });
  it("rejects the wrong length", () => {
    expect(checksumIN_GSTIN("27AAPFU0939F1Z")).toBe(false);
  });
  it("rejects characters outside the 36-char alphabet", () => {
    expect(checksumIN_GSTIN("27AAPFU0939F1Z!")).toBe(false);
  });
});

describe("checksumBR_CNPJ", () => {
  it("accepts a real valid CNPJ", () => {
    expect(checksumBR_CNPJ("11222333000181")).toBe(true);
  });
  it("rejects a wrong final check digit", () => {
    expect(checksumBR_CNPJ("11222333000182")).toBe(false);
  });
  it("rejects all-repeated-digit numbers even if arithmetic would pass", () => {
    expect(checksumBR_CNPJ("11111111111111")).toBe(false);
  });
  it("rejects the wrong length", () => {
    expect(checksumBR_CNPJ("1122233300018")).toBe(false);
  });
});

describe("checksumGB_VAT", () => {
  it("accepts a valid standard-style VAT number", () => {
    expect(checksumGB_VAT("123456782")).toBe(true);
  });
  it("accepts a valid legacy/government-style VAT number", () => {
    // Only satisfies the "+55" legacy branch, not the standard one —
    // exercises the second half of the standard || older check.
    expect(checksumGB_VAT("123456727")).toBe(true);
  });
  it("rejects an incorrect check digit pair", () => {
    expect(checksumGB_VAT("123456783")).toBe(false);
  });
  it("rejects the wrong length", () => {
    expect(checksumGB_VAT("12345678")).toBe(false);
  });
});

describe("checksumDE_VAT", () => {
  it("accepts a real valid USt-IdNr", () => {
    expect(checksumDE_VAT("136695976")).toBe(true);
  });
  it("rejects a wrong check digit", () => {
    expect(checksumDE_VAT("136695970")).toBe(false);
  });
  it("rejects the wrong length", () => {
    expect(checksumDE_VAT("13669597")).toBe(false);
  });
});

describe("checksumFR_VAT", () => {
  it("accepts a real valid key/SIREN pair", () => {
    expect(checksumFR_VAT("40303265045")).toBe(true);
  });
  it("rejects a wrong key", () => {
    expect(checksumFR_VAT("41303265045")).toBe(false);
  });
  it("rejects the wrong length", () => {
    expect(checksumFR_VAT("4030326504")).toBe(false);
  });
});

describe("checksumIT_VAT", () => {
  it("accepts a real valid Partita IVA", () => {
    expect(checksumIT_VAT("12345670785")).toBe(true);
  });
  it("rejects a wrong check digit", () => {
    expect(checksumIT_VAT("12345670786")).toBe(false);
  });
  it("rejects the wrong length", () => {
    expect(checksumIT_VAT("1234567078")).toBe(false);
  });
});

describe("checksumES_NIF", () => {
  it("accepts a real valid NIF", () => {
    expect(checksumES_NIF("12345678Z")).toBe(true);
  });
  it("rejects a wrong letter", () => {
    expect(checksumES_NIF("12345678A")).toBe(false);
  });
  it("rejects a lowercase letter (callers must uppercase before calling)", () => {
    expect(checksumES_NIF("12345678z")).toBe(false);
  });
  it("rejects the wrong length", () => {
    expect(checksumES_NIF("1234567Z")).toBe(false);
  });
});
