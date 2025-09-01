import type { ValidateOptions, ValidateResult, ValidateIssue, PanType, GstStateCode, ParsedGSTIN } from './types.js';
import { isValidStateCode, gstStateName } from './state-codes.js';
import { verifyCheckDigit, computeCheckDigit } from './checksum.js';

const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const ENTITY_REGEX = /^[1-9A-Z]$/;

function normalizeInput(input: string): string {
  return input
    .trim()
    .toUpperCase()
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, '');
}

function validatePanFormat(pan: string): boolean {
  return PAN_REGEX.test(pan);
}

function getPanType(pan: string): PanType | undefined {
  if (!validatePanFormat(pan)) {
    return undefined;
  }
  
  const fourthChar = pan[3] as PanType;
  const validPanTypes: PanType[] = ['P', 'C', 'H', 'F', 'A', 'B', 'L', 'J', 'G', 'T', 'N', 'K'];
  
  return validPanTypes.includes(fourthChar) ? fourthChar : fourthChar;
}

export function validateGSTIN(input: string, opts: ValidateOptions = {}): ValidateResult {
  const {
    allowSpecialStates = true,
    collectAllIssues = true,
    normalizeInput: shouldNormalize = true
  } = opts;

  const normalized = shouldNormalize ? normalizeInput(input) : input;
  const issues: ValidateIssue[] = [];

  if (normalized.length !== 15) {
    return {
      ok: false,
      issues: [{ code: 'length', message: 'GSTIN must be exactly 15 characters' }]
    };
  }

  const stateCode = normalized.slice(0, 2);
  if (!isValidStateCode(stateCode, { allowSpecial: allowSpecialStates })) {
    issues.push({
      code: 'state',
      message: 'Unknown or deprecated state/UT code (first two digits)'
    });
    
    if (!collectAllIssues) {
      return { ok: false, issues };
    }
  }

  const pan = normalized.slice(2, 12);
  if (!validatePanFormat(pan)) {
    issues.push({
      code: 'pan',
      message: 'PAN block (positions 3–12) must match AAAAA9999A'
    });
    
    if (!collectAllIssues) {
      return { ok: false, issues };
    }
  }

  const entity = normalized[12]!;
  if (!ENTITY_REGEX.test(entity) || entity === '0') {
    issues.push({
      code: 'entity',
      message: '13th character must be 1–9 then A–Z (0 invalid)'
    });
    
    if (!collectAllIssues) {
      return { ok: false, issues };
    }
  }

  const defaultZ = normalized[13]!;
  if (defaultZ !== 'Z') {
    issues.push({
      code: 'defaultZ',
      message: "14th character must be 'Z' for regular taxpayers"
    });
    
    if (!collectAllIssues) {
      return { ok: false, issues };
    }
  }

  if (!verifyCheckDigit(normalized)) {
    try {
      const expected = computeCheckDigit(normalized.slice(0, 14));
      issues.push({
        code: 'checksum',
        message: `Checksum (15th char) does not match computed value. Expected: ${expected}, got: ${normalized[14]!}`
      });
    } catch {
      issues.push({
        code: 'checksum',
        message: 'Checksum (15th char) does not match computed value'
      });
    }
    
    if (!collectAllIssues) {
      return { ok: false, issues };
    }
  }

  const ok = issues.length === 0;

  if (ok) {
    const stateName = gstStateName(stateCode as GstStateCode) || 'Unknown';
    const panType = getPanType(pan);
    
    const parsed: ParsedGSTIN = {
      raw: normalized,
      stateCode: stateCode as GstStateCode,
      stateName,
      pan,
      panType: panType || pan[3]! as PanType,
      entity,
      defaultZ: 'Z',
      checkDigit: normalized[14]!
    };

    return {
      ok: true,
      parsed,
      ...(collectAllIssues ? { issues: [] } : {})
    };
  }

  return { ok: false, issues };
}

export function isValidGSTIN(input: string): boolean {
  try {
    const result = validateGSTIN(input, { collectAllIssues: false });
    return result.ok;
  } catch {
    return false;
  }
}

export function parseGSTIN(input: string, safe = false): ParsedGSTIN {
  const result = validateGSTIN(input);
  
  if (!result.ok || !result.parsed) {
    if (safe) {
      const errorMessages = result.issues?.map(issue => issue.message).join('; ') || 'Invalid GSTIN';
      throw new Error(`Failed to parse GSTIN: ${errorMessages}`);
    }
    throw new Error('Invalid GSTIN format');
  }
  
  return result.parsed;
}