import { loadLevel, loadPhysics, parseLevel, runBot } from '@noshwick/simulation';
import { afterEach, describe, expect, test } from 'vitest';
import { Game, type GameRecorder } from '../src/play/game.ts';
import { chooseLooks, looksOf } from '../src/play/looks.ts';
import { isUnlocked } from '../src/progress/campaign.ts';
import { addPlay } from '../src/progress/changes.ts';
import { NEW_SAVE } from '../src/progress/save.ts';
import { cubes, SILENT } from './scene.ts';

const physics = await loadPhysics();
const FRAME = 1 / 60;
const games: Game[] = [];
afterEach(() => games.splice(0).forEach((game) => game.free()));

/** Opens a Level of cubes, and notes every sound in the order it is asked for. */
function open(...level: Parameters<typeof cubes>) {
  const heard: string[] = [];
  const game = new Game(physics, parseLevel(cubes(...level)), {
    swallow: (material, combo) => heard.push(`${material} ${combo}`),
    reachTier: () => heard.push('tier'),
    ringBell: () => heard.push('bell'),
    heatUp: () => heard.push('heat'),
    sizzle: () => heard.push('sizzle'),
    burn: () => heard.push('burn'),
    spray: () => heard.push('spray'),
    turnTide: () => heard.push('tide'),
    breakWave: () => heard.push('wave'),
    switchBelt: () => heard.push('switch'),
    haunt: () => heard.push('haunt'),
    slide: () => heard.push('slide'),
    clear: () => heard.push('clear'),
    fail: () => heard.push('fail'),
    bomb: () => heard.push('bomb'),
    block: () => heard.push('block'),
    collectPowerUp: () => heard.push('power-up'),
    openGate: () => heard.push('gate'),
    mistake: () => heard.push('mistake'),
    reveal: () => heard.push('reveal'),
    warnOfLoad: () => heard.push('load'),
    land: () => heard.push('thud'),
    honk: () => heard.push('honk'),
    startle: () => heard.push('startle'),
    topple: () => heard.push('topple'),
  });
  games.push(game);
  return { game, heard };
}

function play(game: Game, seconds: number): void {
  for (let frame = 0; frame < seconds * 60; frame += 1) game.advance(FRAME);
}

describe('steering', () => {
  test.each([
    ['a key', (game: Game) => game.steering.press('KeyW')],
    ['a stick', (game: Game) => (game.steering.stick = { x: 0, z: -1 })],
  ])('%s moves the hole at its top speed, and it stops soon after', (_, hold) => {
    const { game } = open([[15, 15]]);
    hold(game);
    play(game, 1);
    const from = game.state.hole.z;
    play(game, 0.5);

    expect(from - game.state.hole.z).toBeCloseTo(3.5, 1);
    game.steering.letGo();
    play(game, 1);
    expect(game.state.hole.z).toBeCloseTo(-10.5, 0);
    expect(game.state.hole.z).toBeCloseTo(game.state.previousHole.z, 3);
  });

  test('the first steering starts the timer', () => {
    const { game } = open([[15, 15]]);
    play(game, 2);
    expect(game.getStatus()).toMatchObject({ phase: 'ready', timeLeft: 30 });

    game.steering.drag(1, 0);
    play(game, 2);
    expect(game.getStatus()).toMatchObject({ phase: 'playing', timeLeft: 28 });
  });
});

describe('pausing', () => {
  test('stops everything, and lets go of the steering', () => {
    const { game } = open([[15, 15]]);
    game.steering.press('KeyD');
    play(game, 1);
    game.pause();
    const paused = game.state;
    play(game, 5);
    expect(game.state).toBe(paused);
    expect(game.getStatus().paused).toBe(true);

    game.resume();
    play(game, 2);
    expect(game.state.hole.x).toBeLessThan(paused.hole.x + 1);
    expect(game.getStatus()).toMatchObject({ paused: false, timeLeft: 27 });
  });

  test('a finished Level cannot be paused', () => {
    const { game } = open([[15, 15]], 1);
    game.steering.drag(1, 0);
    play(game, 2);
    game.pause();

    expect(game.getStatus()).toMatchObject({ phase: 'failed', paused: false });
  });
});

