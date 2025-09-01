import type { PanType, PanValidationResult } from './types.js';

const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

export const PAN_TYPE_LABELS: Record<PanType, string> = {
  P: 'Individual',
  C: 'Company',
  H: 'HUF (Hindu Undivided Family)',
  F: 'Firm',
  A: 'AOP (Association of Persons)',
  B: 'BOI (Body of Individuals)',
  L: 'Local Authority',
  J: 'Artificial Juridical Person',
  G: 'Government',
  T: 'Trust',
  N: 'Non-Resident',
  K: 'Krish (legacy category)',
};

export function validatePAN(pan: string): PanValidationResult {
  const normalized = pan.toUpperCase().trim();
  
  if (!PAN_REGEX.test(normalized)) {
    return { ok: false };
  }
  
  const fourthChar = normalized[3] as PanType;
  const validPanTypes: PanType[] = ['P', 'C', 'H', 'F', 'A', 'B', 'L', 'J', 'G', 'T', 'N', 'K'];
  
  return {
    ok: true,
    type: validPanTypes.includes(fourthChar) ? fourthChar : fourthChar
  };
}

export function extractPAN(gstin: string): string | undefined {
  const normalized = gstin.toUpperCase().trim();
  
  if (normalized.length !== 15) {
    return undefined;
  }
  
  const pan = normalized.slice(2, 12);
  const panValidation = validatePAN(pan);
  
  return panValidation.ok ? pan : undefined;
}

export function maskGSTIN(
  gstin: string,
  mode: 'show-last-3' | 'show-pan-only' = 'show-last-3'
): string {
  const normalized = gstin.toUpperCase().trim();
  
  if (normalized.length !== 15) {
    return '*'.repeat(Math.max(gstin.length, 15));
  }
  
  switch (mode) {
    case 'show-last-3':
      return '*'.repeat(12) + normalized.slice(-3);
    
    case 'show-pan-only':
      return '*'.repeat(2) + normalized.slice(2, 12) + '*'.repeat(3);
    
    default:
      return '*'.repeat(15);
  }
}

export function getPanTypeLabel(panType: PanType): string {
  return PAN_TYPE_LABELS[panType] || 'Unknown';
}

export function isEntityCodeValid(entity: string): boolean {
  const normalized = entity.toUpperCase();
  return /^[1-9A-Z]$/.test(normalized) && normalized !== '0';
}

export function normalizeGSTIN(input: string): string {
  return input
    .trim()
    .toUpperCase()
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, '');
}