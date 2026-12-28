import { test as base } from '@playwright/test';

/** How much of its width and height the 3D picture is drawn at. */
export const SHARE = 0.25;

/**
 * Runs in the page before anything else. Has WebGL draw what goes on the screen small, in a corner of the canvas, and
 * without smooth edges. The page, the game and all that the game asks of WebGL stay the same.
 */
export function drawSmall(share: number): void {
  const { getContext } = HTMLCanvasElement.prototype;
  HTMLCanvasElement.prototype.getContext = function getPlainContext(this: HTMLCanvasElement, type: string, options?: object) {
    return getContext.call(this, type as 'webgl2', type.startsWith('webgl') ? { ...options, antialias: false } : options);
  } as typeof getContext;
  const { prototype } = WebGL2RenderingContext;
  const { bindFramebuffer, viewport, scissor } = prototype;
  /** Contexts that draw into a texture at the moment, whose size matters to what is drawn from it later. */
  const elsewhere = new WeakSet<WebGL2RenderingContext>();
  prototype.bindFramebuffer = function bind(target, framebuffer) {
    if (target !== this.READ_FRAMEBUFFER) {
      if (framebuffer) elsewhere.add(this);
      else elsewhere.delete(this);
    }
    bindFramebuffer.call(this, target, framebuffer);
  };
  for (const [name, set] of [['viewport', viewport], ['scissor', scissor]] as const) {
    prototype[name] = function setBox(x, y, width, height) {
      if (elsewhere.has(this)) set.call(this, x, y, width, height);
      else set.call(this, Math.floor(x * share), Math.floor(y * share), Math.ceil(width * share), Math.ceil(height * share));
    };
  }
}

/**
 * GitHub's machines have no graphics card, so the processor draws every pixel, and at full size the game runs at a few
 * frames a second. No test looks at the 3D picture itself. One that does has to import Playwright's own `test`.
 */
export const test = base.extend({
  context: async ({ context }, provide) => {
    await context.addInitScript(drawSmall, SHARE);
    await provide(context);
  },
});
