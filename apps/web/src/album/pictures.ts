import type { Detail } from '@noshwick/models';
import { WebGLRenderer } from 'three';
import { type LoadedModel, loadModel } from '../models/load.ts';
import { takePicture } from '../play/picture.ts';

/** Pixels across a picture, which is twice as large as it is shown. */
const SIDE = 176;
const AT_ONCE = 4;

/** How to draw a kind: from which of its models, and how. */
export interface Style {
  readonly detail: Detail;
  readonly draw: (renderer: WebGLRenderer, model: LoadedModel) => string | null;
}

const SMALL: Style = { detail: 'low', draw: (renderer, model) => takePicture(renderer, model, SIDE) };

/** Pictures of objects, by kind, for as long as the page is open. No kind is drawn in two styles. */
const taken = new Map<string, string>();

export function getPicture(kind: string): string | undefined {
  return taken.get(kind);
}

/**
 * Draws a picture of each kind, from its smallest model unless told otherwise, and says when each is ready. The models
 * stay on the device, as they do when their World is downloaded. One that can't be downloaded now is tried again at the
 * next visit.
 */
export async function takePictures(kinds: readonly string[], signal: AbortSignal, onPicture: () => void, { detail, draw }: Style = SMALL): Promise<void> {
  const missing = kinds.filter((kind) => !taken.has(kind));
  if (missing.length === 0) return;
  const renderer = new WebGLRenderer({ alpha: true, antialias: false });
  const queue = missing.values();
  const work = async () => {
    for (const kind of queue) {
      if (signal.aborted) return;
      try {
        // oxlint-disable-next-line no-await-in-loop -- each worker takes one after another
        const model = await loadModel(renderer, kind, detail, { keep: true });
        const picture = signal.aborted ? null : draw(renderer, model);
        if (!picture) continue;
        taken.set(kind, picture);
        onPicture();
      } catch (error) {
        console.error(error);
      }
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, work));
  renderer.dispose();
  // Browsers allow only a few at once.
  renderer.forceContextLoss();
}
