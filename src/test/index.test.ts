import { describe, it, expect } from 'vitest';
import {
  validateGSTIN,
  isValidGSTIN,
  parseGSTIN,
  computeCheckDigit,
  verifyCheckDigit,
  fromComponents,
  gstStateName,
  isValidStateCode,
  validatePAN,
  extractPAN,
  maskGSTIN,
  normalizeGSTIN,
  GST_STATE_CODES,
  DEPRECATED_STATE_CODES,
  PAN_TYPE_LABELS,
  type GstStateCode,
  type PanType,
  type ParsedGSTIN,
  type ValidateResult,
  type ValidateOptions,
  type PanValidationResult
} from '../index.js';

describe('index exports', () => {
  it('should export all functions', () => {
    expect(typeof validateGSTIN).toBe('function');
    expect(typeof isValidGSTIN).toBe('function');
    expect(typeof parseGSTIN).toBe('function');
    expect(typeof computeCheckDigit).toBe('function');
    expect(typeof verifyCheckDigit).toBe('function');
    expect(typeof fromComponents).toBe('function');
    expect(typeof gstStateName).toBe('function');
    expect(typeof isValidStateCode).toBe('function');
    expect(typeof validatePAN).toBe('function');
    expect(typeof extractPAN).toBe('function');
    expect(typeof maskGSTIN).toBe('function');
    expect(typeof normalizeGSTIN).toBe('function');
  });

  it('should export all constants', () => {
    expect(typeof GST_STATE_CODES).toBe('object');
    expect(Array.isArray(DEPRECATED_STATE_CODES)).toBe(true);
    expect(typeof PAN_TYPE_LABELS).toBe('object');
  });

  it('should provide working API as per specification', () => {
    const validGstin = '27AABCU9603R1ZP';
    
    expect(isValidGSTIN(validGstin)).toBe(true);
    
    const result = validateGSTIN(validGstin);
    expect(result.ok).toBe(true);
    expect(result.parsed).toBeDefined();
    
    const parsed = parseGSTIN(validGstin);
    expect(parsed.raw).toBe(validGstin);
    expect(parsed.stateCode).toBe('27');
    expect(parsed.stateName).toBe('Maharashtra');
    expect(parsed.pan).toBe('AABCU9603R');
    expect(parsed.panType).toBe('C');
    expect(parsed.entity).toBe('1');
    expect(parsed.defaultZ).toBe('Z');
    expect(parsed.checkDigit).toBe('P');
    
    const checkDigit = computeCheckDigit('27AABCU9603R1Z');
    expect(checkDigit).toBe('P');
    
    const generated = fromComponents('27', 'AABCU9603R', '1');
    expect(generated).toBe(validGstin);
  });

  it('should provide complete example from specification', () => {
    expect(isValidGSTIN('27AABCU9603R1ZP')).toBe(true);
    
    const res = validateGSTIN('29ABCDE1234F1Z5');
    expect(res.ok).toBe(false);
    
    expect(() => parseGSTIN('07AAACB2894M1Z0')).not.toThrow();
    
    expect(computeCheckDigit('27AABCU9603R1Z')).toBe('P');
    
    expect(fromComponents('27', 'AABCU9603R', '1')).toBe('27AABCU9603R1ZP');
  });

  it('should handle state code operations', () => {
    expect(gstStateName('27')).toBe('Maharashtra');
    expect(gstStateName('97')).toBe('Other Territory');
    expect(gstStateName('99')).toBe('Centre Jurisdiction');
    
    expect(isValidStateCode('27')).toBe(true);
    expect(isValidStateCode('97')).toBe(true);
    expect(isValidStateCode('25')).toBe(false);
  });

  it('should handle PAN operations', () => {
    const panResult = validatePAN('AABCU9603R');
    expect(panResult.ok).toBe(true);
    expect(panResult.type).toBe('C');
    
    expect(extractPAN('27AABCU9603R1ZP')).toBe('AABCU9603R');
  });

  it('should handle masking operations', () => {
    expect(maskGSTIN('27AABCU9603R1ZP')).toBe('************1ZP');
    expect(maskGSTIN('27AABCU9603R1ZP', 'show-pan-only')).toBe('**AABCU9603R***');
  });

  it('should handle normalization', () => {
    expect(normalizeGSTIN(' 27aabcu9603r1zp ')).toBe('27AABCU9603R1ZP');
  });

  describe('type exports', () => {
    it('should allow proper typing', () => {
      const stateCode: GstStateCode = '27';
      const panType: PanType = 'C';
      
      const parsed: ParsedGSTIN = {
        raw: '27AABCU9603R1ZN',
        stateCode: '27',
        stateName: 'Maharashtra',
        pan: 'AABCU9603R',
        panType: 'C',
        entity: '1',
        defaultZ: 'Z',
        checkDigit: 'N'
      };
      
      expect(stateCode).toBe('27');
      expect(panType).toBe('C');
      expect(parsed.stateCode).toBe('27');
      
      const options: ValidateOptions = {
        allowSpecialStates: true,
        collectAllIssues: true,
        normalizeInput: true
      };
      
      const result: ValidateResult = validateGSTIN('27AABCU9603R1ZN', options);
      expect(result.ok).toBe(true);
      
      const panResult: PanValidationResult = validatePAN('AABCU9603R');
      expect(panResult.ok).toBe(true);
    });
  });
});