import { defineConfig, mergeConfig } from 'vite';
import app from './vite.config.ts';

// The Level editor is a page of its own, built apart from the game and only to be tested. The game's build starts
// from index.html, which never mentions the editor, so players don't download any of it.
export default mergeConfig(
  app,
  defineConfig({
    build: { outDir: 'dist-editor', rolldownOptions: { input: 'editor.html' } },
    worker: { format: 'es' },
  }),
);
