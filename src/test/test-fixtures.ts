export const VALID_GSTINS = [
  // Maharashtra examples
  '27AABCU9603R1ZN',
  '27ABCDE1234F1ZW',
  '27FGHIJ5678L1ZQ',
  
  // Different state codes
  '01AABCU9603R1Z1', // Jammu & Kashmir
  '07AAACB2894M1ZC', // Delhi
  '29ABCDE1234C1Z2', // Karnataka
  '33FGHIJ5678P1ZY', // Tamil Nadu
  '36KLMNO9012H1ZP', // Telangana
  '37PQRST3456G1ZM', // Andhra Pradesh (new)
  '38UVWXY7890T1ZG', // Ladakh
  '26ZABCD1234N1ZP', // DNHDD
  
  // Special state codes
  '97AABCU9603R1ZG', // Other Territory
  '99ABCDE1234F1ZP', // Centre Jurisdiction
  
  // Different PAN types
  '27AABCP9603R1ZS', // P - Individual
  '27AABCC9603R1Z5', // C - Company
  '27AABCH9603R1Z0', // H - HUF
  '27AABCF9603R1Z2', // F - Firm
  '27AABCA9603R1Z7', // A - AOP
  '27AABCB9603R1Z6', // B - BOI
  '27AABCL9603R1ZW', // L - Local Authority
  '27AABCJ9603R1ZY', // J - AJP
  '27AABCG9603R1Z1', // G - Government
  '27AABCT9603R1ZO', // T - Trust
  '27AABCN9603R1ZU', // N - Non-Resident
  '27AABCK9603R1ZX', // K - Krish (legacy)
  
  // Different entity codes
  '27AABCU9603R2ZM', // Entity code 2
  '27AABCU9603R5ZJ', // Entity code 5
  '27AABCU9603R9ZF', // Entity code 9
  '27AABCU9603RAZE', // Entity code A
  '27AABCU9603RFZ9', // Entity code F
  '27AABCU9603RZZP', // Entity code Z
];

export const INVALID_GSTINS = [
  // Length issues
  '',
  '27AABCU9603R1Z', // Too short
  '27AABCU9603R1ZPX', // Too long
  
  // Invalid state codes
  '00AABCU9603R1ZP', // Invalid state code 00
  '25AABCU9603R1ZP', // Deprecated state code 25
  '39AABCU9603R1ZP', // Invalid state code 39
  'XAAABCU9603R1ZP', // Non-numeric state code
  
  // Invalid PAN format
  '27AABCU960R1ZP', // PAN too short
  '2712345U9603R1ZP', // PAN with numbers in wrong place
  '27aabcu9603r1ZP', // Lowercase in PAN
  '27AABCU9603r1ZP', // Lowercase in PAN (last char)
  '27A1BCU9603R1ZP', // Number in wrong position
  
  // Invalid entity code
  '27AABCU9603R0ZP', // Entity code 0 (invalid)
  '27AABCU9603RaZP', // Lowercase entity code
  
  // Invalid defaultZ
  '27AABCU9603R1AP', // Not 'Z'
  '27AABCU9603R1zP', // Lowercase 'z'
  '27AABCU9603R11P', // Number instead of 'Z'
  
  // Invalid checksum
  '27AABCU9603R1ZQ', // Wrong checksum
  '27AABCU9603R1ZA', // Wrong checksum
  '27AABCU9603R1Z0', // Wrong checksum
];

export const CHECKSUM_TEST_CASES = [
  { input: '27AABCU9603R1Z', expected: 'N' },
  { input: '01AABCU9603R1Z', expected: '1' },
  { input: '07AAACB2894M1Z', expected: 'C' },
  { input: '29ABCDE1234C1Z', expected: '2' },
  { input: '33FGHIJ5678P1Z', expected: 'Y' },
  { input: '36KLMNO9012H1Z', expected: 'P' },
  { input: '37PQRST3456G1Z', expected: 'M' },
  { input: '38UVWXY7890T1Z', expected: 'G' },
  { input: '97AABCU9603R1Z', expected: 'G' },
  { input: '99ABCDE1234F1Z', expected: 'P' },
];

export const PAN_TEST_CASES = {
  valid: [
    { pan: 'AABCU9603R', type: 'C' },
    { pan: 'ABCPE1234F', type: 'P' },
    { pan: 'FGHIH5678L', type: 'I' },
    { pan: 'KLMNF9012P', type: 'F' },
    { pan: 'PQRSA3456T', type: 'A' },
    { pan: 'UVWXB7890G', type: 'B' },
    { pan: 'ZABCL1234N', type: 'L' },
    { pan: 'DEFGJ5678K', type: 'J' },
    { pan: 'HIJKG9012Q', type: 'G' },
    { pan: 'LMNOT3456R', type: 'T' },
    { pan: 'QRSTN7890S', type: 'N' },
    { pan: 'TUVWK1234U', type: 'K' },
  ],
  invalid: [
    'AABCU960R', // Too short
    'AABCU96031R', // Too long
    '1ABCU9603R', // Starts with number
    'AABCU96O3R', // Letter in number section
    'AABCU-603R', // Special character
    'AABCU 603R', // Space
  ]
};

export const STATE_CODE_TEST_CASES = {
  valid: [
    { code: '01', name: 'Jammu & Kashmir' },
    { code: '07', name: 'Delhi' },
    { code: '27', name: 'Maharashtra' },
    { code: '29', name: 'Karnataka' },
    { code: '33', name: 'Tamil Nadu' },
    { code: '36', name: 'Telangana' },
    { code: '37', name: 'Andhra Pradesh (new)' },
    { code: '38', name: 'Ladakh' },
    { code: '97', name: 'Other Territory' },
    { code: '99', name: 'Centre Jurisdiction' },
  ],
  invalid: [
    '00', '25', '39', '40', '50', '100', 'XX', 'AB', '1', '001'
  ],
  deprecated: ['25']
};

export const ENTITY_CODE_TEST_CASES = {
  valid: ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'F', 'Z', 'a', 'b', 'c'],
  invalid: ['0', '10', '', ' ', '-', '_']
};

export const MASKING_TEST_CASES = [
  {
    gstin: '27AABCU9603R1ZN',
    showLast3: '************1ZN',
    showPanOnly: '**AABCU9603R***'
  },
  {
    gstin: '01ABCDE1234F2ZQ',
    showLast3: '************2ZQ',
    showPanOnly: '**ABCDE1234F***'
  }
];

export const NORMALIZATION_TEST_CASES = [
  {
    input: ' 27AABCU9603R1ZN ',
    expected: '27AABCU9603R1ZN'
  },
  {
    input: '27aabcu9603r1zn',
    expected: '27AABCU9603R1ZN'
  },
  {
    input: '27 AABCU 9603 R1ZN',
    expected: '27AABCU9603R1ZN'
  },
  {
    input: '27\u200BAABCU9603R1ZN\uFEFF',
    expected: '27AABCU9603R1ZN'
  }
];