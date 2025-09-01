import { describe, it, expect } from 'vitest';
import { fromComponents } from '../generator.js';
import { validateGSTIN } from '../validation.js';
import { computeCheckDigit } from '../checksum.js';

describe('generator', () => {
  describe('fromComponents', () => {
    it('should generate valid GSTINs from components', () => {
      const testCases = [
        { stateCode: '27', pan: 'AABCU9603R', entity: '1', expected: '27AABCU9603R1ZN' },
        { stateCode: '01', pan: 'ABCDE1234F', entity: '2', expected: '01ABCDE1234F2ZD' },
        { stateCode: '29', pan: 'FGHIJ5678L', entity: 'A', expected: '29FGHIJ5678LAZM' },
        { stateCode: '33', pan: 'KLMNO9012P', entity: 'Z', expected: '33KLMNO9012PZZG' },
      ];

      testCases.forEach(({ stateCode, pan, entity, expected }) => {
        const result = fromComponents(stateCode as any, pan, entity);
        expect(result).toBe(expected);
        
        const validation = validateGSTIN(result);
        expect(validation.ok).toBe(true);
      });
    });

    it('should handle different state codes', () => {
      const stateCodes = ['01', '07', '27', '29', '33', '36', '37', '38', '97', '99'];
      
      stateCodes.forEach(stateCode => {
        const gstin = fromComponents(stateCode as any, 'AABCU9603R', '1');
        expect(gstin.startsWith(stateCode)).toBe(true);
        
        const validation = validateGSTIN(gstin);
        expect(validation.ok).toBe(true);
        expect(validation.parsed!.stateCode).toBe(stateCode);
      });
    });

    it('should handle different PAN types', () => {
      const panTypes = [
        { pan: 'AABCP9603R', type: 'P' },
        { pan: 'AABCC9603R', type: 'C' },
        { pan: 'AABCH9603R', type: 'H' },
        { pan: 'AABCF9603R', type: 'F' },
        { pan: 'AABCA9603R', type: 'A' },
        { pan: 'AABCB9603R', type: 'B' },
        { pan: 'AABCL9603R', type: 'L' },
        { pan: 'AABCJ9603R', type: 'J' },
        { pan: 'AABCG9603R', type: 'G' },
        { pan: 'AABCT9603R', type: 'T' },
        { pan: 'AABCN9603R', type: 'N' },
        { pan: 'AABCK9603R', type: 'K' },
      ];

      panTypes.forEach(({ pan, type }) => {
        const gstin = fromComponents('27', pan, '1');
        const validation = validateGSTIN(gstin);
        
        expect(validation.ok).toBe(true);
        expect(validation.parsed!.panType).toBe(type);
      });
    });

    it('should handle different entity codes', () => {
      const entityCodes = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'F', 'Z'];
      
      entityCodes.forEach(entity => {
        const gstin = fromComponents('27', 'AABCU9603R', entity);
        const validation = validateGSTIN(gstin);
        
        expect(validation.ok).toBe(true);
        expect(validation.parsed!.entity).toBe(entity);
      });
    });

    it('should default to Z for defaultZ parameter', () => {
      const gstin1 = fromComponents('27', 'AABCU9603R', '1');
      const gstin2 = fromComponents('27', 'AABCU9603R', '1', 'Z');
      
      expect(gstin1).toBe(gstin2);
      expect(gstin1[13]).toBe('Z');
    });

    it('should normalize inputs to uppercase', () => {
      const lowercase = fromComponents('27', 'aabcu9603r', '1');
      const uppercase = fromComponents('27', 'AABCU9603R', '1');
      
      expect(lowercase).toBe(uppercase);
      expect(lowercase).toBe('27AABCU9603R1ZN');
    });

    it('should throw error for invalid state code', () => {
      const invalidStateCodes = ['00', '25', '39', 'XX', ''];
      
      invalidStateCodes.forEach(stateCode => {
        expect(() => fromComponents(stateCode as any, 'AABCU9603R', '1'))
          .toThrow(`Invalid state code: ${stateCode}`);
      });
    });

    it('should throw error for invalid PAN format', () => {
      const invalidPans = [
        'AABCU960R',     // Too short
        'AABCU96031R',   // Too long
        '1ABCU9603R',    // Starts with number
        'AABCU96O3R',    // Letter in number section
        'aabcu9603r',    // Lowercase (should normalize)
        'AABCU-603R',    // Special character
        'AABCU 603R',    // Space
        '',              // Empty
      ];

      invalidPans.forEach(pan => {
        if (pan === 'aabcu9603r') {
          expect(() => fromComponents('27', pan, '1')).not.toThrow();
        } else {
          expect(() => fromComponents('27', pan, '1'))
            .toThrow(`Invalid PAN format: ${pan}`);
        }
      });
    });

    it('should throw error for invalid entity code', () => {
      const invalidEntities = ['0', '', ' ', '-', '10'];
      
      invalidEntities.forEach(entity => {
        expect(() => fromComponents('27', 'AABCU9603R', entity))
          .toThrow(`Invalid entity code: ${entity}`);
      });
    });

    it('should throw error for invalid defaultZ', () => {
      const invalidDefaultZ = ['A', 'Y', '1', '', ' '];
      
      invalidDefaultZ.forEach(defaultZ => {
        expect(() => fromComponents('27', 'AABCU9603R', '1', defaultZ as any))
          .toThrow(`Invalid defaultZ: ${defaultZ}`);
      });
    });

    it('should compute correct checksum', () => {
      const stateCode = '27';
      const pan = 'AABCU9603R';
      const entity = '1';
      const defaultZ = 'Z';
      
      const gstin = fromComponents(stateCode, pan, entity, defaultZ);
      const first14 = gstin.slice(0, 14);
      const expectedCheckDigit = computeCheckDigit(first14);
      
      expect(gstin[14]).toBe(expectedCheckDigit);
    });

    it('should create GSTINs that pass validation', () => {
      const testCases = [
        { stateCode: '01', pan: 'AABCU9603R', entity: '1' },
        { stateCode: '27', pan: 'ABCDE1234F', entity: '2' },
        { stateCode: '29', pan: 'FGHIJ5678L', entity: 'A' },
        { stateCode: '97', pan: 'KLMNO9012P', entity: 'Z' },
        { stateCode: '99', pan: 'QRSTU3456G', entity: '5' },
      ];

      testCases.forEach(({ stateCode, pan, entity }) => {
        const gstin = fromComponents(stateCode as any, pan, entity);
        const validation = validateGSTIN(gstin);
        
        expect(validation.ok).toBe(true);
        expect(validation.parsed!.stateCode).toBe(stateCode);
        expect(validation.parsed!.pan).toBe(pan);
        expect(validation.parsed!.entity).toBe(entity);
        expect(validation.parsed!.defaultZ).toBe('Z');
      });
    });

    it('should handle edge cases for entity codes', () => {
      const edgeEntityCodes = ['9', 'A', 'Z'];
      
      edgeEntityCodes.forEach(entity => {
        const gstin = fromComponents('27', 'AABCU9603R', entity);
        expect(() => validateGSTIN(gstin)).not.toThrow();
        
        const validation = validateGSTIN(gstin);
        expect(validation.ok).toBe(true);
      });
    });

    it('should be deterministic', () => {
      const inputs = { stateCode: '27', pan: 'AABCU9603R', entity: '1' };
      
      const gstin1 = fromComponents(inputs.stateCode as any, inputs.pan, inputs.entity);
      const gstin2 = fromComponents(inputs.stateCode as any, inputs.pan, inputs.entity);
      
      expect(gstin1).toBe(gstin2);
    });

    it('should round-trip with parsing', () => {
      const components = {
        stateCode: '27' as const,
        pan: 'AABCU9603R',
        entity: '1'
      };
      
      const gstin = fromComponents(components.stateCode, components.pan, components.entity);
      const parsed = validateGSTIN(gstin);
      
      expect(parsed.ok).toBe(true);
      expect(parsed.parsed!.stateCode).toBe(components.stateCode);
      expect(parsed.parsed!.pan).toBe(components.pan);
      expect(parsed.parsed!.entity).toBe(components.entity);
    });
  });
});