describe('sounds', () => {
  test('swallows sound like their material and count up the Combo, then the Level is cleared', () => {
    const { game, heard } = open([[0, -3], [0, -5], [0, -7]], 30, 'metal');
    for (const distance of [3, 2, 2]) {
      game.steering.drag(0, -distance);
      play(game, 1);
    }

    expect(heard).toEqual(['metal 1', 'tier', 'metal 2', 'metal 3', 'clear']);
    expect(game.getStatus()).toMatchObject({ phase: 'cleared', stars: 3 });
  });

  test('the Combo starts again after a pause in swallowing', () => {
    const { game, heard } = open([[0, -3], [0, -12]]);
    game.steering.drag(0, -3);
    play(game, 4);
    game.steering.drag(0, -9);
    play(game, 4);

    expect(heard.filter((sound) => sound.startsWith('wood'))).toEqual(['wood 1', 'wood 1']);
  });

  test('running out of time has its own', () => {
    const { game, heard } = open([[15, 15]], 1);
    game.steering.drag(1, 0);
    play(game, 2);

    expect(heard).toEqual(['fail']);
  });
});

test('starting again puts everything back as it was', () => {
  const { game } = open([[0, -3], [15, 15]]);
  const before = { status: game.getStatus(), state: game.state };
  game.steering.drag(0, -3);
  play(game, 2);
  game.steering.press('KeyW');
  expect(game.getStatus().targets[0]!.remaining).toBe(1);

  game.restart();

  expect(game.getStatus()).toEqual(before.status);
  expect(game.state).toEqual(before.state);
  play(game, 1);
  expect(game.state.hole).toMatchObject({ x: 0, z: 0 });
});

describe('watching the Bot', () => {
  const level = parseLevel(cubes([[0, -3], [5, -5], [-6, 4]]));
  const watch = (frame: number, botSeed = 7) => {
    const game = new Game(physics, level, SILENT, { botSeed });
    games.push(game);
    for (let count = 0; count < 60 / frame && game.playable; count += 1) game.advance(frame);
    return game;
  };

  test.each([1 / 144, 1 / 60, 1 / 25])('repeats exactly the run that it reported, with frames of %d s', (frame) => {
    const { result, timeLeft, stars } = runBot(physics, loadLevel(level), 7);

    expect(watch(frame).state).toMatchObject({ result, timeLeft, stars });
  });

  test('starts at once, ignores the player and can be watched again', () => {
    const game = new Game(physics, level, SILENT, { botSeed: 7 });
    games.push(game);
    expect(game.getStatus().phase).toBe('playing');
    const once = watch(1 / 60).state;

    game.steering.press('KeyD');
    play(game, 60);
    expect(game.state).toEqual(once);
    game.restart();
    expect(game.getStatus().phase).toBe('playing');
    play(game, 60);
    expect(game.state).toEqual(once);
  });
});

test('the interface hears only about changes that it shows', () => {
  const { game } = open([[15, 15]]);
  let updates = 0;
  game.subscribe(() => (updates += 1));
  game.steering.drag(1, 0);
  play(game, 2);

  // The start, and then once for each second.
  expect(updates).toBeLessThanOrEqual(4);
});

test('a frame that arrives after leaving does nothing', () => {
  const { game } = open([[0, -3]]);
  game.free();

  expect(() => game.advance(FRAME)).not.toThrow();
});

test('kinds of one material get their own colours, and Targets are marked', () => {
  const crate = { shape: 'box', size: [1, 1, 1], material: 'wood' } as const;
  const looks = chooseLooks({ objects: { crate: { ...crate, size: [1, 1, 1] }, post: { ...crate, size: [1, 3, 1] } }, targets: ['post'] });

  expect(looks[0]!.colour).not.toBe(looks[1]!.colour);
  expect(looks.map(({ isTarget }) => isTarget)).toEqual([false, true]);
});

