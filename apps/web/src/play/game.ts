import {
  Bot,
  Endless,
  EndlessBot,
  loadLevel,
  Runner,
  Simulation,
  withoutPowerUps,
  type CraneState,
  type HeatedObject,
  type LevelFile,
  type LevelSpec,
  type Material,
  type Physics,
  type Pickup,
  type Playable,
  type PowerUpType,
  type SimulationState,
  type Stars,
  type TargetCount,
  TICKS_PER_SECOND,
} from '@noshwick/simulation';
import type { Touch } from '../touch.ts';
import { findFinalFall, speedAt } from './final-fall.ts';
import { MechanicEars, type Noise } from './mechanic-ears.ts';
import { type Run, RunRecord } from './run.ts';
import { Steering } from './steering.ts';
import { viewScale } from './view.ts';

/** The longest that one frame counts for. A slower device plays in slow motion instead of jumping ahead. */
const LONGEST_FRAME = 0.08;

/** What the game asks to be heard. */
export interface GameSounds {
  /** The Combo includes this swallow, so it starts at 1. */
  swallow(material: Material, combo: number): void;
  reachTier(): void;
  /** The warning before a crowd comes out. */
  ringBell(): void;
  /** Something nearby starts to heat up, as a warning. */
  heatUp(): void;
  /** Something nearby is now hot. */
  sizzle(): void;
  /** The hole touches something hot and Shrinks. */
  burn(): void;
  /** A crane is about to let go of something nearby, as a warning. */
  warnOfLoad(): void;
  /** Something that a crane let go of hits the ground nearby. */
  land(): void;
  /** The water of a sprinkler nearby comes on. */
  spray(): void;
  /** The tide is about to turn. */
  turnTide(): void;
  /** A wave is about to break. */
  breakWave(): void;
  /** The hole turns a belt round. */
  switchBelt(): void;
  /** A ghost nearby is about to move something. */
  haunt(): void;
  /** The hole comes onto ice at speed. */
  slide(): void;
  clear(): void;
  fail(): void;
  /** A bomb goes off and the hole Shrinks. */
  bomb(): void;
  /** A Shield stops a bomb. */
  block(): void;
  collectPowerUp(): void;
  openGate(): void;
  /** Something leaps out from under furniture. */
  reveal(): void;
  /** A Target was swallowed out of turn. */
  mistake(): void;
  /** A vehicle is about to reach the hole, as a warning. */
  honk(): void;
  /** An animal nearby notices the hole and runs. */
  startle(): void;
  /** A stack nearby comes down. */
  topple(): void;
}

/** Seconds for which the interface says that a Target was out of turn. */
const NOTICE = 2.5;
/** How near the rim something heats up or comes down when the player is told, in metres for a hole with a radius of 1 m. */
const NEARBY = 5;
const BESIDE = 2.2;

/** Whether an object is within some metres of the rim, which count for more as the camera moves back from a wider hole. */
function isNear({ hole, objects }: SimulationState, object: number, metres: number): boolean {
  const { position: [x, , z], spec: { size: [width, , depth] } } = objects[object]!;
  return Math.hypot(x - hole.x, z - hole.z) < hole.radius + Math.max(width, depth) / 2 + metres * viewScale(hole.radius);
}

/** Metres per second from which the hole is heard as it comes onto ice. */
const SLIDING = 3;

function speedOf({ hole, previousHole }: SimulationState): number {
  return Math.hypot(hole.x - previousHole.x, hole.z - previousHole.z) * TICKS_PER_SECOND;
}

/** Whether the edge of a crane's mark is within some metres of the rim, measured in the same way. */
function isMarkNear({ hole }: SimulationState, { mark }: CraneState, metres: number): boolean {
  return mark !== null && Math.hypot(mark.x - hole.x, mark.z - hole.z) < hole.radius + mark.reach + metres * viewScale(hole.radius);
}

/** A Power-up that is working, as the interface shows it. */
export interface ShownEffect {
  readonly type: PowerUpType;
  /** Whole seconds, or null for a Shield, which lasts until it is used. */
  readonly left: number | null;
  /** Whole twentieths of its time that are left. */
  readonly share: number;
}

