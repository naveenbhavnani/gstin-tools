import { G as GstStateCode } from './types-CvhNKY3b.mjs';
export { P as PanType, d as PanValidationResult, a as ParsedGSTIN, V as ValidateIssue, b as ValidateOptions, c as ValidateResult } from './types-CvhNKY3b.mjs';
export { DEPRECATED_STATE_CODES, GST_STATE_CODES, gstStateName, isValidStateCode } from './state-codes.mjs';
export { computeCheckDigit, verifyCheckDigit } from './checksum.mjs';
export { isValidGSTIN, parseGSTIN, validateGSTIN } from './validation.mjs';
export { PAN_TYPE_LABELS, extractPAN, getPanTypeLabel, isEntityCodeValid, maskGSTIN, normalizeGSTIN, validatePAN } from './helpers.mjs';

declare function fromComponents(stateCode: GstStateCode, pan: string, entity: string, defaultZ?: 'Z'): string;

export { GstStateCode, fromComponents };