const place = (kind: string, x: number, z: number) => ({ kind, x, z });
const ahead = (game: Game, metres: number, seconds: number) => {
  game.steering.drag(0, -metres);
  play(game, seconds);
};
const bomb = (z: number) => ({ type: 'bomb', x: 0, z, scale: 0.5, seconds: 5 });

describe('obstacles, Power-ups and Special Rules', () => {
  const crate = { shape: 'box', size: [1, 1, 1], material: 'wood' };
  const openWith = (changes: object, options?: { botSeed: number }) => {
    const heard: string[] = [];
    const file = {
      version: 1, world: 'testing ground', seed: 1, timeLimit: 30, tierMass: [], objects: { crate }, targets: ['crate'],
      layout: { width: 40, depth: 40, placements: [place('crate', 15, 15)] }, ...changes,
    };
    const note = (name: string) => () => heard.push(name);
    const sounds = {
      swallow: note('swallow'), reachTier: note('tier'), ringBell: note('bell'), heatUp: note('heat'), sizzle: note('sizzle'), burn: note('burn'), spray: note('spray'), turnTide: note('tide'), breakWave: note('wave'), switchBelt: note('switch'), haunt: note('haunt'), slide: note('slide'), clear: note('clear'), fail: note('fail'), bomb: note('bomb'), block: note('block'),
      collectPowerUp: note('power-up'), openGate: note('gate'), mistake: note('mistake'), reveal: note('reveal'), warnOfLoad: note('load'), land: note('thud'),
      honk: note('honk'), startle: note('startle'), topple: note('topple'),
    };
    const game = new Game(physics, parseLevel(file), sounds, options);
    games.push(game);
    return { game, heard };
  };
  const freeze = { type: 'freeze', x: 0, z: -3, seconds: 4 };

  test('an effect is shown with the time that it has left, and nothing of it is there after starting again', () => {
    const { game, heard } = openWith({ powerUps: [freeze] });
    const before = game.getStatus();
    ahead(game, 3, 1.5);

    const { effects, timeLeft } = game.getStatus();
    expect(effects).toMatchObject([{ type: 'freeze', left: expect.any(Number) }]);
    expect(effects[0]!.left).toBeLessThanOrEqual(4);
    expect(heard).toEqual(['power-up']);
    play(game, 1);
    expect(game.getStatus()).toMatchObject({ timeLeft, effects: [{ left: effects[0]!.left! - 1 }] });

    game.restart();
    expect(game.getStatus()).toEqual(before);
    expect(game.state.effects).toEqual([]);
  });

  test('a Shield stops one bomb, and the next one Shrinks the hole', () => {
    const { game, heard } = openWith({ powerUps: [{ type: 'shield', x: 0, z: -2.5 }], obstacles: [bomb(-6), bomb(-10)] });
    ahead(game, 2.5, 1.5);
    expect(game.getStatus().effects).toEqual([{ type: 'shield', left: null, share: 20 }]);
    ahead(game, 3.5, 1.5);
    expect(game.getStatus()).toMatchObject({ effects: [], shrinkLeft: 0 });
    ahead(game, 4, 1.5);

    expect(game.getStatus().shrinkLeft).toBeGreaterThan(0);
    expect(heard).toEqual(['power-up', 'block', 'bomb']);
  });

  test('a Target out of turn is a mistake that is shown for a moment', () => {
    const { game, heard } = openWith({
      objects: { crate, barrel: crate }, targets: ['crate', 'barrel'], specialRules: [{ type: 'sorting', penalty: 5 }],
      layout: { width: 40, depth: 40, placements: [place('barrel', 0, -3), place('crate', 15, 15)] },
    });
    expect(game.getStatus()).toMatchObject({ next: 'crate', penalty: null });
    ahead(game, 3, 1.2);

    expect(heard).toEqual(['mistake']);
    expect(game.getStatus()).toMatchObject({ next: 'crate', penalty: 5, timeLeft: 24, targets: [{ remaining: 1 }, { remaining: 1 }] });
    ahead(game, 8, 3);
    expect(game.getStatus().penalty).toBeNull();
  });

  test('a key opens its gate, and heavy items count towards the limit', () => {
    const { game, heard } = openWith({
      objects: { crate, 'yard key': crate, anvil: crate }, specialRules: [{ type: 'weight', limit: 1 }],
      obstacles: [{ type: 'gate', x: 0, z: -12, length: 6, key: 'yard key' }, { type: 'heavy', kind: 'anvil', speed: 0.5, seconds: 10 }],
      layout: { width: 40, depth: 40, placements: [place('yard key', 0, -3), place('anvil', 0, -5), place('anvil', 0, -6.5), place('crate', 15, 15)] },
    });
    expect(game.getStatus().load).toEqual({ count: 0, limit: 1, left: 0 });
    for (const metres of [3, 2, 1.5]) ahead(game, metres, 1.2);

    expect(heard.filter((sound) => sound === 'gate')).toHaveLength(1);
    expect(game.state.gates).toMatchObject([{ isOpen: true }]);
    expect(game.getStatus().load).toMatchObject({ count: 2, limit: 1 });
  });

  test('something that leaps out from under furniture is heard once, before it is swallowed', () => {
    const { game, heard } = openWith({
      objects: { crate, blanket: { shape: 'box', size: [1.2, 1, 1.2], material: 'soft' } },
      mechanics: [{ type: 'hide', under: ['blanket'] }],
      layout: { width: 40, depth: 40, placements: [place('blanket', 0, -3), place('crate', 0, -3), place('crate', 15, 15)] },
    });
    expect(game.getStatus().targets).toMatchObject([{ total: 2, remaining: 2 }]);
    ahead(game, 3, 1.2);

    expect(heard).toEqual(['reveal', 'swallow']);
    expect(game.getStatus().targets).toMatchObject([{ total: 2, remaining: 2 }]);
  });

  test('there are no Power-ups while the Bot is watched', () => {
    const { game } = openWith({ powerUps: [freeze] }, { botSeed: 1 });

    expect(game.state.objects.filter(({ spec }) => spec.pickup)).toEqual([]);
  });

  test('a key without a model looks like its symbol', () => {
    const looks = looksOf(parseLevel({
      version: 1, world: 'testing ground', seed: 1, timeLimit: 30, tierMass: [], objects: { crate, 'yard key': crate }, targets: ['crate'],
      obstacles: [{ type: 'gate', x: 0, z: -12, length: 6, key: 'yard key' }],
      layout: { width: 40, depth: 40, placements: [place('yard key', 0, -3), place('crate', 5, 5)] },
    }));

    expect(looks.map(({ symbol }) => symbol)).toEqual([undefined, 'star']);
  });
});

