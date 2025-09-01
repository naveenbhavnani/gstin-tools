import { b as ValidateOptions, c as ValidateResult, a as ParsedGSTIN } from './types-CvhNKY3b.mjs';

declare function validateGSTIN(input: string, opts?: ValidateOptions): ValidateResult;
declare function isValidGSTIN(input: string): boolean;
declare function parseGSTIN(input: string, safe?: boolean): ParsedGSTIN;

export { isValidGSTIN, parseGSTIN, validateGSTIN };
