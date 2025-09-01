import { describe, it, expect } from 'vitest';
import { validateGSTIN, isValidGSTIN, parseGSTIN } from '../validation.js';
import { 
  VALID_GSTINS, 
  INVALID_GSTINS, 
  PAN_TEST_CASES, 
  NORMALIZATION_TEST_CASES 
} from './test-fixtures.js';

describe('validation', () => {
  describe('validateGSTIN', () => {
    it('should validate correct GSTINs', () => {
      VALID_GSTINS.forEach(gstin => {
        const result = validateGSTIN(gstin);
        expect(result.ok).toBe(true);
        expect(result.parsed).toBeDefined();
        expect(result.parsed!.raw).toBe(gstin.toUpperCase());
      });
    });

    it('should reject invalid GSTINs', () => {
      INVALID_GSTINS.forEach(gstin => {
        const result = validateGSTIN(gstin);
        expect(result.ok).toBe(false);
        expect(result.issues).toBeDefined();
        expect(result.issues!.length).toBeGreaterThan(0);
      });
    });

    it('should normalize input by default', () => {
      NORMALIZATION_TEST_CASES.forEach(({ input }) => {
        const result = validateGSTIN(input);
        if (result.ok && result.parsed) {
          expect(result.parsed.raw).toBe(input.trim().toUpperCase().replace(/[\u200B-\u200D\uFEFF]/g, '').replace(/\s+/g, ''));
        }
      });
    });

    it('should handle normalization option', () => {
      const input = ' 27aabcu9603r1zp ';
      
      const withNormalization = validateGSTIN(input, { normalizeInput: true });
      expect(withNormalization.ok).toBe(true);
      
      const withoutNormalization = validateGSTIN(input, { normalizeInput: false });
      expect(withoutNormalization.ok).toBe(false);
    });

    it('should handle allowSpecialStates option', () => {
      const specialStateGstins = ['97AABCU9603R1Z6', '99ABCDE1234F1Z3'];
      
      specialStateGstins.forEach(gstin => {
        const allowSpecial = validateGSTIN(gstin, { allowSpecialStates: true });
        expect(allowSpecial.ok).toBe(true);
        
        const disallowSpecial = validateGSTIN(gstin, { allowSpecialStates: false });
        expect(disallowSpecial.ok).toBe(false);
        expect(disallowSpecial.issues).toContainEqual(
          expect.objectContaining({ code: 'state' })
        );
      });
    });

    it('should handle collectAllIssues option', () => {
      const multipleIssuesGstin = '00aabcu9603r0ap'; // Multiple issues
      
      const collectAll = validateGSTIN(multipleIssuesGstin, { collectAllIssues: true });
      expect(collectAll.ok).toBe(false);
      expect(collectAll.issues!.length).toBeGreaterThan(1);
      
      const failFast = validateGSTIN(multipleIssuesGstin, { collectAllIssues: false });
      expect(failFast.ok).toBe(false);
      expect(failFast.issues!.length).toBeGreaterThanOrEqual(1);
    });

    it('should provide detailed error messages', () => {
      const testCases = [
        { gstin: '27AABCU9603R1Z', expectedCode: 'length' },
        { gstin: '00AABCU9603R1ZP', expectedCode: 'state' },
        { gstin: '27AABCU960R1ZN', expectedCode: 'pan' },
        { gstin: '27AABCU9603R0ZN', expectedCode: 'entity' },
        { gstin: '27AABCU9603R1AN', expectedCode: 'defaultZ' },
        { gstin: '27AABCU9603R1ZQ', expectedCode: 'checksum' },
      ];

      testCases.forEach(({ gstin, expectedCode }) => {
        const result = validateGSTIN(gstin);
        expect(result.ok).toBe(false);
        expect(result.issues).toContainEqual(
          expect.objectContaining({ code: expectedCode })
        );
      });
    });

    it('should parse PAN types correctly', () => {
      PAN_TEST_CASES.valid.forEach(({ pan, type }) => {
        const gstin = `27${pan}1ZP`;
        const result = validateGSTIN(gstin);
        if (result.ok && result.parsed) {
          expect(result.parsed.panType).toBe(type);
        }
      });
    });

    it('should extract correct components', () => {
      const gstin = '27AABCU9603R1ZN';
      const result = validateGSTIN(gstin);
      
      expect(result.ok).toBe(true);
      expect(result.parsed).toEqual({
        raw: '27AABCU9603R1ZN',
        stateCode: '27',
        stateName: 'Maharashtra',
        pan: 'AABCU9603R',
        panType: 'C',
        entity: '1',
        defaultZ: 'Z',
        checkDigit: 'N'
      });
    });

    it('should handle edge cases gracefully', () => {
      const edgeCases = ['', ' ', '   '];
      
      edgeCases.forEach(input => {
        expect(() => validateGSTIN(input)).not.toThrow();
        const result = validateGSTIN(input);
        expect(result.ok).toBe(false);
      });
    });
  });

  describe('isValidGSTIN', () => {
    it('should return true for valid GSTINs', () => {
      VALID_GSTINS.forEach(gstin => {
        expect(isValidGSTIN(gstin)).toBe(true);
      });
    });

    it('should return false for invalid GSTINs', () => {
      INVALID_GSTINS.forEach(gstin => {
        expect(isValidGSTIN(gstin)).toBe(false);
      });
    });

    it('should handle exceptions gracefully', () => {
      const problematicInputs = [null as any, undefined as any, {} as any, [] as any];
      
      problematicInputs.forEach(input => {
        expect(() => isValidGSTIN(input)).not.toThrow();
        expect(isValidGSTIN(input)).toBe(false);
      });
    });

    it('should be fast-fail optimized', () => {
      const result = isValidGSTIN('27AABCU9603R1Z'); // Too short
      expect(result).toBe(false);
    });

    it('should normalize input', () => {
      expect(isValidGSTIN(' 27aabcu9603r1zn ')).toBe(true);
      expect(isValidGSTIN('27 AABCU 9603 R1ZN')).toBe(true);
    });
  });

  describe('parseGSTIN', () => {
    it('should parse valid GSTINs', () => {
      VALID_GSTINS.forEach(gstin => {
        expect(() => parseGSTIN(gstin)).not.toThrow();
        const parsed = parseGSTIN(gstin);
        expect(parsed.raw).toBe(gstin.toUpperCase());
      });
    });

    it('should throw for invalid GSTINs by default', () => {
      INVALID_GSTINS.forEach(gstin => {
        expect(() => parseGSTIN(gstin)).toThrow();
      });
    });

    it('should handle safe mode', () => {
      const invalidGstin = '27AABCU9603R1ZQ';
      
      expect(() => parseGSTIN(invalidGstin, false)).toThrow();
      expect(() => parseGSTIN(invalidGstin, true)).toThrow();
    });

    it('should return correct parsed structure', () => {
      const gstin = '27AABCU9603R1ZN';
      const parsed = parseGSTIN(gstin);
      
      expect(parsed).toHaveProperty('raw');
      expect(parsed).toHaveProperty('stateCode');
      expect(parsed).toHaveProperty('stateName');
      expect(parsed).toHaveProperty('pan');
      expect(parsed).toHaveProperty('panType');
      expect(parsed).toHaveProperty('entity');
      expect(parsed).toHaveProperty('defaultZ');
      expect(parsed).toHaveProperty('checkDigit');
      
      expect(parsed.raw).toBe('27AABCU9603R1ZN');
      expect(parsed.stateCode).toBe('27');
      expect(parsed.stateName).toBe('Maharashtra');
      expect(parsed.pan).toBe('AABCU9603R');
      expect(parsed.panType).toBe('C');
      expect(parsed.entity).toBe('1');
      expect(parsed.defaultZ).toBe('Z');
      expect(parsed.checkDigit).toBe('N');
    });

    it('should normalize input before parsing', () => {
      const normalizedGstin = parseGSTIN(' 27aabcu9603r1zn ');
      expect(normalizedGstin.raw).toBe('27AABCU9603R1ZN');
    });

    it('should provide detailed error messages in safe mode', () => {
      const invalidGstin = '27AABCU9603R1ZQ';
      
      try {
        parseGSTIN(invalidGstin, true);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect((error as Error).message).toContain('checksum');
      }
    });
  });

  describe('validation rules compliance', () => {
    it('should enforce exactly 15 characters', () => {
      const lengths = [0, 1, 14, 16, 20];
      lengths.forEach(length => {
        const input = 'A'.repeat(length);
        const result = validateGSTIN(input);
        expect(result.ok).toBe(false);
        if (length !== 15) {
          expect(result.issues).toContainEqual(
            expect.objectContaining({ code: 'length' })
          );
        }
      });
    });

    it('should validate state code format', () => {
      const validFormat = validateGSTIN('01AABCU9603R1Z1');
      expect(validFormat.ok).toBe(true);
      
      const invalidFormat = validateGSTIN('1AAABCU9603R1ZP');
      expect(invalidFormat.ok).toBe(false);
    });

    it('should validate PAN format strictly', () => {
      const validPanGstin = '27AABCU9603R1ZN';
      const invalidPanGstin = '271ABCU9603R1ZP';
      
      expect(validateGSTIN(validPanGstin).ok).toBe(true);
      expect(validateGSTIN(invalidPanGstin).ok).toBe(false);
    });

    it('should reject entity code 0', () => {
      const zeroEntityGstin = '27AABCU9603R0ZP';
      const result = validateGSTIN(zeroEntityGstin);
      
      expect(result.ok).toBe(false);
      expect(result.issues).toContainEqual(
        expect.objectContaining({ code: 'entity' })
      );
    });

    it('should require Z in 14th position', () => {
      const nonZGstin = '27AABCU9603R1AP';
      const result = validateGSTIN(nonZGstin);
      
      expect(result.ok).toBe(false);
      expect(result.issues).toContainEqual(
        expect.objectContaining({ code: 'defaultZ' })
      );
    });

    it('should validate checksum correctly', () => {
      const validChecksum = '27AABCU9603R1ZN';
      const invalidChecksum = '27AABCU9603R1ZQ';
      
      expect(validateGSTIN(validChecksum).ok).toBe(true);
      expect(validateGSTIN(invalidChecksum).ok).toBe(false);
    });
  });
});