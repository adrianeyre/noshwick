import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

// Draws every icon from icon.svg. Run it with pnpm icons:draw after changing that.
const at = (name: string) => fileURLToPath(new URL(`../public/${name}`, import.meta.url));
const icon = readFileSync(at('icon.svg'), 'utf8');

/** Leaves something out of an icon, which must be there. */
function without(svg: string, part: RegExp): string {
  const rest = svg.replace(part, '');
  if (rest === svg) throw new Error(`icon.svg no longer has ${part}`);
  return rest;
}

const LINE = /<rect x="34"[^>]*\/>/;
/** Phones cut these to a shape of their own, so the green goes to the edge and the line inside it is left out. */
const whole = without(without(icon, / rx="112"/), LINE);
/** A browser tab has room only for Nosh, who is therefore larger, and without the small lines of the crust. */
const small = without(without(icon, LINE), /<path [^>]*stroke="#b8691c"[^>]*\/>/g).replace('<g>', '<g transform="translate(256 256) scale(1.2) translate(-256 -262)">');
/** Android colours this one itself, so only its shape counts: the crust with a hole in it, and the tongue. */
const shapeIn = (colour: string) => {
  const path = new RegExp(`<path d="([^"]+)" fill="${colour}"`).exec(icon)?.[1];
  if (!path) throw new Error(`icon.svg no longer has a shape in ${colour}`);
  return path;
};
const [crust, tongue] = [shapeIn('#f2b54a'), shapeIn('#ef5f74')];
const single = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><mask id="hole"><rect width="512" height="512" fill="#fff"/><ellipse cx="256" cy="244" rx="128" ry="94.72"/></mask><mask id="gap"><rect width="512" height="512" fill="#fff"/><path d="${tongue}" stroke="#000" stroke-width="26"/></mask><g mask="url(#gap)"><path d="${crust}" mask="url(#hole)"/></g><path d="${tongue}"/></svg>`;

const PICTURES = [
  ['favicon-96.png', small, 96],
  ['icon-192.png', icon, 192],
  ['icon-512.png', icon, 512],
  ['icon-maskable-192.png', whole, 192],
  ['icon-maskable-512.png', whole, 512],
  ['icon-monochrome-512.png', single, 512],
  // Each iPhone and iPad takes the one of its own size.
  ['apple-touch-icon-120.png', whole, 120],
  ['apple-touch-icon-152.png', whole, 152],
  ['apple-touch-icon-167.png', whole, 167],
  ['apple-touch-icon.png', whole, 180],
] as const;

/** An .ico file, which holds a PNG in every size, for old browsers and whatever asks for /favicon.ico without looking. */
function toIco(images: readonly { readonly size: number; readonly png: Buffer }[]): Buffer {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  for (const [index, { size, png }] of images.entries()) {
    const entry = 6 + 16 * index;
    head.writeUInt8(size, entry);
    head.writeUInt8(size, entry + 1);
    head.writeUInt16LE(1, entry + 4);
    head.writeUInt16LE(32, entry + 6);
    head.writeUInt32LE(png.length, entry + 8);
    head.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  }
  return Buffer.concat([head, ...images.map(({ png }) => png)]);
}

const browser = await chromium.launch();
const page = await browser.newPage();
async function draw(svg: string, size: number): Promise<Buffer> {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>body { margin: 0 } svg { display: block; width: 100vw }</style>${svg}`);
  return page.screenshot({ omitBackground: true });
}
/* oxlint-disable no-await-in-loop -- there is only one page */
for (const [name, svg, size] of PICTURES) writeFileSync(at(name), await draw(svg, size));
const sizes: { size: number; png: Buffer }[] = [];
for (const size of [16, 32, 48]) sizes.push({ size, png: await draw(small, size) });
/* oxlint-enable no-await-in-loop */
writeFileSync(at('favicon.ico'), toIco(sizes));
writeFileSync(at('favicon.svg'), small);
await browser.close();
