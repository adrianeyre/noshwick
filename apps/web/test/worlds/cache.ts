import type { FileCache } from '../../src/worlds/storage.ts';

/** A cache that works like the browser's, which gives whole addresses back. */
export function createCache(files: Readonly<Record<string, string>> = {}): FileCache & { readonly files: Map<string, Blob> } {
  const kept = new Map(Object.entries(files).map(([url, contents]) => [url, new Blob([contents])]));
  return {
    files: kept,
    match: async (url) => (kept.has(String(url)) ? new Response(kept.get(String(url))) : undefined),
    put: async (url, response) => {
      kept.set(String(url), await response.blob());
    },
    delete: async (url) => kept.delete(String(url)),
    keys: async () => [...kept.keys()].map((url) => ({ url: `https://noshwick.example${url}` })),
  };
}
