import { sceneryDetail } from '@noshwick/models';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Euler, Quaternion, Vector3 } from 'three';
import type { AvatarLook } from '../avatar/appearance.ts';
import { AvatarFigure } from '../avatar/figure.ts';
import { loadAvatar } from '../avatar/load.ts';
import { Performer } from '../avatar/motions.ts';
import { quality } from '../quality/quality.ts';
import { CompanionPath, LEAN_BACK, reactionTo } from './companion.ts';
import type { Game } from './game.ts';
import { holeBetween } from './view.ts';

const LONGEST_FRAME = 0.08;
/** Degrees that it leans into its flight for each metre per second at the first Tier, and at most. */
const LEAN = 3.2;
const MOST_LEAN = 14;

const radians = (degrees: number) => (degrees * Math.PI) / 180;
const limit = (value: number, most: number) => Math.max(-most, Math.min(most, value));

/** Everything about one Avatar in one game that changes from frame to frame. */
class Flight {
  readonly #path: CompanionPath;
  readonly #performer: Performer;
  readonly #still: boolean;
  readonly #place = new Vector3();
  readonly #moved = new Vector3();
  readonly #down = new Vector3();
  readonly #inverse = new Quaternion();
  readonly #aim = new Quaternion();
  readonly #angles = new Euler();
  #seen: Game['state'];
  #started = false;

  constructor(game: Game, still: boolean) {
    this.#path = new CompanionPath(game.level.targets);
    this.#performer = new Performer('hover', still);
    this.#still = still;
    this.#seen = game.state;
  }

  show(figure: AvatarFigure, game: Game, seconds: number, aspect: number): void {
    const { state } = game;
    if (state !== this.#seen) {
      // Starting again goes back to an earlier moment.
      if (state.tick < this.#seen.tick) this.#performer.stop();
      else {
        const reaction = reactionTo(this.#seen, state);
        if (reaction) this.#performer.perform(reaction.gesture, reaction.held, reaction.length);
      }
      this.#seen = state;
    }

    const at = this.#path.advance(state, holeBetween(state.previousHole, state.hole, game.between), seconds, aspect);
    const { group } = figure;
    const sway = this.#still ? 0 : LEAN / at.scale;
    // It faces the player, and turns a little towards the hole.
    const towards = -Math.cos(radians(at.turn)) * 24;
    this.#angles.set(radians(limit(at.speed.z * sway, MOST_LEAN) - LEAN_BACK), radians(towards), radians(limit(-at.speed.x * sway, MOST_LEAN)));
    this.#aim.setFromEuler(this.#angles);
    if (this.#started) group.quaternion.slerp(this.#aim, 1 - Math.exp(-seconds / 0.12));
    else group.quaternion.copy(this.#aim);
    this.#place.set(at.x, at.y, at.z);
    this.#inverse.copy(group.quaternion).invert();
    this.#moved.subVectors(this.#place, group.position).divideScalar(at.scale).applyQuaternion(this.#inverse);
    this.#down.set(0, -1, 0).applyQuaternion(this.#inverse);
    group.position.copy(this.#place);
    group.scale.setScalar(at.scale);
    figure.solidity.value = at.solidity;
    figure.show(this.#performer.advance(seconds), seconds, this.#started ? this.#moved : undefined, this.#down);
    this.#started = true;
  }
}

interface Props {
  readonly game: Game;
  readonly look: AvatarLook;
  /** Without motion, it takes poses instead of bouncing and swaying. */
  readonly still: boolean;
  /** Told once it is drawn, or can't be. The Level plays the same without it. */
  readonly onSettled: (drawn: boolean) => void;
}

/** The Avatar, hovering beside the hole and reacting to play. */
export function Companion({ game, look, still, onSettled }: Props) {
  const renderer = useThree(({ gl }) => gl);
  const [figure, setFigure] = useState<AvatarFigure | null>(null);
  const flight = useMemo(() => new Flight(game, still), [game, still]);
  const settledRef = useRef(onSettled);
  useEffect(() => {
    settledRef.current = onSettled;
  }, [onSettled]);

  useEffect(() => {
    let wanted = true;
    let made: AvatarFigure | null = null;
    // It is small on the screen, so it needs less detail than the objects, like scenery does.
    loadAvatar(renderer, look, sceneryDetail(quality.getLevel())).then(
      (parts) => {
        if (!wanted) return;
        made = new AvatarFigure(parts, look);
        setFigure(made);
        settledRef.current(true);
      },
      (error: unknown) => {
        console.error(error);
        if (wanted) settledRef.current(false);
      },
    );
    return () => {
      wanted = false;
      made?.dispose();
    };
  }, [renderer, look]);

  useFrame(({ size }, seconds) => {
    if (figure) flight.show(figure, game, game.getStatus().paused ? 0 : Math.min(seconds, LONGEST_FRAME), size.width / size.height);
  });
  return figure ? <primitive object={figure.group} /> : null;
}
