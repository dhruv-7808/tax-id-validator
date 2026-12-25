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

export interface TaxIdRule {
  countryCode: string; // ISO 3166-1 alpha-2
  countryName: string;
  idName: string;
  format: string; // human-readable hint shown in the UI
  example: string;
  regex: RegExp; // tested against the cleaned value (prefix/spaces/punctuation stripped)
  checksum?: (cleaned: string) => boolean;
  // Strips country prefixes / separators before regex+checksum are run.
  clean?: (raw: string) => string;
}

const stripNonAlnum = (raw: string) => raw.replace(/[\s.\-/]/g, "").toUpperCase();
const stripPrefix = (prefix: string) => (raw: string) =>
  stripNonAlnum(raw).replace(new RegExp(`^${prefix}`), "");

// --- Countries with a real, documented checksum algorithm ------------------
const withChecksum: TaxIdRule[] = [
  {
    countryCode: "AU",
    countryName: "Australia",
    idName: "ABN",
    format: "11 digits",
    example: "51824753556",
    regex: /^\d{11}$/,
    checksum: checksumAU_ABN,
    clean: stripNonAlnum,
  },
  {
    countryCode: "IN",
    countryName: "India",
    idName: "GSTIN",
    format: "15 characters (2-digit state + 10-char PAN + entity no. + Z + check char)",
    example: "27AAPFU0939F1ZV",
    regex: /^[0-9A-Z]{15}$/,
    checksum: checksumIN_GSTIN,
    clean: stripNonAlnum,
  },
  {
    countryCode: "BR",
    countryName: "Brazil",
    idName: "CNPJ",
    format: "14 digits",
    example: "11222333000181",
    regex: /^\d{14}$/,
    checksum: checksumBR_CNPJ,
    clean: stripNonAlnum,
  },
  {
    countryCode: "GB",
    countryName: "United Kingdom",
    idName: "VAT",
    format: "GB + 9 digits",
    example: "GB123456782",
    regex: /^\d{9}$/,
    checksum: checksumGB_VAT,
    clean: stripPrefix("GB"),
  },
  {
    countryCode: "DE",
    countryName: "Germany",
    idName: "USt-IdNr (VAT)",
    format: "DE + 9 digits",
    example: "DE136695976",
    regex: /^\d{9}$/,
    checksum: checksumDE_VAT,
    clean: stripPrefix("DE"),
  },
  {
    countryCode: "FR",
    countryName: "France",
    idName: "TVA (VAT)",
    format: "FR + 2-digit key + 9-digit SIREN",
    example: "FR40303265045",
    regex: /^\d{11}$/,
    checksum: checksumFR_VAT,
    clean: stripPrefix("FR"),
  },
  {
    countryCode: "IT",
    countryName: "Italy",
    idName: "Partita IVA (VAT)",
    format: "IT + 11 digits",
    example: "IT12345670785",
    regex: /^\d{11}$/,
    checksum: checksumIT_VAT,
    clean: stripPrefix("IT"),
  },
  {
    countryCode: "ES",
    countryName: "Spain",
    idName: "NIF",
    format: "8 digits + 1 letter",
    example: "12345678Z",
    regex: /^\d{8}[A-Z]$/,
    checksum: checksumES_NIF,
    clean: stripNonAlnum,
  },
];

