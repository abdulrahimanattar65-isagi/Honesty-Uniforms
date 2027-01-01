import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';

const testNames = ['page-navigation', 'route-scroll', 'gallery-viewer', 'testimonials', 'mobile-values', 'animation-visibility', 'delivery-truck', 'contact-enquiry'];

// Bundle local components so Node can exercise complete routes without loading CSS.
await build({
  entryPoints: testNames.map(name => `tests/${name}.test.tsx`),
  outdir: '.tools/navigation-tests',
  outExtension: { '.js': '.mjs' },
  bundle: true,
  platform: 'node',
  format: 'esm',
  packages: 'external',
  loader: { '.css': 'empty' },
});
const result = spawnSync(process.execPath, ['--test', ...testNames.map(name => `.tools/navigation-tests/${name}.test.mjs`)], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
