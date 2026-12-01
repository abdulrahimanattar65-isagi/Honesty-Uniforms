import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';

// Bundle local components so Node can exercise complete routes without loading CSS.
await build({
  entryPoints: ['tests/page-navigation.test.tsx', 'tests/route-scroll.test.tsx', 'tests/gallery-viewer.test.tsx'],
  outdir: '.tools/navigation-tests',
  outExtension: { '.js': '.mjs' },
  bundle: true,
  platform: 'node',
  format: 'esm',
  packages: 'external',
  loader: { '.css': 'empty' },
});
const result = spawnSync(process.execPath, ['--test', '.tools/navigation-tests/page-navigation.test.mjs', '.tools/navigation-tests/route-scroll.test.mjs', '.tools/navigation-tests/gallery-viewer.test.mjs'], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
