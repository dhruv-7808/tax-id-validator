// Checksum/check-digit algorithms for countries with a publicly documented formula.
// Each function takes the already-cleaned ID (no spaces, no country prefix) and
// returns true if the check digit(s) are mathematically consistent.

export function checksumAU_ABN(id: string): boolean {
  // Australian Business Number — weighted modulus 89
  if (!/^\d{11}$/.test(id)) return false;
  const weights = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
  const digits = id.split("").map(Number);
  digits[0] -= 1;
  const sum = digits.reduce((acc, d, i) => acc + d * weights[i], 0);
  return sum % 89 === 0;
}

export function checksumIN_GSTIN(id: string): boolean {
  // Indian GSTIN — Luhn mod-36 check character over a 36-char alphabet
  if (!/^[0-9A-Z]{15}$/.test(id)) return false;
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const mod = 36;
  const body = id.slice(0, 14);
  let factor = 2;
  let sum = 0;
  for (let i = body.length - 1; i >= 0; i--) {
    const codePoint = alphabet.indexOf(body[i]);
    if (codePoint === -1) return false;
    let digit = factor * codePoint;
    digit = Math.floor(digit / mod) + (digit % mod);
    sum += digit;
    factor = factor === 2 ? 1 : 2;
  }
  const checkCodePoint = (mod - (sum % mod)) % mod;
  return alphabet[checkCodePoint] === id[14];
}

export function checksumBR_CNPJ(id: string): boolean {
  // Brazilian CNPJ — two weighted check digits
  if (!/^\d{14}$/.test(id)) return false;
  if (/^(\d)\1{13}$/.test(id)) return false;

  const calcDigit = (base: string) => {
    let sum = 0;
    let pos = base.length - 7;
    for (let i = base.length; i >= 1; i--) {
      sum += Number(base[base.length - i]) * pos;
      pos--;
      if (pos < 2) pos = 9;
    }
    const result = sum % 11;
    return result < 2 ? 0 : 11 - result;
  };

  const d1 = calcDigit(id.slice(0, 12));
  if (d1 !== Number(id[12])) return false;
  const d2 = calcDigit(id.slice(0, 13));
  return d2 === Number(id[13]);
}

export function checksumGB_VAT(id: string): boolean {
  // UK VAT — modulus 97, standard and older ("government") variants
  if (!/^\d{9}$/.test(id)) return false;
  const weights = [8, 7, 6, 5, 4, 3, 2];
  const main = id.slice(0, 7).split("").map(Number);
  const checkDigits = Number(id.slice(7, 9));
  const weightedSum = main.reduce((acc, d, i) => acc + d * weights[i], 0);

  const standard = (weightedSum + checkDigits) % 97 === 0;
  const older = (weightedSum + checkDigits + 55) % 97 === 0;
  return standard || older;
}

export function checksumDE_VAT(id: string): boolean {
  // German VAT (USt-IdNr) — ISO 7064 MOD 11-10
  if (!/^\d{9}$/.test(id)) return false;
  let product = 10;
  for (let i = 0; i < 8; i++) {
    let sum = (Number(id[i]) + product) % 10;
    if (sum === 0) sum = 10;
    product = (2 * sum) % 11;
  }
  let checkDigit = 11 - product;
  if (checkDigit === 10) checkDigit = 0;
  return checkDigit === Number(id[8]);
}

export function checksumFR_VAT(id: string): boolean {
  // French VAT — key = (12 + 3 * (SIREN mod 97)) mod 97
  if (!/^\d{11}$/.test(id)) return false;
  const key = Number(id.slice(0, 2));
  const siren = id.slice(2);
  const expectedKey = (12 + 3 * (Number(siren) % 97)) % 97;
  return key === expectedKey;
}

export function checksumIT_VAT(id: string): boolean {
  // Italian Partita IVA — Luhn-style check digit
  if (!/^\d{11}$/.test(id)) return false;
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    let digit = Number(id[i]);
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  const checkDigit = (10 - (sum % 10)) % 10;
  return checkDigit === Number(id[10]);
}

export function checksumES_NIF(id: string): boolean {
  // Spanish NIF (individuals/sole proprietors) — letter = table[number mod 23]
  const m = id.match(/^(\d{8})([A-Z])$/);
  if (!m) return false;
  const letters = "TRWAGMYFPDXBNJZSQVHLCKE";
  return letters[Number(m[1]) % 23] === m[2];
}