/** What the interface shows. A new object is made only when something in it changes. */
export interface Status {
  readonly phase: 'ready' | 'playing' | 'cleared' | 'failed';
  readonly paused: boolean;
  readonly tier: number;
  readonly tiers: number;
  /** Whole percent. */
  readonly meter: number;
  /** Whole seconds, or null in Relaxed Mode. */
  readonly timeLeft: number | null;
  readonly targets: readonly TargetCount[];
  /** What the current Combo multiplies Score by, or 1 without one. */
  readonly multiplier: number;
  /** Whole twentieths of the Combo time that are left. */
  readonly comboLeft: number;
  /** Whether a bell is ringing as a warning that a crowd is about to come out. */
  readonly ringing: boolean;
  /** Whether something beside the hole is about to be hot. */
  readonly heating: boolean;
  /** Whether the tide is about to turn. */
  readonly turning: boolean;
  /** Whether a wave is about to break. */
  readonly breaking: boolean;
  /** Whether a crane is about to let go of something beside the hole or above it. */
  readonly dropping: boolean;
  readonly score: number;
  readonly stars: Stars;
  /** In Endless, the Wave, and the whole seconds that were just added while the World refills. */
  readonly endless: { readonly wave: number; readonly added: number | null } | null;
  /** With Sorting, the kind of Target whose turn it is. */
  readonly next: string | null;
  readonly effects: readonly ShownEffect[];
  /** Whole seconds until a Shrink ends, or 0. */
  readonly shrinkLeft: number;
  /** Whether something hot caused the last Shrink, and not a bomb. */
  readonly burnt: boolean;
  /** What slows the hole at the moment, if anything. With the Weight rule it is always there, to show the limit. */
  readonly load: { readonly count: number; readonly limit: number | null; readonly left: number } | null;
  /** Whether the last Target is falling. */
  readonly last: boolean;
  /** Seconds just lost by swallowing a Target out of turn, which is none in Relaxed Mode, or null. */
  readonly penalty: number | null;
}

/** What can differ from a player's ordinary visit. */
export interface GameOptions {
  /** Plays Endless instead of the Level by itself. */
  readonly endless?: boolean;
  /** Lets the Bot steer instead of the player, repeating exactly the run that it has with this seed. */
  readonly botSeed?: number;
  /** Adds what happens to the player's progress. Nothing that it does reaches the simulation. */
  readonly recorder?: GameRecorder;
  /** Whether to start in Relaxed Mode, without a timer. It changes nothing for the Bot or in Endless, which are always timed. */
  readonly relaxed?: boolean;
  /** Told what the player should feel. */
  readonly feel?: (touch: Touch) => void;
}

export interface GameRecorder {
  /** The Level starts from the beginning. */
  start(): void;
  /** Something has happened that progress may depend on. It is told again with everything since the start. */
  record(run: Run): void;
}

/**
 * One visit to a Level, and the only part of the web app that can change a simulation. Components read
 * its state and pass it time and steering.
 */
export class Game {
  readonly steering = new Steering();
  readonly level: LevelFile;
  readonly #physics: Physics;
  readonly #spec: LevelSpec;
  readonly #sounds: GameSounds;
  readonly #botSeed: number | undefined;
  readonly #isEndless: boolean;
  readonly #recorder: GameRecorder | undefined;
  readonly #feel: ((touch: Touch) => void) | undefined;
  readonly #listeners = new Set<() => void>();
  #run: RunRecord;
  #simulation: Playable;
  #runner: Runner;
  #started: boolean;
  #paused = false;
  #freed = false;
  /** Whether this play is in Relaxed Mode, and whether the next one will be. */
  #relaxed: boolean;
  #wantsRelaxed: boolean;
  #sinceSwallow = Infinity;
  #sinceMistake = Infinity;
  #burnt = false;
  #ears: MechanicEars;
  /** The last Target while it falls, and the seconds since it started to, as the player counts them. */
  #finalFall: { readonly object: number; since: number } | null = null;
  #status: Status;

