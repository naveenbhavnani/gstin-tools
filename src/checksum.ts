const CODEPOINT = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const CODE_MAP: Record<string, number> = Object.fromEntries(
  Array.from(CODEPOINT).map((c, i) => [c, i])
);

export function computeCheckDigit(first14: string): string {
  const normalized = first14.toUpperCase();
  
  if (normalized.length !== 14) {
    throw new Error('Input must be exactly 14 characters');
  }

  let sum = 0;
  let weight = 2;

  for (let i = normalized.length - 1; i >= 0; i--) {
    const char = normalized[i]!;
    const codePoint = CODE_MAP[char];
    
    if (codePoint === undefined) {
      throw new Error(`Invalid character '${char}' at position ${i + 1}. Only A-Z and 0-9 are allowed.`);
    }
    
    const product = codePoint * weight;
    sum += Math.floor(product / 36) + (product % 36);
    
    weight = weight === 2 ? 1 : 2;
  }

  const checkCodePoint = (36 - (sum % 36)) % 36;
  return CODEPOINT[checkCodePoint]!;
}

export function verifyCheckDigit(gstin: string): boolean {
  if (gstin.length !== 15) {
    return false;
  }
  
  try {
    const first14 = gstin.slice(0, 14);
    const providedCheckDigit = gstin[14]!.toUpperCase();
    const computedCheckDigit = computeCheckDigit(first14);
    
    return providedCheckDigit === computedCheckDigit;
  } catch {
    return false;
  }
}