// --- Countries validated on format only (no public checksum used here) ----
const formatOnly: TaxIdRule[] = [
  { countryCode: "US", countryName: "United States", idName: "EIN", format: "XX-XXXXXXX", example: "12-3456789", regex: /^\d{9}$/, clean: stripNonAlnum },
  { countryCode: "CA", countryName: "Canada", idName: "Business Number (BN)", format: "9 digits", example: "123456789", regex: /^\d{9}$/, clean: stripNonAlnum },
  { countryCode: "MX", countryName: "Mexico", idName: "RFC", format: "3 letters + 6-digit date + 3 alphanumeric", example: "ABC120101XY2", regex: /^[A-ZÑ&]{3}\d{6}[A-Z0-9]{3}$/, clean: stripNonAlnum },
  { countryCode: "SG", countryName: "Singapore", idName: "UEN", format: "8-9 digits/chars + 1 letter", example: "201912345A", regex: /^[0-9A-Z]{8,9}[A-Z]$/, clean: stripNonAlnum },
  { countryCode: "ID", countryName: "Indonesia", idName: "NPWP", format: "15 digits", example: "012345678912345", regex: /^\d{15}$/, clean: stripNonAlnum },
  { countryCode: "CN", countryName: "China", idName: "USCC", format: "18-char unified social credit code", example: "91110000600037341L", regex: /^[0-9A-HJ-NPQRTUWXY]{18}$/, clean: stripNonAlnum },
  { countryCode: "JP", countryName: "Japan", idName: "Corporate Number", format: "13 digits", example: "1234567890123", regex: /^\d{13}$/, clean: stripNonAlnum },
  { countryCode: "KR", countryName: "South Korea", idName: "Business Registration No.", format: "XXX-XX-XXXXX", example: "123-45-67890", regex: /^\d{10}$/, clean: stripNonAlnum },
  { countryCode: "AE", countryName: "United Arab Emirates", idName: "TRN", format: "15 digits", example: "100123456700003", regex: /^\d{15}$/, clean: stripNonAlnum },
  { countryCode: "SA", countryName: "Saudi Arabia", idName: "VAT", format: "15 digits, starts & ends with 3", example: "300012345600003", regex: /^3\d{13}3$/, clean: stripNonAlnum },
  { countryCode: "ZA", countryName: "South Africa", idName: "VAT", format: "10 digits starting with 4", example: "4123456789", regex: /^4\d{9}$/, clean: stripNonAlnum },
  { countryCode: "NG", countryName: "Nigeria", idName: "TIN", format: "8 digits + 4 digits", example: "123456781234", regex: /^\d{12}$/, clean: stripNonAlnum },
  { countryCode: "PH", countryName: "Philippines", idName: "TIN", format: "9-12 digits", example: "123456789000", regex: /^\d{9,12}$/, clean: stripNonAlnum },
  { countryCode: "TH", countryName: "Thailand", idName: "Tax ID", format: "13 digits", example: "1234567890123", regex: /^\d{13}$/, clean: stripNonAlnum },
  { countryCode: "VN", countryName: "Vietnam", idName: "Tax Code", format: "10 digits (optionally + 3)", example: "1234567890", regex: /^\d{10}(\d{3})?$/, clean: stripNonAlnum },
  { countryCode: "PK", countryName: "Pakistan", idName: "NTN", format: "7 digits + check digit", example: "1234567-8", regex: /^\d{8}$/, clean: stripNonAlnum },
  { countryCode: "BD", countryName: "Bangladesh", idName: "BIN", format: "9-11 digits", example: "123456789", regex: /^\d{9,11}$/, clean: stripNonAlnum },
  { countryCode: "NZ", countryName: "New Zealand", idName: "GST/IRD Number", format: "8-9 digits", example: "123456789", regex: /^\d{8,9}$/, clean: stripNonAlnum },
  { countryCode: "IE", countryName: "Ireland", idName: "VAT", format: "IE + 7 digits + 1-2 letters", example: "IE1234567A", regex: /^\d{7}[A-Z]{1,2}$/, clean: stripPrefix("IE") },
  { countryCode: "PT", countryName: "Portugal", idName: "NIF", format: "9 digits", example: "123456789", regex: /^\d{9}$/, clean: stripNonAlnum },
  { countryCode: "BE", countryName: "Belgium", idName: "VAT (BTW/TVA)", format: "BE + 0 + 9 digits", example: "BE0123456789", regex: /^0\d{9}$/, clean: stripPrefix("BE") },
  { countryCode: "NL", countryName: "Netherlands", idName: "VAT", format: "9 digits + B + 2 digits", example: "123456789B01", regex: /^\d{9}B\d{2}$/, clean: stripNonAlnum },
  { countryCode: "SE", countryName: "Sweden", idName: "Org. Number", format: "6 digits - 4 digits", example: "556677-8899", regex: /^\d{10}$/, clean: stripNonAlnum },
  { countryCode: "NO", countryName: "Norway", idName: "Org. Number", format: "9 digits", example: "123456789", regex: /^\d{9}$/, clean: stripNonAlnum },
  { countryCode: "DK", countryName: "Denmark", idName: "CVR", format: "8 digits", example: "12345678", regex: /^\d{8}$/, clean: stripNonAlnum },
  { countryCode: "FI", countryName: "Finland", idName: "Y-tunnus", format: "7 digits - check digit", example: "1234567-8", regex: /^\d{8}$/, clean: stripNonAlnum },
  { countryCode: "PL", countryName: "Poland", idName: "NIP", format: "10 digits", example: "1234567890", regex: /^\d{10}$/, clean: stripNonAlnum },
  { countryCode: "CH", countryName: "Switzerland", idName: "UID", format: "CHE-XXX.XXX.XXX", example: "CHE-123.456.789", regex: /^CHE\d{9}$/, clean: stripNonAlnum },
  { countryCode: "AT", countryName: "Austria", idName: "VAT", format: "ATU + 8 digits", example: "ATU12345678", regex: /^ATU\d{8}$/, clean: stripNonAlnum },
  { countryCode: "RU", countryName: "Russia", idName: "INN", format: "10 or 12 digits", example: "1234567890", regex: /^\d{10}(\d{2})?$/, clean: stripNonAlnum },
  { countryCode: "TR", countryName: "Turkey", idName: "VKN", format: "10 digits", example: "1234567890", regex: /^\d{10}$/, clean: stripNonAlnum },
  { countryCode: "EG", countryName: "Egypt", idName: "Tax Registration No.", format: "9 digits", example: "123456789", regex: /^\d{9}$/, clean: stripNonAlnum },
  { countryCode: "KE", countryName: "Kenya", idName: "PIN", format: "1 letter + 9 digits + 1 letter", example: "A123456789B", regex: /^[A-Z]\d{9}[A-Z]$/, clean: stripNonAlnum },
  { countryCode: "GH", countryName: "Ghana", idName: "TIN", format: "1 letter + 10 digits", example: "C1234567890", regex: /^[A-Z]\d{10}$/, clean: stripNonAlnum },
  { countryCode: "AR", countryName: "Argentina", idName: "CUIT", format: "XX-XXXXXXXX-X", example: "20-12345678-9", regex: /^\d{11}$/, clean: stripNonAlnum },
  { countryCode: "CL", countryName: "Chile", idName: "RUT", format: "XX.XXX.XXX-X", example: "76.123.456-9", regex: /^\d{7,8}[\dK]$/, clean: stripNonAlnum },
  { countryCode: "CO", countryName: "Colombia", idName: "NIT", format: "9-10 digits - check digit", example: "900123456-7", regex: /^\d{9,10}$/, clean: stripNonAlnum },
  { countryCode: "PE", countryName: "Peru", idName: "RUC", format: "11 digits", example: "20123456789", regex: /^\d{11}$/, clean: stripNonAlnum },
  { countryCode: "UA", countryName: "Ukraine", idName: "EDRPOU", format: "8 digits", example: "12345678", regex: /^\d{8}$/, clean: stripNonAlnum },
  { countryCode: "IL", countryName: "Israel", idName: "Company Number", format: "9 digits", example: "123456789", regex: /^\d{9}$/, clean: stripNonAlnum },
  { countryCode: "MY", countryName: "Malaysia", idName: "Business Registration No.", format: "12 digits", example: "201912345678", regex: /^\d{12}$/, clean: stripNonAlnum },
];

export const taxIdRules: TaxIdRule[] = [...withChecksum, ...formatOnly].sort((a, b) =>
  a.countryName.localeCompare(b.countryName)
);

export const countriesWithChecksum = new Set(withChecksum.map((r) => r.countryCode));
