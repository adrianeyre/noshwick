import { loadPhysics, parseLevel } from '@noshwick/simulation';
import { afterEach, expect, test } from 'vitest';
import { reactionTo } from '../src/play/companion.ts';
import { Game } from '../src/play/game.ts';
import type { Run } from '../src/play/run.ts';
import { cubes, SILENT } from './scene.ts';

const physics = await loadPhysics();
const games: Game[] = [];
afterEach(() => games.splice(0).forEach((game) => game.free()));

function open(botSeed?: number) {
  const heard: string[] = [];
  const runs: Run[] = [];
  const sounds = { ...SILENT, clear: () => heard.push('clear'), fail: () => heard.push('fail') };
  const game = new Game(physics, parseLevel(cubes([[0, -4], [6, 0]], 20)), sounds, { endless: true, recorder: { start: () => {}, record: (run) => runs.push(run) }, ...(botSeed !== undefined && { botSeed }) });
  games.push(game);
  return { game, heard, endings: () => runs.filter(({ result }) => result !== 'playing') };
}

test('the interface shows the Wave, and the time that it added while the World refills', () => {
  const { game, heard } = open(1);
  expect(game.getStatus()).toMatchObject({ timeLeft: 14, endless: { wave: 1, added: null } });
  let before = game.state;
  while (game.getStatus().endless!.wave === 1) {
    before = game.state;
    game.advance(1 / 60);
  }

  expect(game.getStatus()).toMatchObject({ phase: 'playing', endless: { wave: 2, added: 12 }, targets: [{ remaining: 2 }] });
  expect(heard).toEqual(['clear']);
  expect(reactionTo(before, game.state)).toMatchObject({ gesture: 'celebrate' });
  while (game.getStatus().endless!.added !== null) game.advance(1 / 60);
  expect(game.getStatus()).toMatchObject({ phase: 'playing', tier: 1, meter: 0 });
});

test('the end of a run is told once with its Score and Wave, and it can be played again', () => {
  const { game, heard, endings } = open(1);
  while (game.getStatus().phase !== 'failed') game.advance(1 / 30);
  for (let frame = 0; frame < 60; frame += 1) game.advance(1 / 60);

  const { score, endless } = game.getStatus();
  expect(endless!.wave).toBeGreaterThan(1);
  expect(endings()).toHaveLength(1);
  expect(endings()[0]).toMatchObject({ result: 'failed', score, wave: endless!.wave });
  expect(heard.at(-1)).toBe('fail');

  game.restart();
  expect(game.getStatus()).toMatchObject({ score: 0, timeLeft: 14, endless: { wave: 1 } });
});

test('nothing is told of a Level that is left or started again before its end', () => {
  const { game, endings } = open();
  game.steering.drag(1, 0);
  for (let frame = 0; frame < 60; frame += 1) game.advance(1 / 60);
  game.restart();
  expect(endings()).toEqual([]);
});

test('Relaxed Mode changes nothing, because Endless is about the time', () => {
  const game = new Game(physics, parseLevel(cubes([[0, -4]], 20)), SILENT, { endless: true, relaxed: true });
  games.push(game);
  expect(game.canRelax).toBe(false);
  expect(game.getStatus().timeLeft).toBe(14);
  game.setRelaxed(true);
  game.restart();
  expect(game.getStatus().timeLeft).toBe(14);
});
