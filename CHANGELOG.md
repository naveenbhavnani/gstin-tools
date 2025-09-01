# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-01-09

### Added
- Initial release of gstin-tools
- GSTIN validation with comprehensive error reporting
- GSTIN parsing into structured components
- Luhn mod-36 checksum computation and verification
- GSTIN generation from components
- Complete Indian state/UT code table (including 97, 99)
- PAN validation and type extraction
- GSTIN masking utilities for safe logging
- Input normalization utilities
- TypeScript definitions with strict typing
- Tree-shakeable exports
- ESM + CJS dual package support
- Comprehensive test suite with 95%+ coverage
- Zero dependencies
- Browser and Node.js support

### Features
- **Validation**: `validateGSTIN()`, `isValidGSTIN()`, `parseGSTIN()`
- **Checksum**: `computeCheckDigit()`, `verifyCheckDigit()`
- **Generation**: `fromComponents()`
- **State Codes**: `gstStateName()`, `isValidStateCode()`
- **PAN Tools**: `validatePAN()`, `extractPAN()`
- **Helpers**: `maskGSTIN()`, `normalizeGSTIN()`
- **Data**: Complete state/UT codes, PAN type mappings

### Validation Rules
- Exactly 15 characters
- Valid state/UT codes (01-38, 97, 99)
- Proper PAN format (AAAAA9999A)
- Entity code 1-9, A-Z (not 0)
- Default 'Z' in position 14
- Correct Luhn mod-36 checksum