# Sounds

Every sound and all of the music was made for this game, so none needs a licence. The sounds are built from tones and noise in [`samples.ts`](../apps/web/src/sound/samples.ts) when sound starts, and the music from written notes in [`score.ts`](../apps/web/src/sound/score.ts). There are no recordings.

## Sounds

| Sound | Heard when | Source |
|---|---|---|
| `wood` | A wooden object is swallowed | Made for Noshwick |
| `metal` | A metal object is swallowed | Made for Noshwick |
| `stone` | A stone object is swallowed | Made for Noshwick |
| `plastic` | A plastic object is swallowed | Made for Noshwick |
| `soft` | A soft object is swallowed | Made for Noshwick |
| `tier` | The hole reaches a Tier | Made for Noshwick |
| `clear` | The Level is cleared | Made for Noshwick |
| `fail` | Time runs out | Made for Noshwick |
| `bomb` | A bomb is swallowed and the hole Shrinks | Made for Noshwick |
| `block` | A Shield stops a bomb | Made for Noshwick |
| `power-up` | A Power-up is collected | Made for Noshwick |
| `gate` | A gate opens | Made for Noshwick |
| `mistake` | A Target is swallowed out of turn | Made for Noshwick |
| `reveal` | Something leaps out from under furniture | Made for Noshwick |
| `bell` | A bell rings, before a crowd comes out | Made for Noshwick |
| `load` | Three bleeps: a crane is about to let go of something nearby | Made for Noshwick |
| `thud` | Something that a crane let go of hits the ground nearby | Made for Noshwick |
| `heat` | Something nearby starts to heat up, before it is hot | Made for Noshwick |
| `sizzle` | Something nearby is now hot | Made for Noshwick |
| `burn` | The hole touches something hot and Shrinks | Made for Noshwick |
| `spray` | The water of a sprinkler nearby comes on | Made for Noshwick |
| `tide` | The tide is about to turn: a ship's horn | Made for Noshwick |
| `wave` | A wave is about to break: surf that swells and draws back | Made for Noshwick |
| `switch` | The hole turns a belt round: a lever that clunks over | Made for Noshwick |
| `haunt` | A ghost nearby is about to move something: a soft, friendly hoot | Made for Noshwick |
| `slide` | The hole comes onto ice at speed | Made for Noshwick |
| `honk` | A vehicle is about to reach the hole | Made for Noshwick |
| `startle` | An animal nearby takes fright and runs | Made for Noshwick |
| `topple` | A stack nearby comes down | Made for Noshwick |

Each material has three variations, and the same one is never heard twice in a row.

Swallows rise in pitch with the Combo, along a pentatonic scale for two octaves. At most six are heard at once, each at its own volume, and their volumes add up to less than full with the music and a tune on top. Any number of objects can therefore fall in together without distorting ([`mix.ts`](../apps/web/src/sound/mix.ts)).

Of `tier` and everything below it, only one plays at a time. The bell is a warning, so only the end of a Level interrupts it.

## Every Signature Mechanic

| World | What is heard |
|---|---|
| City | `honk`, as traffic comes close |
| Farmyard | `startle`, as animals run away |
| School | `bell`, before the crowd |
| Supermarket | `topple`, as a stack comes down |
| Kitchen | `heat`, `sizzle` and `burn` |
| Bedroom | `reveal`, from under furniture |
| Garden | `spray` |
| Airport | Nothing. Belts always run and never hurt, so there is nothing to warn of |
| Building site | `load` and `thud` |
| Harbour | `tide` |
| Sushi bar | Nothing of its own: its belts are quiet, as they are at the Airport |
| Arctic | `slide`, as the hole comes onto ice |
| Beach | `wave`, before each wave |
| Robot factory | `switch`, as a belt turns round |
| Haunted house | `haunt`, before a ghost moves something |

## Music

| Music | Heard when | Source |
|---|---|---|
| The Everyday jig, for a squeezebox, a bass and a shaker | In every Level of the Everyday Region | Made for Noshwick, in code |
| A fairground polka, for an organ, little bells and an oom-pah bass | In the Fun and food Region | Made for Noshwick, in code |
| A calm walk, for a wooden flute and a marimba | In the Nature Region | Made for Noshwick, in code |
| A round dance in an old scale, for a recorder, a lute and a hand drum | In the History Region | Made for Noshwick, in code |
| Something curious on tiptoe, for a music box and a humming synthesiser | In the Sci-fi and fantasy Region | Made for Noshwick, in code |

The music of the History Region imitates no one people or time, because its Worlds have so many. Each lasts from 20 to 32 bars. Notes that ring past the end are added to the beginning, so it loops without a gap. In the last 20 seconds of the timer a second layer comes in and it gets up to 9% faster. Without a timer it never hurries. It is composed in a worker, so that nothing stutters.

Music and sounds each follow their own setting, and both stop while the page is hidden. The music also stops while a Level is paused and when it ends.

## Adding one

The [credits page](../apps/web/src/screens/CreditsScreen.tsx) is built from this table, and `pnpm test` checks that every sound is in it. Add a row for every new sound. One from elsewhere must be CC0, and its row must link to where it came from.
