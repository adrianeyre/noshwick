/** Turns a name from the format, such as "timeLimit" or "hay bale", into one to show. */
function toTitle(name: string): string {
  const words = name.replaceAll(/([a-z])([A-Z])/g, '$1 $2').replaceAll('-', ' ').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const SECTIONS: Readonly<Record<string, string>> = {
  layout: 'Size and ground',
  tierMass: 'Tiers',
  objects: 'Kinds of object',
  powerUps: 'Power-ups',
  specialRules: 'Special Rules',
};

/** The heading of a part of the format. */
const toSection = (name: string) => SECTIONS[name] ?? toTitle(name);

const count = (value: number, one: string, many = `${one}s`) => `${value} ${value === 1 ? one : many}`;

/** The editor's own text. It is apart from the game's, so that players never download it. */
export const text = {
  title: 'Level editor',
  loading: 'Loading…',
  name: toTitle,
  file: {
    heading: 'File',
    new: 'New Level',
    open: 'Open a Level…',
    fromDisk: 'Open a file…',
    name: 'File name',
    save: 'Save as it is',
    export: 'Export',
    exporting: 'The Bot is checking it…',
    changed: 'Not saved yet',
    cannotOpen: (name: string) => `${name} can’t be opened`,
    exported: (path: string) => `Exported. It passes the same checks as CI. Put it at ${path}`,
    refused: 'Not exported, because the Bot can’t clear it often enough. See its runs below.',
    broken: 'Not exported, because the Bot stopped working. The browser’s console says why.',
    fix: 'Fix the mistakes below to export it.',
  },
  tools: {
    label: 'Tools',
    undo: 'Undo',
    redo: 'Redo',
    turnLeft: 'Turn left',
    turnRight: 'Turn right',
    duplicate: 'Duplicate',
    delete: 'Delete',
    grid: 'Grid',
    grids: (metres: number) => (metres === 0 ? 'Off' : `${metres} m`),
    above: 'From above',
    showAll: 'Show all',
    play: 'Play',
  },
  palette: {
    heading: 'Objects',
    from: 'From',
    level: 'This Level',
    all: 'Every model',
    as: 'Place as',
    lists: { placements: 'Object', scenery: 'Scenery' },
    empty: 'This Level has no objects yet. Choose a World above.',
    noModel: 'Scenery needs a model',
    placing: (kind: string) => `Click the ground to place: ${kind}. Press Escape to stop.`,
  },
  stage: {
    label: 'Level',
    help: 'Drag an object to move it, or the ground to select several. Drag with the right button to look around, and scroll to zoom.',
  },
  selection: {
    heading: (selected: number) => (selected === 1 ? 'Selected' : `${selected} selected`),
    lists: { placements: 'Object', scenery: 'Scenery', obstacles: 'Obstacle', powerUps: 'Power-up' },
    mixed: 'Mixed',
    selectKind: 'Select all of this kind',
    summary: (parts: readonly { list: 'placements' | 'scenery' | 'obstacles' | 'powerUps'; count: number }[]) => {
      const names = { placements: ['object', 'objects'], scenery: ['piece of scenery', 'pieces of scenery'], obstacles: ['obstacle', 'obstacles'], powerUps: ['Power-up', 'Power-ups'] } as const;
      return parts.map(({ list, count: many }) => count(many, names[list][0], names[list][1])).join(', ');
    },
  },
  section: toSection,
  tiers: {
    leave: (tier: number) => `Mass to leave Tier ${tier}`,
    mass: (needed: number, available: number) => `Needs ${needed.toFixed(1)} in all · ${available.toFixed(1)} available`,
    last: (tier: number, available: number) => `Tier ${tier} is the last · ${available.toFixed(1)} available`,
    add: 'Add a Tier',
    remove: 'Remove the last Tier',
  },
  form: {
    item: (name: string, index: number) => `${toTitle(name)} ${index + 1}`,
    entry: (index: number) => `${index + 1}`,
    add: 'Add',
    addTo: (name: string) => `Add to ${name}`,
    remove: (name: string) => `Remove ${name}`,
    earlier: (name: string) => `Move ${name} earlier`,
    newName: (name: string) => `New name for ${name}`,
    blank: 'Must be filled in',
    chooseKind: 'Choose…',
    unknownKind: (kind: string) => `${kind} (missing)`,
  },
  problems: {
    heading: 'Checks',
    none: 'No mistakes',
    count: (many: number) => count(many, 'mistake'),
    whole: 'The Level',
    where: (path: readonly (string | number)[]) =>
      path.map((part, place) => (typeof part === 'number' ? String(part + 1) : place === 0 ? toSection(part) : toTitle(part))).join(' › '),
  },
  bot: {
    heading: 'Bot',
    run: 'Run the Bot',
    stop: 'Stop',
    running: 'Playing…',
    passed: (counted: number, runs: number) => `Passed: ${counted} of ${runs} runs count`,
    failed: (counted: number, runs: number, needed: number) => `Failed: ${counted} of ${runs} runs count, and ${needed} are needed`,
    broken: 'The Bot stopped working. The browser’s console says why.',
    stale: 'The Level has changed since these runs.',
    seed: 'Seed',
    result: 'Result',
    results: { cleared: 'Cleared', failed: 'Time’s up' },
    tooSlow: 'Cleared too late to count',
    timeLeft: 'Time left',
    seconds: (seconds: number) => `${seconds.toFixed(1)} s`,
    stars: 'Stars',
    watch: 'Watch',
    watchSeed: (seed: number) => `Watch seed ${seed}`,
  },
  play: {
    back: 'Back to editing',
    testing: 'Testing the Level',
    watching: (seed: number) => `Watching the Bot with seed ${seed}`,
  },
};
