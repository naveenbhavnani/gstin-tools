import { P as PanType, d as PanValidationResult } from './types-CvhNKY3b.mjs';

declare const PAN_TYPE_LABELS: Record<PanType, string>;
declare function validatePAN(pan: string): PanValidationResult;
declare function extractPAN(gstin: string): string | undefined;
declare function maskGSTIN(gstin: string, mode?: 'show-last-3' | 'show-pan-only'): string;
declare function getPanTypeLabel(panType: PanType): string;
declare function isEntityCodeValid(entity: string): boolean;
declare function normalizeGSTIN(input: string): string;

export { PAN_TYPE_LABELS, extractPAN, getPanTypeLabel, isEntityCodeValid, maskGSTIN, normalizeGSTIN, validatePAN };
