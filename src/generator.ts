import type { GstStateCode, PanType } from './types.js';
import { isValidStateCode } from './state-codes.js';
import { computeCheckDigit } from './checksum.js';

const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const ENTITY_REGEX = /^[1-9A-Z]$/;

function validatePanFormat(pan: string): boolean {
  return PAN_REGEX.test(pan);
}

function validateEntityCode(entity: string): boolean {
  return ENTITY_REGEX.test(entity) && entity !== '0';
}

export function fromComponents(
  stateCode: GstStateCode,
  pan: string,
  entity: string,
  defaultZ: 'Z' = 'Z'
): string {
  const normalizedStateCode = stateCode.toUpperCase();
  const normalizedPan = pan.toUpperCase();
  const normalizedEntity = entity.toUpperCase();

  if (!isValidStateCode(normalizedStateCode)) {
    throw new Error(`Invalid state code: ${stateCode}`);
  }

  if (!validatePanFormat(normalizedPan)) {
    throw new Error(`Invalid PAN format: ${pan}. Must match AAAAA9999A pattern`);
  }

  if (!validateEntityCode(normalizedEntity)) {
    throw new Error(`Invalid entity code: ${entity}. Must be 1-9 or A-Z (0 is invalid)`);
  }

  if (defaultZ !== 'Z') {
    throw new Error(`Invalid defaultZ: ${defaultZ}. Must be 'Z' for regular taxpayers`);
  }

  const first14 = normalizedStateCode + normalizedPan + normalizedEntity + defaultZ;
  const checkDigit = computeCheckDigit(first14);

  return first14 + checkDigit;
}