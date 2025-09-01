import { describe, it, expect } from 'vitest';
import { computeCheckDigit, verifyCheckDigit } from '../checksum.js';
import { CHECKSUM_TEST_CASES, VALID_GSTINS } from './test-fixtures.js';

describe('checksum', () => {
  describe('computeCheckDigit', () => {
    it('should compute correct check digits for known cases', () => {
      CHECKSUM_TEST_CASES.forEach(({ input, expected }) => {
        expect(computeCheckDigit(input)).toBe(expected);
      });
    });

    it('should handle all valid alphanumeric characters', () => {
      const testInput = '0123456789ABCD';
      expect(() => computeCheckDigit(testInput)).not.toThrow();
      expect(typeof computeCheckDigit(testInput)).toBe('string');
      expect(computeCheckDigit(testInput).length).toBe(1);
    });

    it('should normalize input to uppercase', () => {
      const lowercase = '27aabcu9603r1z';
      const uppercase = '27AABCU9603R1Z';
      expect(computeCheckDigit(lowercase)).toBe(computeCheckDigit(uppercase));
    });

    it('should throw error for invalid length', () => {
      expect(() => computeCheckDigit('')).toThrow('Input must be exactly 14 characters');
      expect(() => computeCheckDigit('27AABCU9603R1')).toThrow('Input must be exactly 14 characters');
      expect(() => computeCheckDigit('27AABCU9603R1ZP')).toThrow('Input must be exactly 14 characters');
    });

    it('should throw error for invalid characters', () => {
      expect(() => computeCheckDigit('27AABCU9603R1@')).toThrow("Invalid character '@' at position 14");
      expect(() => computeCheckDigit('27AABCU9603R1-')).toThrow("Invalid character '-' at position 14");
      expect(() => computeCheckDigit('27AABCU9603R1 ')).toThrow("Invalid character ' ' at position 14");
    });

    it('should return valid codepoint (0-9, A-Z)', () => {
      const validCodepoints = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      CHECKSUM_TEST_CASES.forEach(({ input }) => {
        const result = computeCheckDigit(input);
        expect(validCodepoints.includes(result)).toBe(true);
      });
    });

    it('should be deterministic', () => {
      const input = '27AABCU9603R1Z';
      const result1 = computeCheckDigit(input);
      const result2 = computeCheckDigit(input);
      expect(result1).toBe(result2);
    });
  });

  describe('verifyCheckDigit', () => {
    it('should verify valid GSTINs', () => {
      VALID_GSTINS.forEach(gstin => {
        expect(verifyCheckDigit(gstin)).toBe(true);
      });
    });

    it('should reject invalid checksums', () => {
      const invalidChecksums = [
        '27AABCU9603R1ZQ', // Wrong checksum
        '27AABCU9603R1ZA', // Wrong checksum
        '27AABCU9603R1Z0', // Wrong checksum
      ];

      invalidChecksums.forEach(gstin => {
        expect(verifyCheckDigit(gstin)).toBe(false);
      });
    });

    it('should handle invalid length gracefully', () => {
      expect(verifyCheckDigit('')).toBe(false);
      expect(verifyCheckDigit('27AABCU9603R1Z')).toBe(false);
      expect(verifyCheckDigit('27AABCU9603R1ZPX')).toBe(false);
    });

    it('should handle invalid characters gracefully', () => {
      expect(verifyCheckDigit('27AABCU9603R1@P')).toBe(false);
      expect(verifyCheckDigit('27AABCU9603R1-P')).toBe(false);
    });

    it('should be case insensitive', () => {
      const lowercase = '27aabcu9603r1zp';
      const uppercase = '27AABCU9603R1ZP';
      expect(verifyCheckDigit(lowercase)).toBe(true);
      expect(verifyCheckDigit(uppercase)).toBe(true);
    });

    it('should verify round-trip consistency', () => {
      CHECKSUM_TEST_CASES.forEach(({ input }) => {
        const checkDigit = computeCheckDigit(input);
        const fullGstin = input + checkDigit;
        expect(verifyCheckDigit(fullGstin)).toBe(true);
      });
    });
  });

  describe('Luhn mod-36 algorithm implementation', () => {
    it('should follow the correct algorithm steps', () => {
      const input = '27AABCU9603R1Z';
      const expected = 'P';
      
      const result = computeCheckDigit(input);
      expect(result).toBe(expected);
    });

    it('should handle edge cases with all 0s and all Zs', () => {
      expect(() => computeCheckDigit('00000000000000')).not.toThrow();
      expect(() => computeCheckDigit('ZZZZZZZZZZZZZZ')).not.toThrow();
      
      const all0s = computeCheckDigit('00000000000000');
      const allZs = computeCheckDigit('ZZZZZZZZZZZZZZ');
      
      expect(typeof all0s).toBe('string');
      expect(typeof allZs).toBe('string');
      expect(all0s.length).toBe(1);
      expect(allZs.length).toBe(1);
    });

    it('should handle alternating weight pattern correctly', () => {
      const testCases = [
        '01234567890123',
        'ABCDEFGHIJKLMN',
        '0A1B2C3D4E5F67'
      ];

      testCases.forEach(input => {
        const result = computeCheckDigit(input);
        expect(typeof result).toBe('string');
        expect(result.length).toBe(1);
        expect('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'.includes(result)).toBe(true);
      });
    });
  });
});