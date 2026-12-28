import { writeFileSync } from 'node:fs';
import { collectKinds, extendOrder, formatCatalogue } from '../src/player/collect.ts';
import { CATALOGUE, LINK_ORDER } from '../src/player/kinds.ts';

// Brings the list of what players can build with up to date with the Levels and models.
const now = collectKinds(CATALOGUE);
writeFileSync(new URL('../player-kinds.json', import.meta.url), formatCatalogue(now));
writeFileSync(new URL('../player-link-order.json', import.meta.url), `${JSON.stringify(extendOrder(LINK_ORDER, now), null, 2)}\n`);
console.log(`${Object.keys(now.kinds).length} kinds of object in ${Object.keys(now.worlds).length} Worlds`);