const openCounted = (relaxed: boolean, timeLimit = 1) => {
  const progress = { save: NEW_SAVE, rewards: [] as string[], afterFailure: null as boolean | null };
  const recorder: GameRecorder = {
    start: () => {},
    record: (run) => {
      const { save, rewards } = addPlay(progress.save, { ...run, level: 'city/1' }, '2026-12-24');
      progress.save = save;
      progress.rewards.push(...rewards.map(({ type }) => type));
      progress.afterFailure = run.afterFailure;
    },
  };
  const game = new Game(physics, parseLevel(cubes([[0, -3], [0, -12]], timeLimit)), SILENT, { relaxed, recorder });
  games.push(game);
  return { game, progress };
};

const swallowAll = (game: Game) => {
  for (const distance of [3, 9]) {
    game.steering.drag(0, -distance);
    play(game, 3);
  }
};

describe('Relaxed Mode', () => {
  test('there is no timer, and a clear earns 1 Star, counts towards the next Course and fills the Album', () => {
    const { game, progress } = openCounted(true);
    // One clear short of what opens Course 2.
    progress.save = { ...NEW_SAVE, levels: Object.fromEntries(['farmyard', 'school', 'supermarket', 'kitchen', 'bedroom', 'garden'].map((world) => [`${world}/1`, { stars: 1 as const, score: 1 }])) };
    expect(game.getStatus()).toMatchObject({ phase: 'ready', timeLeft: null });
    // Six other Levels of the Course are cleared already, and it takes one more.
    const others = ['farmyard', 'school', 'supermarket', 'kitchen', 'bedroom', 'garden'].map((world) => [`${world}/1`, { stars: 1, score: 1 }] as const);
    progress.save = { ...NEW_SAVE, levels: Object.fromEntries(others) };
    expect(isUnlocked('city/2', progress.save)).toBe(false);
    swallowAll(game);

    expect(game.getStatus()).toMatchObject({ phase: 'cleared', stars: 1, timeLeft: null });
    expect(progress.save.levels['city/1']).toMatchObject({ stars: 1 });
    expect(isUnlocked('city/2', progress.save)).toBe(true);
    expect(progress.rewards).toContain('clear');
    expect(progress.rewards.filter((type) => type === 'star')).toEqual([]);
  });

  test('a clear never takes away Stars that were already earned', () => {
    const { game, progress } = openCounted(true);
    progress.save = { ...NEW_SAVE, levels: { 'city/1': { stars: 3, score: 1 } } };
    swallowAll(game);
    expect(game.getStatus().stars).toBe(1);
    expect(progress.save.levels['city/1']).toMatchObject({ stars: 3 });
  });

  test('it applies at once before the first drag, also while paused', () => {
    const { game } = openCounted(false, 30);
    game.pause();
    game.setRelaxed(true);
    expect(game.getStatus()).toMatchObject({ paused: true, phase: 'ready', timeLeft: null });
    game.setRelaxed(false);
    expect(game.getStatus()).toMatchObject({ paused: true, phase: 'ready', timeLeft: 30 });
  });

  test('a Level that has begun stays as it is until it is started again', () => {
    const { game } = openCounted(false, 30);
    game.steering.drag(1, 0);
    play(game, 2);
    game.setRelaxed(true);
    expect(game.getStatus()).toMatchObject({ phase: 'playing', timeLeft: 28 });
    game.restart();
    expect(game.getStatus()).toMatchObject({ phase: 'ready', timeLeft: null });
  });

  test('a clear after running out of time is not a second wind without a timer', () => {
    const { game, progress } = openCounted(false);
    game.steering.drag(5, 5);
    play(game, 2);
    expect(game.getStatus().phase).toBe('failed');
    game.setRelaxed(true);
    game.restart();
    swallowAll(game);
    expect(game.getStatus().phase).toBe('cleared');
    expect(progress.afterFailure).toBe(false);
  });

  test('the Bot is always timed', () => {
    const game = new Game(physics, parseLevel(cubes([[0, -3]])), SILENT, { relaxed: true, botSeed: 1 });
    games.push(game);
    game.setRelaxed(true);
    expect(game.getStatus().timeLeft).toBe(30);
  });

  test('a mistake with Sorting is shown without any time lost', () => {
    const crate = { shape: 'box', size: [1.1, 1.1, 1.1], material: 'wood' };
    const game = new Game(physics, parseLevel({
      version: 1, world: 'testing ground', seed: 1, timeLimit: 30, tierMass: [], objects: { crate, barrel: crate }, targets: ['crate', 'barrel'],
      specialRules: [{ type: 'sorting', penalty: 5 }],
      layout: { width: 40, depth: 40, placements: [{ kind: 'barrel', x: 0, z: -3 }, { kind: 'crate', x: 15, z: 15 }] },
    }), SILENT, { relaxed: true });
    games.push(game);
    game.steering.drag(0, -3);
    play(game, 1.2);
    expect(game.getStatus()).toMatchObject({ penalty: 0, timeLeft: null, next: 'crate' });
  });
});
