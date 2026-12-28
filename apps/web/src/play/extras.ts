import { Group } from 'three';
import { DropMarks } from './drop-marks.ts';
import type { Game } from './game.ts';
import { HeatMarks } from './heat.ts';
import { Marks } from './marks.ts';
import { PickupMeshes } from './pickups.ts';
import { TideWater } from './tide.ts';
import { holeBetween } from './view.ts';
import { WallMeshes } from './walls.ts';
import { WaterJets } from './water.ts';

/** Draws what a Level has besides its objects: walls, gates, bombs, Power-ups, what is hot, the water of sprinklers and of a tide, where loads will land, and the marks that explain them. */
export class Extras {
  readonly group = new Group();
  readonly #walls: WallMeshes;
  readonly #pickups: PickupMeshes;
  readonly #marks: Marks;
  readonly #heat: HeatMarks;
  readonly #drops: DropMarks;
  readonly #water: WaterJets;
  readonly #tide: TideWater;

  constructor({ level, state }: Game, still: boolean) {
    this.#walls = new WallMeshes(level.obstacles);
    this.#pickups = new PickupMeshes(state.objects, still);
    this.#marks = new Marks(level, state, this.#walls.gates, still);
    this.#heat = new HeatMarks(level, state, still);
    this.#drops = new DropMarks(level, still);
    this.#water = new WaterJets(level, state, still);
    this.#tide = new TideWater(level, state, still);
    this.group.add(this.#walls.group, this.#pickups.group, this.#marks.group, this.#heat.group, this.#water.group, this.#drops.group, this.#tide.group);
  }

  /** `seconds` is how much was played since the last frame, which is none while paused. */
  draw({ state, between }: Game, seconds: number): void {
    this.#walls.draw(state, seconds);
    this.#pickups.draw(state, between, seconds);
    const hole = holeBetween(state.previousHole, state.hole, between);
    this.#marks.draw(state, hole, between, seconds);
    this.#heat.draw(state, hole, between, seconds);
    this.#drops.draw(state, hole, seconds);
    this.#water.draw(state, hole, between, seconds);
    this.#tide.draw(state, hole, between, seconds);
  }

  dispose(): void {
    this.#walls.dispose();
    this.#pickups.dispose();
    this.#marks.dispose();
    this.#heat.dispose();
    this.#drops.dispose();
    this.#water.dispose();
    this.#tide.dispose();
  }
}
