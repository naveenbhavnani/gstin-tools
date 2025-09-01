import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    checksum: 'src/checksum.ts',
    validation: 'src/validation.ts',
    helpers: 'src/helpers.ts',
    'state-codes': 'src/state-codes.ts',
  },
  format: ['cjs', 'esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  target: 'es2020',
  minify: true,
  treeshake: true,
  splitting: false,
});