  constructor(physics: Physics, level: LevelFile, sounds: GameSounds, { botSeed, endless = false, recorder, relaxed = false, feel }: GameOptions = {}) {
    this.level = level;
    this.#physics = physics;
    const spec = loadLevel(level);
    // The Bot proves that a Level can be cleared without any help, so there is none to see when it is watched.
    this.#spec = botSeed === undefined ? spec : withoutPowerUps(spec);
    this.#sounds = sounds;
    this.#botSeed = botSeed;
    this.#isEndless = endless;
    this.#recorder = recorder;
    this.#feel = feel;
    this.#ears = new MechanicEars(level);
    this.#relaxed = relaxed && this.canRelax;
    this.#wantsRelaxed = this.#relaxed;
    this.#started = botSeed !== undefined;
    this.#simulation = this.#createSimulation();
    this.#runner = this.#createRunner();
    this.#run = new RunRecord(this.state);
    this.#status = this.#readStatus();
  }

  readonly subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  readonly getStatus = (): Status => this.#status;

  /** The latest step, to draw. It is a copy, so drawing can't change the simulation. */
  get state(): SimulationState {
    return this.#simulation.state;
  }

  /** How far this frame is between the last two steps, from 0 to 1. */
  get between(): number {
    return this.#runner.between;
  }

  /** Whether the Bot steers, and not the player. */
  get isWatched(): boolean {
    return this.#botSeed !== undefined;
  }

  /** Whether this can be played in Relaxed Mode. The Bot proves that the time is enough, and Endless is about the time. */
  get canRelax(): boolean {
    return !this.isWatched && !this.#isEndless;
  }

  /** Whether steering does anything at the moment. */
  get playable(): boolean {
    return !this.#paused && this.state.result === 'playing';
  }

  /** Seconds of play since anything was swallowed. */
  get sinceSwallow(): number {
    return this.#sinceSwallow;
  }

