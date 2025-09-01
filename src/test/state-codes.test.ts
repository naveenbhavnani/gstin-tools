import { describe, it, expect } from 'vitest';
import { 
  GST_STATE_CODES, 
  DEPRECATED_STATE_CODES, 
  gstStateName, 
  isValidStateCode 
} from '../state-codes.js';
import { STATE_CODE_TEST_CASES } from './test-fixtures.js';

describe('state-codes', () => {
  describe('GST_STATE_CODES', () => {
    it('should contain all valid state codes', () => {
      const expectedCodes = [
        '01', '02', '03', '04', '05', '06', '07', '08', '09', '10',
        '11', '12', '13', '14', '15', '16', '17', '18', '19', '20',
        '21', '22', '23', '24', '26', '27', '28', '29', '30',
        '31', '32', '33', '34', '35', '36', '37', '38',
        '97', '99'
      ];

      expectedCodes.forEach(code => {
        expect(GST_STATE_CODES[code as keyof typeof GST_STATE_CODES]).toBeDefined();
        expect(typeof GST_STATE_CODES[code as keyof typeof GST_STATE_CODES]).toBe('string');
      });
    });

    it('should not contain deprecated state code 25', () => {
      expect(GST_STATE_CODES['25' as keyof typeof GST_STATE_CODES]).toBeUndefined();
    });

    it('should have correct state names for known codes', () => {
      STATE_CODE_TEST_CASES.valid.forEach(({ code, name }) => {
        expect(GST_STATE_CODES[code as keyof typeof GST_STATE_CODES]).toBe(name);
      });
    });

    it('should include special territory codes', () => {
      expect(GST_STATE_CODES['97']).toBe('Other Territory');
      expect(GST_STATE_CODES['99']).toBe('Centre Jurisdiction');
    });

    it('should include new state codes', () => {
      expect(GST_STATE_CODES['36']).toBe('Telangana');
      expect(GST_STATE_CODES['37']).toBe('Andhra Pradesh (new)');
      expect(GST_STATE_CODES['38']).toBe('Ladakh');
      expect(GST_STATE_CODES['26']).toBe('Dadra & Nagar Haveli and Daman & Diu');
    });
  });

  describe('DEPRECATED_STATE_CODES', () => {
    it('should contain code 25', () => {
      expect(DEPRECATED_STATE_CODES).toContain('25');
    });

    it('should only contain deprecated codes', () => {
      expect(DEPRECATED_STATE_CODES.length).toBe(1);
      expect(DEPRECATED_STATE_CODES[0]).toBe('25');
    });
  });

  describe('gstStateName', () => {
    it('should return correct state names for valid codes', () => {
      STATE_CODE_TEST_CASES.valid.forEach(({ code, name }) => {
        expect(gstStateName(code)).toBe(name);
      });
    });

    it('should return undefined for invalid codes', () => {
      STATE_CODE_TEST_CASES.invalid.forEach(code => {
        expect(gstStateName(code)).toBeUndefined();
      });
    });

    it('should return undefined for deprecated codes', () => {
      STATE_CODE_TEST_CASES.deprecated.forEach(code => {
        expect(gstStateName(code)).toBeUndefined();
      });
    });

    it('should handle special territory codes', () => {
      expect(gstStateName('97')).toBe('Other Territory');
      expect(gstStateName('99')).toBe('Centre Jurisdiction');
    });

    it('should handle edge cases', () => {
      expect(gstStateName('')).toBeUndefined();
      expect(gstStateName('00')).toBeUndefined();
      expect(gstStateName('100')).toBeUndefined();
      expect(gstStateName('XX')).toBeUndefined();
    });

    it('should be case sensitive', () => {
      expect(gstStateName('01')).toBe('Jammu & Kashmir');
      expect(gstStateName('O1')).toBeUndefined();
    });
  });

  describe('isValidStateCode', () => {
    it('should validate correct state codes', () => {
      STATE_CODE_TEST_CASES.valid.forEach(({ code }) => {
        expect(isValidStateCode(code)).toBe(true);
      });
    });

    it('should reject invalid state codes', () => {
      STATE_CODE_TEST_CASES.invalid.forEach(code => {
        expect(isValidStateCode(code)).toBe(false);
      });
    });

    it('should reject deprecated state codes', () => {
      STATE_CODE_TEST_CASES.deprecated.forEach(code => {
        expect(isValidStateCode(code)).toBe(false);
      });
    });

    it('should handle allowSpecial option for special codes', () => {
      expect(isValidStateCode('97')).toBe(true);
      expect(isValidStateCode('99')).toBe(true);
      
      expect(isValidStateCode('97', { allowSpecial: true })).toBe(true);
      expect(isValidStateCode('99', { allowSpecial: true })).toBe(true);
      
      expect(isValidStateCode('97', { allowSpecial: false })).toBe(false);
      expect(isValidStateCode('99', { allowSpecial: false })).toBe(false);
    });

    it('should default allowSpecial to true', () => {
      expect(isValidStateCode('97')).toBe(true);
      expect(isValidStateCode('99')).toBe(true);
    });

    it('should handle regular state codes regardless of allowSpecial', () => {
      const regularCodes = ['01', '27', '29', '33'];
      
      regularCodes.forEach(code => {
        expect(isValidStateCode(code, { allowSpecial: true })).toBe(true);
        expect(isValidStateCode(code, { allowSpecial: false })).toBe(true);
      });
    });

    it('should return proper type predicates', () => {
      const code = '27';
      if (isValidStateCode(code)) {
        expect(GST_STATE_CODES[code]).toBe('Maharashtra');
      }
    });

    it('should handle edge cases', () => {
      expect(isValidStateCode('')).toBe(false);
      expect(isValidStateCode(' ')).toBe(false);
      expect(isValidStateCode('1')).toBe(false);
      expect(isValidStateCode('001')).toBe(false);
    });
  });

  describe('state code coverage', () => {
    it('should cover all Indian states and UTs', () => {
      const totalCodes = Object.keys(GST_STATE_CODES).length;
      expect(totalCodes).toBeGreaterThan(35);
    });

    it('should have non-empty state names', () => {
      Object.entries(GST_STATE_CODES).forEach(([_code, name]) => {
        expect(name).toBeTruthy();
        expect(name.length).toBeGreaterThan(0);
        expect(typeof name).toBe('string');
      });
    });

    it('should have unique state names', () => {
      const names = Object.values(GST_STATE_CODES);
      const uniqueNames = new Set(names);
      expect(names.length).toBe(uniqueNames.size);
    });
  });
});