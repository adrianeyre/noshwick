import { readFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { fits, loadLevel, parseLevel, roundCorners, tierRadius, type LevelFile, type LevelSpec, type Spot } from '@noshwick/simulation';

const USAGE = `Usage: pnpm plans:draw <picture.jpg> <Level file or "title=file">...

Draws plans of some Levels beside each other, seen from above with north at the top. Each object has the colour of the
Tier at which it first fits. Roads, belts, water and the like are drawn as the Level describes them.`;

const COLOURS = ['#8fd3a5', '#4fb286', '#f2c14e', '#f08a4b', '#d1495b', '#7a3e9d'];
const TOO_LARGE = '#444';
/** Pixels to a metre. */
const SCALE = 6;
const ACROSS = 3;
const HEADING = 56;

const line = (points: readonly Spot[], closed: boolean) => `M${points.map(([x, z]) => `${x.toFixed(2)},${z.toFixed(2)}`).join('L')}${closed ? 'Z' : ''}`;
const strip = (points: readonly Spot[], corner: number, closed: boolean, width: number, colour: string, more = '') =>
  `<path d="${line(roundCorners(points, corner, closed), closed)}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linejoin="round" ${more}/>`;
const box = ({ x, z, width, depth, turn = 0 }: { x: number; z: number; width: number; depth: number; turn?: number }, style: string) =>
  `<rect x="${-width / 2}" y="${-depth / 2}" width="${width}" height="${depth}" transform="translate(${x} ${z}) rotate(${-turn})" ${style}/>`;

const GROUNDS: Readonly<Record<string, string>> = { road: '#b9bcc4', crossing: '#dfe1e6', grass: '#dcecc8', meadow: '#dcecc8', lawn: '#dcecc8', sea: '#bfe0f0', soil: '#e2cfb4', mud: '#d8c3a5', path: '#ece0c8', gravel: '#ece0c8', paving: '#eceaf0', rug: '#f3d9d9', carpet: '#e6def2', mat: '#f3d9d9', straw: '#f2e6b8', concrete: '#e2e2e2', apron: '#e2e2e2' };

/** What the Mechanics add to the plan, beneath the objects. */
function drawMechanics({ mechanics, layout }: LevelFile, level: LevelSpec): string {
  return mechanics
    .map((mechanic) => {
      switch (mechanic.type) {
        case 'traffic':
          return strip(mechanic.route, mechanic.corner, true, 0.25, '#fff', 'stroke-dasharray="1 0.8"');
        case 'conveyor':
          return strip(mechanic.path, mechanic.corner, mechanic.closed, mechanic.width, '#8d99ae') + strip(mechanic.path, mechanic.corner, mechanic.closed, 0.2, '#fff', 'stroke-dasharray="1 1"') + (mechanic.switch ? `<circle cx="${mechanic.switch.x}" cy="${mechanic.switch.z}" r="1" fill="#fff" stroke="#8d99ae" stroke-width="0.5"/>` : '');
        case 'crane':
          return strip(mechanic.path, mechanic.corner, false, 0.3, '#e76f51', 'stroke-dasharray="1.2 0.8"') + mechanic.drops.map(({ x, z }) => `<circle cx="${x}" cy="${z}" r="2" fill="none" stroke="#e76f51" stroke-width="0.35"/>`).join('');
        case 'tide':
          return mechanic.water.map((pool) => box(pool, 'fill="#9bd0ea"')).join('');
        case 'ice':
          return mechanic.ice.map((sheet) => box(sheet, `fill="#a9dcf2" rx="${Math.min(sheet.width, sheet.depth) * 0.4}"`)).join('');
        case 'current':
          return mechanic.streams.map(({ path, corner, closed, width }) => strip(path, corner, closed, width, '#a9dcf2') + strip(path, corner, closed, 0.2, '#fff', 'stroke-dasharray="1 1"')).join('');
        case 'waves':
          // How far each wave comes, beyond the sea itself.
          return box({ x: 0, z: -layout.depth / 2 + mechanic.reach / 2, width: layout.width, depth: mechanic.reach }, 'fill="#5bb5e8" fill-opacity="0.16"');
        case 'bell':
          return mechanic.crowds.map(({ path, corner, abreast }) => strip(path, corner, false, abreast * 0.95 + 0.5, '#f7b2bd', 'stroke-opacity="0.8"')).join('');
        case 'sprinkler':
          return level.objects.filter(({ kind }) => mechanic.kinds.includes(kind)).map(({ x, z }) => `<circle cx="${x}" cy="${z}" r="${mechanic.reach}" fill="#5bb5e8" fill-opacity="0.16"/>`).join('');
        case 'heat':
          return level.objects.filter(({ kind }) => mechanic.kinds.includes(kind)).map(({ x, z, size }) => `<circle cx="${x}" cy="${z}" r="${Math.max(size[0], size[2]) / 2 + 0.9}" fill="none" stroke="#e63946" stroke-width="0.3"/>`).join('');
        default:
          return '';
      }
    })
    .join('');
}

const colourOf = (spec: LevelSpec['objects'][number]) => COLOURS[COLOURS.findIndex((_, index) => fits(spec, tierRadius(index + 1)))] ?? TOO_LARGE;

function drawPlan(title: string, file: LevelFile): { readonly svg: string; readonly width: number; readonly height: number } {
  const level = loadLevel(file);
  const { width, depth, ground } = file.layout;
  const hides = new Set(file.mechanics.flatMap((mechanic) => (mechanic.type === 'hide' ? mechanic.under : [])));
  const targets = new Set(level.targets);
  const objects = level.objects
    .toSorted((a, b) => (a.raised ?? 0) - (b.raised ?? 0))
    .map((spec) => {
      const { kind, shape, size: [wide, high, deep], x, z, onItsSide, turn } = spec;
      const style = `fill="${colourOf(spec)}" fill-opacity="${hides.has(kind) ? 0.55 : 1}" stroke="${targets.has(kind) ? '#111' : '#fff'}" stroke-width="${targets.has(kind) ? 0.35 : 0.12}"`;
      if (shape !== 'box' && !onItsSide) return `<circle cx="${x}" cy="${z}" r="${wide / 2}" ${style}/>`;
      return box({ x, z, width: onItsSide ? high : wide, depth: deep, turn: turn === 'random' ? 0 : (turn ?? 0) }, style);
    })
    .join('');
  const obstacles = file.obstacles
    .map((item) => {
      if (item.type === 'bomb') return `<circle cx="${item.x}" cy="${item.z}" r="0.7" fill="#111" stroke="#e63946" stroke-width="0.45"/>`;
      if (item.type === 'heavy') return '';
      return box({ ...item, width: item.length, depth: 0.7 }, `fill="${item.type === 'gate' ? '#e0a100' : '#222'}"`);
    })
    .join('');
  const powerUps = file.powerUps.map(({ x, z, type }) => `<circle cx="${x}" cy="${z}" r="0.9" fill="#2a6fdb"/><text x="${x}" y="${z + 0.5}" font-size="1.4" fill="#fff" text-anchor="middle">${type[0]!.toUpperCase()}</text>`).join('');
  const about = `${width} × ${depth} m, ${file.timeLimit} s, ${level.tierMass.length + 1} Tiers, ${level.objects.length} objects`;
  const [wide, high] = [width * SCALE, depth * SCALE];
  return {
    width: wide,
    height: high + HEADING,
    svg: `<text y="16" font-size="16" font-weight="700">${title}</text><text y="32" font-size="11">${about}</text><text y="47" font-size="11">Targets: ${level.targets.join(', ')}</text>
<svg y="${HEADING}" width="${wide}" height="${high}" viewBox="${-width / 2} ${-depth / 2} ${width} ${depth}">
<rect x="${-width / 2}" y="${-depth / 2}" width="${width}" height="${depth}" fill="${GROUNDS[ground.surface] ?? '#f1ede4'}"/>
${ground.areas.map((area) => box(area, `fill="${GROUNDS[area.surface] ?? '#e9e4da'}"`)).join('')}
${ground.paths.map((path) => strip(path.points, path.corner, path.closed, path.width, GROUNDS[path.surface] ?? '#e9e4da')).join('')}
${drawMechanics(file, level)}${objects}${obstacles}${powerUps}<circle r="1" fill="#000"/></svg>`,
  };
}

// pnpm runs this in its package, but a path is meant from where the person is.
const pathOf = (path: string) => resolve(process.env['INIT_CWD'] ?? '.', path);
const [picture, ...levels] = process.argv.slice(2);
if (!picture || levels.length === 0) {
  console.error(USAGE);
  process.exit(1);
}
const plans = levels.map((each) => {
  const [title, path = title!] = each.includes('=') ? each.split('=') : [];
  const file = path ?? each;
  return drawPlan(title ?? `${basename(dirname(file))} ${basename(file, '.json')}`, parseLevel(JSON.parse(readFileSync(pathOf(file), 'utf8'))));
});
const across = Math.min(ACROSS, plans.length);
const cell = Math.max(...plans.map(({ width }) => width)) + 20;
const rows = Array.from({ length: Math.ceil(plans.length / across) }, (_, row) => plans.slice(row * across, (row + 1) * across));
let top = 14;
const body = rows
  .map((row) => {
    const drawn = row.map(({ svg }, column) => `<svg x="${14 + column * cell}" y="${top}" overflow="visible">${svg}</svg>`).join('');
    top += Math.max(...row.map(({ height }) => height)) + 18;
    return drawn;
  })
  .join('');
const legend = [
  ...COLOURS.map((colour, index) => `<rect x="${14 + index * 62}" y="${top + 2}" width="12" height="12" fill="${colour}"/><text x="${31 + index * 62}" y="${top + 12}">Tier ${index + 1}</text>`),
  `<text x="14" y="${top + 32}">Black outline: Target. Blue: Power-up. Black dot with a red ring: bomb. Large black dot: start.</text>`,
].join('');
const size = { width: Math.max(460, Math.ceil(across * cell + 10)), height: Math.ceil(top) + 44 };
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: size });
await page.setContent(`<body style="margin:0;background:#fff"><svg xmlns="http://www.w3.org/2000/svg" width="${size.width}" height="${size.height}" font-family="sans-serif">${body}<g font-size="12">${legend}</g></svg>`);
await page.screenshot({ path: pathOf(picture), ...(picture.endsWith('.png') ? {} : { type: 'jpeg' as const, quality: 82 }) });
await browser.close();
console.log(`Drew ${plans.length} plans in ${picture}`);
