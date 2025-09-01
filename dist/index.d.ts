import { G as GstStateCode } from './types-CvhNKY3b.js';
export { P as PanType, d as PanValidationResult, a as ParsedGSTIN, V as ValidateIssue, b as ValidateOptions, c as ValidateResult } from './types-CvhNKY3b.js';
export { DEPRECATED_STATE_CODES, GST_STATE_CODES, gstStateName, isValidStateCode } from './state-codes.js';
export { computeCheckDigit, verifyCheckDigit } from './checksum.js';
export { isValidGSTIN, parseGSTIN, validateGSTIN } from './validation.js';
export { PAN_TYPE_LABELS, extractPAN, getPanTypeLabel, isEntityCodeValid, maskGSTIN, normalizeGSTIN, validatePAN } from './helpers.js';

declare function fromComponents(stateCode: GstStateCode, pan: string, entity: string, defaultZ?: 'Z'): string;

export { GstStateCode, fromComponents };
