import { describe, it, expect } from 'vitest';
import {
  PAN_TYPE_LABELS,
  validatePAN,
  extractPAN,
  maskGSTIN,
  getPanTypeLabel,
  isEntityCodeValid,
  normalizeGSTIN
} from '../helpers.js';
import { PAN_TEST_CASES, MASKING_TEST_CASES, NORMALIZATION_TEST_CASES } from './test-fixtures.js';

describe('helpers', () => {
  describe('PAN_TYPE_LABELS', () => {
    it('should contain all PAN types', () => {
      const expectedTypes = ['P', 'C', 'H', 'F', 'A', 'B', 'L', 'J', 'G', 'T', 'N', 'K'];
      
      expectedTypes.forEach(type => {
        expect(PAN_TYPE_LABELS[type as keyof typeof PAN_TYPE_LABELS]).toBeDefined();
        expect(typeof PAN_TYPE_LABELS[type as keyof typeof PAN_TYPE_LABELS]).toBe('string');
      });
    });

    it('should have meaningful labels', () => {
      expect(PAN_TYPE_LABELS.P).toBe('Individual');
      expect(PAN_TYPE_LABELS.C).toBe('Company');
      expect(PAN_TYPE_LABELS.H).toBe('HUF (Hindu Undivided Family)');
      expect(PAN_TYPE_LABELS.F).toBe('Firm');
      expect(PAN_TYPE_LABELS.A).toBe('AOP (Association of Persons)');
      expect(PAN_TYPE_LABELS.B).toBe('BOI (Body of Individuals)');
      expect(PAN_TYPE_LABELS.L).toBe('Local Authority');
      expect(PAN_TYPE_LABELS.J).toBe('Artificial Juridical Person');
      expect(PAN_TYPE_LABELS.G).toBe('Government');
      expect(PAN_TYPE_LABELS.T).toBe('Trust');
      expect(PAN_TYPE_LABELS.N).toBe('Non-Resident');
      expect(PAN_TYPE_LABELS.K).toBe('Krish (legacy category)');
    });
  });

  describe('validatePAN', () => {
    it('should validate correct PAN formats', () => {
      PAN_TEST_CASES.valid.forEach(({ pan, type }) => {
        const result = validatePAN(pan);
        expect(result.ok).toBe(true);
        expect(result.type).toBe(type);
      });
    });

    it('should reject incorrect PAN formats', () => {
      PAN_TEST_CASES.invalid.forEach(pan => {
        const result = validatePAN(pan);
        expect(result.ok).toBe(false);
        expect(result.type).toBeUndefined();
      });
    });

    it('should normalize input to uppercase', () => {
      const lowercase = validatePAN('aabcu9603r');
      const uppercase = validatePAN('AABCU9603R');
      
      expect(lowercase.ok).toBe(true);
      expect(uppercase.ok).toBe(true);
      expect(lowercase.type).toBe(uppercase.type);
    });

    it('should trim whitespace', () => {
      const withSpaces = validatePAN('  AABCU9603R  ');
      const withoutSpaces = validatePAN('AABCU9603R');
      
      expect(withSpaces.ok).toBe(true);
      expect(withoutSpaces.ok).toBe(true);
      expect(withSpaces.type).toBe(withoutSpaces.type);
    });

    it('should handle edge cases', () => {
      const edgeCases = ['', '   ', 'A', 'AAAAAAAAA', 'AAAAAAAAAA'];
      
      edgeCases.forEach(pan => {
        const result = validatePAN(pan);
        expect(result.ok).toBe(false);
      });
    });

    it('should identify PAN types correctly', () => {
      const panTypes = ['P', 'C', 'H', 'F', 'A', 'B', 'L', 'J', 'G', 'T', 'N', 'K'];
      
      panTypes.forEach(type => {
        const pan = `AABC${type}9603R`;
        const result = validatePAN(pan);
        expect(result.ok).toBe(true);
        expect(result.type).toBe(type);
      });
    });

    it('should handle unknown PAN types gracefully', () => {
      const unknownType = 'ABCXE9603R'; // X is not a standard PAN type
      const result = validatePAN(unknownType);
      expect(result.ok).toBe(true);
      expect(result.type).toBe('X');
    });
  });

  describe('extractPAN', () => {
    it('should extract PAN from valid GSTINs', () => {
      const testCases = [
        { gstin: '27AABCU9603R1ZP', expected: 'AABCU9603R' },
        { gstin: '01ABCDE1234F2ZQ', expected: 'ABCDE1234F' },
        { gstin: '29FGHIJ5678L3ZR', expected: 'FGHIJ5678L' },
      ];

      testCases.forEach(({ gstin, expected }) => {
        const result = extractPAN(gstin);
        expect(result).toBe(expected);
      });
    });

    it('should return undefined for invalid GSTINs', () => {
      const invalidGstins = [
        '27AABCU9603R1Z', // Too short
        '27AABCU9603R1ZPX', // Too long
        '271ABCU9603R1ZP', // Invalid PAN format
        '', // Empty
      ];

      invalidGstins.forEach(gstin => {
        const result = extractPAN(gstin);
        expect(result).toBeUndefined();
      });
    });

    it('should normalize input', () => {
      const lowercase = extractPAN('27aabcu9603r1zp');
      const withSpaces = extractPAN('  27AABCU9603R1ZP  ');
      
      expect(lowercase).toBe('AABCU9603R');
      expect(withSpaces).toBe('AABCU9603R');
    });

    it('should validate extracted PAN format', () => {
      const invalidPanGstin = '2712ABCU9603R1ZP';
      const result = extractPAN(invalidPanGstin);
      expect(result).toBeUndefined();
    });
  });

  describe('maskGSTIN', () => {
    it('should mask with show-last-3 mode', () => {
      MASKING_TEST_CASES.forEach(({ gstin, showLast3 }) => {
        const result = maskGSTIN(gstin, 'show-last-3');
        expect(result).toBe(showLast3);
      });
    });

    it('should mask with show-pan-only mode', () => {
      MASKING_TEST_CASES.forEach(({ gstin, showPanOnly }) => {
        const result = maskGSTIN(gstin, 'show-pan-only');
        expect(result).toBe(showPanOnly);
      });
    });

    it('should default to show-last-3 mode', () => {
      const gstin = '27AABCU9603R1ZP';
      const defaultMode = maskGSTIN(gstin);
      const explicitMode = maskGSTIN(gstin, 'show-last-3');
      
      expect(defaultMode).toBe(explicitMode);
      expect(defaultMode).toBe('************1ZP');
    });

    it('should handle invalid GSTIN lengths', () => {
      const shortGstin = '27AABCU9603R1Z';
      const longGstin = '27AABCU9603R1ZPX';
      
      const shortResult = maskGSTIN(shortGstin);
      const longResult = maskGSTIN(longGstin);
      
      expect(shortResult).toBe('***************');
      expect(longResult).toBe('****************');
    });

    it('should normalize input', () => {
      const lowercase = maskGSTIN('27aabcu9603r1zp');
      const withSpaces = maskGSTIN('  27AABCU9603R1ZP  ');
      
      expect(lowercase).toBe('************1ZP');
      expect(withSpaces).toBe('************1ZP');
    });

    it('should handle empty input', () => {
      const result = maskGSTIN('');
      expect(result).toBe('***************');
    });
  });

  describe('getPanTypeLabel', () => {
    it('should return correct labels for all PAN types', () => {
      const panTypes = ['P', 'C', 'H', 'F', 'A', 'B', 'L', 'J', 'G', 'T', 'N', 'K'];
      
      panTypes.forEach(type => {
        const label = getPanTypeLabel(type as any);
        expect(label).toBe(PAN_TYPE_LABELS[type as keyof typeof PAN_TYPE_LABELS]);
        expect(typeof label).toBe('string');
        expect(label.length).toBeGreaterThan(0);
      });
    });

    it('should return Unknown for invalid PAN types', () => {
      const invalidTypes = ['X', 'Y', 'Z', '1', '', ' '];
      
      invalidTypes.forEach(type => {
        const label = getPanTypeLabel(type as any);
        expect(label).toBe('Unknown');
      });
    });
  });

  describe('isEntityCodeValid', () => {
    it('should validate correct entity codes', () => {
      const validCodes = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'F', 'Z'];
      
      validCodes.forEach(code => {
        expect(isEntityCodeValid(code)).toBe(true);
      });
    });

    it('should reject invalid entity codes', () => {
      const invalidCodes = ['0', 'a', 'b', 'c', '10', '', ' ', '-', '_'];
      
      invalidCodes.forEach(code => {
        expect(isEntityCodeValid(code)).toBe(false);
      });
    });

    it('should normalize to uppercase', () => {
      expect(isEntityCodeValid('a')).toBe(true); // Should be normalized to 'A'
      expect(isEntityCodeValid('z')).toBe(true); // Should be normalized to 'Z'
    });

    it('should specifically reject 0', () => {
      expect(isEntityCodeValid('0')).toBe(false);
    });
  });

  describe('normalizeGSTIN', () => {
    it('should normalize inputs correctly', () => {
      NORMALIZATION_TEST_CASES.forEach(({ input, expected }) => {
        const result = normalizeGSTIN(input);
        expect(result).toBe(expected);
      });
    });

    it('should trim whitespace', () => {
      const input = '   27AABCU9603R1ZP   ';
      const result = normalizeGSTIN(input);
      expect(result).toBe('27AABCU9603R1ZP');
    });

    it('should convert to uppercase', () => {
      const input = '27aabcu9603r1zp';
      const result = normalizeGSTIN(input);
      expect(result).toBe('27AABCU9603R1ZP');
    });

    it('should remove invisible characters', () => {
      const input = '27\u200BAABCU9603R1ZP\uFEFF';
      const result = normalizeGSTIN(input);
      expect(result).toBe('27AABCU9603R1ZP');
    });

    it('should collapse spaces', () => {
      const input = '27 AABCU 9603 R1ZP';
      const result = normalizeGSTIN(input);
      expect(result).toBe('27AABCU9603R1ZP');
    });

    it('should handle multiple normalizations', () => {
      const input = '  27 aab\u200Bcu 9603 r1zp  \uFEFF';
      const result = normalizeGSTIN(input);
      expect(result).toBe('27AABCU9603R1ZP');
    });

    it('should handle empty input', () => {
      const result = normalizeGSTIN('');
      expect(result).toBe('');
    });

    it('should handle space-only input', () => {
      const result = normalizeGSTIN('   ');
      expect(result).toBe('');
    });
  });

  describe('helper function integration', () => {
    it('should work together for PAN validation and extraction', () => {
      const gstin = '27AABCP9603R1ZK';
      const extractedPan = extractPAN(gstin);
      
      expect(extractedPan).toBe('AABCP9603R');
      
      const panValidation = validatePAN(extractedPan!);
      expect(panValidation.ok).toBe(true);
      expect(panValidation.type).toBe('P');
      
      const typeLabel = getPanTypeLabel(panValidation.type!);
      expect(typeLabel).toBe('Individual');
    });

    it('should normalize before validation', () => {
      const unnormalizedGstin = ' 27aabcu9603r1zp ';
      const normalized = normalizeGSTIN(unnormalizedGstin);
      const extracted = extractPAN(normalized);
      
      expect(extracted).toBe('AABCU9603R');
    });

    it('should validate entity codes from real GSTINs', () => {
      const gstins = ['27AABCU9603R1ZP', '27AABCU9603RAZM', '27AABCU9603R9ZH'];
      
      gstins.forEach(gstin => {
        const entityCode = gstin[12];
        expect(isEntityCodeValid(entityCode)).toBe(true);
      });
    });
  });
});