  /** Where the last Target is while it falls, or null. */
  get finalFall(): { readonly x: number; readonly z: number } | null {
    if (!this.#finalFall) return null;
    const [x, , z] = this.state.objects[this.#finalFall.object]!.position;
    return { x, z };
  }

  /** Plays one frame. `still` is for players who prefer less motion: the last Target then falls at the usual speed. */
  advance(seconds: number, still = false): void {
    if (this.#freed || !this.playable) return;
    const real = Math.min(seconds, LONGEST_FRAME);
    const frame = this.#finalFall && !still ? real * speedAt(this.#finalFall.since) : real;
    if (this.#finalFall) this.#finalFall.since += real;
    const before = this.state;
    const drag = this.steering.take(frame, before.topSpeed);
    if (drag.x !== 0 || drag.z !== 0) this.#started = true;
    this.#sinceSwallow += frame;
    this.#sinceMistake += frame;
    this.#runner.advance(frame, drag);
    if (this.state !== before) {
      this.#react(before, this.state);
      this.#followFinalFall();
      if (this.#run.follow(this.state)) this.#recorder?.record(this.#run.read());
    }
    this.#publish();
  }

  pause(): void {
    if (!this.playable) return;
    this.#paused = true;
    this.steering.letGo();
    this.#publish();
  }

  resume(): void {
    this.#paused = false;
    this.#publish();
  }

  /**
   * Turns Relaxed Mode on or off. A Level that has begun keeps its timer, or goes on without one, until it is started
   * again. Otherwise part of a play would be timed, and nobody could say what it was worth.
   */
  setRelaxed(relaxed: boolean): void {
    if (this.#freed || !this.canRelax) return;
    this.#wantsRelaxed = relaxed;
    if (this.#started || this.state.result !== 'playing' || relaxed === this.#relaxed) return;
    this.#begin(false);
    this.#publish();
  }

  /** Starts the Level again. Everything loaded is kept, so this takes only as long as placing the objects. */
  restart(): void {
    // Relaxed Mode has no time to run out of, so a clear in it isn't one after a failure.
    this.#begin(this.state.result === 'failed' && !this.#wantsRelaxed);
    this.#started = this.isWatched;
    this.#paused = false;
    this.#publish();
  }

  /** Releases the physics engine's memory. Frames that are still on their way then do nothing. */
  free(): void {
    if (this.#freed) return;
    this.#freed = true;
    this.#simulation.free();
  }

  #begin(afterFailure: boolean): void {
    this.#relaxed = this.#wantsRelaxed;
    this.#simulation.free();
    this.#simulation = this.#createSimulation();
    this.#runner = this.#createRunner();
    this.#run = new RunRecord(this.state, afterFailure);
    this.#recorder?.start();
    this.#sinceSwallow = Infinity;
    this.#sinceMistake = Infinity;
    this.#burnt = false;
    this.#finalFall = null;
    this.#ears = new MechanicEars(this.level);
    this.steering.letGo();
  }

  #createSimulation(): Playable {
    const seed = this.#botSeed ?? this.level.seed;
    if (this.#isEndless) return new Endless(this.#physics, this.#spec, seed);
    return new Simulation(this.#physics, this.#spec, seed, { relaxed: this.#relaxed });
  }

  #createRunner(): Runner {
    if (this.#botSeed === undefined) return new Runner(this.#simulation);
    return new Runner(this.#simulation, this.#isEndless ? new EndlessBot(this.#spec, this.#botSeed) : new Bot(this.#spec, this.#botSeed));
  }

  #followFinalFall(): void {
    if (this.#isEndless) return;
    const object = findFinalFall(this.state);
    // Something that gets out of the hole again takes the moment with it.
    if (object === null) this.#finalFall &&= this.state.result === 'cleared' ? this.#finalFall : null;
    else this.#finalFall ??= { object, since: 0 };
  }

  #react(before: SimulationState, after: SimulationState): void {
    const gone = after.objects.filter(({ phase }, index) => phase === 'swallowed' && before.objects[index]!.phase !== 'swallowed');
    const swallowed = gone.filter(({ spec, returns }) => !spec.pickup && !returns);
    swallowed.forEach(({ spec }, index) => {
      this.#sounds.swallow(this.level.objects[spec.kind]!.material, Math.max(1, after.combo.count - swallowed.length + index + 1));
    });
    if (swallowed.length > 0) {
      this.#sinceSwallow = 0;
      this.#feel?.('swallow');
    }
    for (const noise of this.#ears.listen(after)) this.#makeNoise(noise);
    this.#hearPickups(gone.flatMap(({ spec: { pickup } }) => pickup ?? []), before);
    if (after.hiding.length < before.hiding.length) this.#sounds.reveal();
    if (after.gates.some(({ isOpen }, index) => isOpen && !before.gates[index]!.isOpen)) this.#sounds.openGate();
    if (after.mistakes > before.mistakes) {
      this.#sinceMistake = 0;
      this.#sounds.mistake();
    }
    // Before the end of the Level, so that the end is heard instead of a bell that rings in the same step.
    this.#hearHeat(before, after);
    this.#hearCranes(before, after);
    if (after.sprinklers.some(({ object, isOn }) => isOn && !before.sprinklers.find((other) => other.object === object)?.isOn && isNear(after, object, NEARBY))) this.#sounds.spray();
    if (after.tide && after.tide.turning > 0 && !before.tide?.turning) this.#sounds.turnTide();
    if (after.waves && after.waves.coming > 0 && !before.waves?.coming) this.#sounds.breakWave();
    if (after.belts.some(({ switched }, index) => switched > (before.belts[index]?.switched ?? 0))) this.#sounds.switchBelt();
    if (after.ghosts.some(({ phase, object }, index) => phase === 'warning' && before.ghosts[index]?.phase !== 'warning' && object !== null && isNear(after, object, NEARBY))) this.#sounds.haunt();
    if (after.isSliding && !before.isSliding && speedOf(after) > SLIDING) this.#sounds.slide();
    if (after.bell && after.bell.rings > (before.bell?.rings ?? 0)) this.#sounds.ringBell();
    if (after.result === 'cleared' || (after.endless?.wave ?? 1) > (before.endless?.wave ?? 1)) {
      this.#sounds.clear();
      this.#feel?.('clear');
    } else if (after.result === 'failed') this.#sounds.fail();
    else if (after.tier > before.tier) {
      this.#sounds.reachTier();
      this.#feel?.('tier');
    }
  }

  #makeNoise(noise: Noise): void {
    if (noise === 'honk') this.#sounds.honk();
    else if (noise === 'startle') this.#sounds.startle();
    else this.#sounds.topple();
  }

  /** Only what is on the screen is heard, or a large Level would never be quiet. */
  #hearHeat(before: SimulationState, after: SimulationState): void {
    if (after.heated.length === 0) return;
    const last = new Map(before.heated.map(({ object, phase }) => [object, phase]));
    const started = (wanted: HeatedObject['phase']) => after.heated.some(({ object, phase }) => phase === wanted && last.get(object) !== wanted && isNear(after, object, NEARBY));
    if (started('hot')) this.#sounds.sizzle();
    if (started('warning')) this.#sounds.heatUp();
    if (after.burns > before.burns) {
      this.#burnt = true;
      this.#sounds.burn();
      this.#feel?.('bomb');
    }
  }

  #hearCranes(before: SimulationState, after: SimulationState): void {
    after.cranes.forEach((crane, index) => {
      const last = before.cranes[index];
      if (!last) return;
      // The mark is gone once the load is down.
      if (crane.landings > last.landings && isMarkNear(after, last, NEARBY)) this.#sounds.land();
      if (crane.phase === 'warning' && last.phase !== 'warning' && isMarkNear(after, crane, NEARBY)) this.#sounds.warnOfLoad();
    });
  }

  #hearPickups(pickups: readonly Pickup[], before: SimulationState): void {
    const bombs = pickups.filter(({ type }) => type === 'bomb').length;
    if (pickups.length > bombs) this.#sounds.collectPowerUp();
    // A Shield stops only one bomb.
    const blocked = bombs > 0 && before.effects.some(({ type }) => type === 'shield');
    if (blocked) this.#sounds.block();
    if (bombs <= (blocked ? 1 : 0)) return;
    this.#burnt = false;
    this.#sounds.bomb();
    this.#feel?.('bomb');
  }

  #publish(): void {
    const status = this.#readStatus();
    if (JSON.stringify(status) === JSON.stringify(this.#status)) return;
    this.#status = status;
    for (const listener of this.#listeners) listener();
  }

  #readStatus(): Status {
    const { result, tier, tiers, meter, timeLeft, targets, combo, score, stars, next, effects, shrinkLeft, load, bell, heated, cranes, tide, waves, endless } = this.state;
    const sorting = this.level.specialRules.find(({ type }) => type === 'sorting');
    return {
      phase: result === 'playing' && !this.#started ? 'ready' : result,
      paused: this.#paused,
      tier,
      tiers,
      meter: Math.floor(meter * 100),
      timeLeft: timeLeft === null ? null : Math.ceil(timeLeft),
      targets,
      multiplier: combo.multiplier,
      comboLeft: Math.ceil(combo.left * 20),
      ringing: result === 'playing' && bell !== null && bell.warning > 0,
      heating: result === 'playing' && heated.some(({ object, phase }) => phase === 'warning' && isNear(this.state, object, BESIDE)),
      turning: result === 'playing' && tide !== null && tide.turning > 0,
      breaking: result === 'playing' && waves !== null && waves.coming > 0,
      dropping: result === 'playing' && cranes.some((crane) => crane.phase === 'warning' && isMarkNear(this.state, crane, BESIDE)),
      score,
      stars,
      endless: endless && { wave: endless.wave, added: endless.refill && Math.round(endless.refill.added) },
      next,
      effects: effects.map(({ type, left, share }) => ({ type, left: left === null ? null : Math.ceil(left), share: Math.ceil(share * 20) })),
      shrinkLeft: Math.ceil(shrinkLeft),
      burnt: this.#burnt,
      last: this.#finalFall !== null && result === 'playing',
      load: load.count > 0 || load.limit !== null ? { count: load.count, limit: load.limit, left: Math.ceil(load.left) } : null,
      penalty: sorting?.type === 'sorting' && this.#sinceMistake < NOTICE ? (timeLeft === null ? 0 : sorting.penalty) : null,
    };
  }
}
