import { describe, expect, it } from "vitest";
import { validateTaxId } from "./validateTaxId";

describe("validateTaxId", () => {
  it("returns 'empty' for a blank value, without running any check", () => {
    const result = validateTaxId("US", "");
    expect(result.status).toBe("empty");
  });

  it("returns 'empty' for whitespace-only input", () => {
    const result = validateTaxId("US", "   ");
    expect(result.status).toBe("empty");
  });

  it("flags an unknown country code instead of throwing", () => {
    const result = validateTaxId("ZZ", "12345");
    expect(result.status).toBe("invalid_format");
  });

  describe("format-only countries (no checksum implemented)", () => {
    it("accepts a correctly shaped value and says so honestly", () => {
      const result = validateTaxId("US", "12-3456789");
      expect(result.status).toBe("valid");
      expect(result.message).toMatch(/no public checksum/i);
    });

    it("accepts the same value with its separator stripped — formatting is cosmetic, not load-bearing", () => {
      const result = validateTaxId("US", "123456789");
      expect(result.status).toBe("valid");
    });

    it("rejects a malformed value", () => {
      const result = validateTaxId("US", "12-34567"); // one digit short
      expect(result.status).toBe("invalid_format");
    });
  });

  describe("checksum-verified countries", () => {
    it("accepts a real valid ID and confirms both format and checksum passed", () => {
      const result = validateTaxId("DE", "DE136695976");
      expect(result.status).toBe("valid");
      expect(result.cleaned).toBe("136695976");
      expect(result.message).toMatch(/check digit/i);
    });

    it("distinguishes a checksum failure from a format failure", () => {
      const wrongFormat = validateTaxId("DE", "DE13669597"); // too short
      expect(wrongFormat.status).toBe("invalid_format");

      const wrongChecksum = validateTaxId("DE", "DE136695970"); // right shape, wrong digit
      expect(wrongChecksum.status).toBe("invalid_checksum");
    });

    it("strips spaces, punctuation, and the country prefix before validating", () => {
      const result = validateTaxId("AU", "51 824 753 556");
      expect(result.status).toBe("valid");
      expect(result.cleaned).toBe("51824753556");
    });

    it("uppercases letters in the value before validating", () => {
      const result = validateTaxId("ES", "12345678z");
      expect(result.status).toBe("valid");
      expect(result.cleaned).toBe("12345678Z");
    });
  });
});
