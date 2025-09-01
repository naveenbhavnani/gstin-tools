export type GstStateCode =
  | '01' | '02' | '03' | '04' | '05' | '06' | '07' | '08' | '09' | '10'
  | '11' | '12' | '13' | '14' | '15' | '16' | '17' | '18' | '19' | '20'
  | '21' | '22' | '23' | '24' | '26' | '27' | '28' | '29' | '30'
  | '31' | '32' | '33' | '34' | '35' | '36' | '37' | '38'
  | '97' | '99';

export type PanType =
  | 'P' // Individual
  | 'C' // Company
  | 'H' // HUF (Hindu Undivided Family)
  | 'F' // Firm
  | 'A' // AOP (Association of Persons)
  | 'B' // BOI (Body of Individuals)
  | 'L' // Local Authority
  | 'J' // AJP (Artificial Juridical Person)
  | 'G' // Government
  | 'T' // Trust
  | 'N' // Non-Resident
  | 'K'; // Krish (legacy)

export interface ParsedGSTIN {
  raw: string;
  stateCode: GstStateCode;
  stateName: string;
  pan: string;
  panType: PanType;
  entity: string;
  defaultZ: 'Z';
  checkDigit: string;
}

export type ValidateIssue =
  | { code: 'length'; message: string }
  | { code: 'format'; message: string }
  | { code: 'state'; message: string }
  | { code: 'pan'; message: string }
  | { code: 'entity'; message: string }
  | { code: 'defaultZ'; message: string }
  | { code: 'checksum'; message: string };

export interface ValidateOptions {
  allowSpecialStates?: boolean;
  collectAllIssues?: boolean;
  normalizeInput?: boolean;
}

export interface ValidateResult {
  ok: boolean;
  parsed?: ParsedGSTIN;
  issues?: ValidateIssue[];
}

export interface PanValidationResult {
  ok: boolean;
  type?: PanType;
}