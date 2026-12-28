import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { text } from '../src/text.ts';

// Draws the picture that messages and social media show with a link to the game. Run it with pnpm card:draw after changing
// the logo, the tagline or hero.webp.
const at = (name: string) => fileURLToPath(new URL(`../${name}`, import.meta.url));
const load = (name: string, type: string) => `data:${type};base64,${readFileSync(at(name)).toString('base64')}`;
/** What Facebook, LinkedIn, X, WhatsApp, Slack and others ask for. index.html says it too. */
const SIZE = { width: 1200, height: 630 };

const card = `<!doctype html><style>
  @font-face { font-family: Caprasimo; src: url(${load('src/identity/fonts/caprasimo.woff2', 'font/woff2')}) }
  @font-face { font-family: Figtree; font-weight: 300 900; src: url(${load('src/identity/fonts/figtree.woff2', 'font/woff2')}) }
  body { position: relative; margin: 0; width: 1200px; height: 630px; overflow: hidden; background: #d9ecd9 }
  .view { position: absolute; width: 1440px; left: -40px; bottom: -20px }
  .sign { position: absolute; left: 48px; top: 50%; translate: 0 -50%; box-sizing: border-box; width: 580px; padding: 40px 40px 36px; border: 5px solid #123f33; border-radius: 32px; color: #14231d; background: #fff; box-shadow: inset 0 0 0 7px #fff, inset 0 0 0 9px #123f33, 0 10px 0 #0b2a22 }
  .logo { display: block; width: 490px }
  h1 { margin: 20px 0 18px; font: 400 45px/1.12 Caprasimo; color: #123f33 }
  p { display: inline-block; margin: 0; padding: 10px 20px; border-radius: 14px; font: 700 26px/1.3 Figtree; background: #f5b93a }
</style>
<img class="view" src="${load('src/identity/hero.webp', 'image/webp')}" alt="">
<div class="sign"><img class="logo" src="${load('src/identity/logo.svg', 'image/svg+xml')}" alt=""><h1>${text.tagline}</h1><p>Free in your browser</p></div>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: SIZE });
await page.setContent(card);
await page.evaluate(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map((image) => image.decode()));
});
const picture = await page.screenshot({ type: 'jpeg', quality: 86 });
writeFileSync(at('public/social-card.jpg'), picture);
console.log(`social-card.jpg ${Math.round(picture.length / 1000)} kB`);
await browser.close();
