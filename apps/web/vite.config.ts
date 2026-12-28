import { execFileSync } from 'node:child_process';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import credits from './credits-plugin.ts';
import offline from './offline-plugin.ts';
import worlds from './worlds-plugin.ts';
import manifest from './package.json' with { type: 'json' };

/** The commit being built, or an empty string when building outside a Git clone. */
function currentCommit(): string {
  const fromCI = process.env['GITHUB_SHA'];
  if (fromCI) return fromCI;
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

/** Names a model after its folder as well as its file, because every one of them is called high.glb, medium.glb or low.glb. */
function nameAsset({ originalFileNames }: { originalFileNames: readonly string[] }): string {
  const [folder, file] = originalFileNames[0]?.split('/').slice(-2) ?? [];
  if (!folder || !file || !file.endsWith('.glb')) return 'assets/[name]-[hash][extname]';
  return `assets/${folder}-${file.replace(/\.glb$/, '')}-[hash][extname]`;
}

export default defineConfig({
  // The site is served from the root of its own domain, never from a repository path.
  base: '/',
  // Not Vite's default, so that it doesn't clash with other projects.
  server: { port: 5280 },
  define: {
    NOSHWICK_VERSION: JSON.stringify(manifest.version),
    NOSHWICK_COMMIT: JSON.stringify(currentCommit()),
  },
  plugins: [react(), worlds(), credits(), offline()],
  build: {
    // Rapier's file includes its WebAssembly, so it is far larger than Vite's default 500 kB warning.
    chunkSizeWarningLimit: 4500,
    rolldownOptions: { output: { assetFileNames: nameAsset } },
  },
});
