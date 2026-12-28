import { type ReactNode, useLayoutEffect, useRef, useState } from 'react';
import type { Script } from './kit/act.ts';
import { Stage, type StageProps } from './kit/stage.tsx';
import './stage.css';

interface Drawing<State extends object> {
  readonly initial: State;
  /** What the picture shows without movement: a moment that says the same as the story. */
  readonly poster: State;
  /** Without one, the picture stands still. */
  readonly script?: Script<State> | undefined;
  readonly cursor?: StageProps<State>['cursor'];
}

interface PictureProps<State extends object> {
  readonly height: number;
  readonly className?: string;
  /** The story, for a picture of this width. It is asked for only once, so that nothing starts it again halfway. */
  readonly story: (width: number) => Drawing<State>;
  readonly children: (state: State, width: number) => ReactNode;
}

function Told<State extends object>({ width, height, story, children }: PictureProps<State> & { readonly width: number }) {
  const [{ initial, poster, script, cursor }] = useState(() => story(width));
  return (
    <Stage width={width} height={height} initial={initial} poster={poster} play="once" {...(script && { script })} {...(cursor && { cursor })}>
      {(state) => children(state, width)}
    </Stage>
  );
}

/**
 * A picture of the game made of the game's own parts, as wide as its place and drawn at its real size. It plays once.
 * It is only a picture: nobody can use anything in it, and the words beside it say the same to a screen reader.
 */
export function Picture<State extends object>({ className, ...props }: PictureProps<State>) {
  const place = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const measure = () => setWidth(Math.round(place.current!.clientWidth));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(place.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={place} className={className ? `stage-picture ${className}` : 'stage-picture'} style={{ height: props.height }} aria-hidden="true">
      {width > 0 && <Told key={width} width={width} {...props} />}
    </div>
  );
}

/** A picture with one beat, which happens a little after the picture comes into sight. */
export const beat = (delay = 350) => ({
  initial: { on: false },
  poster: { on: true },
  script: async (act: Parameters<Script<{ on: boolean }>>[0]) => {
    await act.wait(delay);
    await act.set({ on: true });
  },
});
