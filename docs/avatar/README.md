# The Avatar

What players can choose, what it looks like and what it takes. How the parts are made is in the [Avatar guide](../../packages/models/avatar/README.md), and why in [ADR-0007](../architectural-decision-record/0007-avatar-parts-built-for-every-body.md).

![Eighty-four Avatars, six in each Outfit, with different colours, bodies, faces, hair, glasses, beards and hearing aids, and something in each hand](varied.jpg)

It began as a test of whether an Avatar with Outfits could look good enough, and fit every body, on a budget of £0. Wizard and Knight were that test, and the other Outfits are made the same way.

## Appearance

Every option is free, and any of them go together. Nothing asks for a gender.

| | Options |
|---|---|
| Skin tone | 10 |
| Body shape | Average, slight, strong, curvy and round |
| Face | Average, soft, angular and broad |
| Eye colour | 6 |
| Hairstyle | Swept, bob, waves, ponytail, curls, afro, puffs, locs, cornrows, buzz cut and bald |
| Hair colour | 19, which also colour the eyebrows and facial hair |
| Facial hair | None, moustache, goatee, short beard and full beard |
| Glasses | None, round, square and cat-eye, in 8 colours |
| Hearing aids | None, behind-the-ear hearing aid and cochlear implant, on both ears or either, in 8 colours |

![The body from all sides, its five shapes, four faces, expressions and three levels of detail](body.jpg)

MakeHuman's points are kept, and moved: a head almost twice its size, large eyes, short limbs, thick hands and feet, and soft features. Keeping the points means that its ready-made body shapes, faces, expressions and skeleton all still work.

![Every hairstyle from all sides and in three levels of detail](hair.jpg)

![Facial hair, glasses and hearing aids from several sides, on a broad face and in three levels of detail](face-wear.jpg)

![Hair, eyebrows and beards in every hair colour](hair-colours.jpg)

Each hairstyle has a second shape that lies flat under a hat, so every one works with every Outfit. The hood of the Ninja also covers facial hair:

![Every hairstyle under every Outfit's headwear, from the front and from behind](headwear.jpg)

## Outfits

Wizard, Knight and Pirate are free from the start. The others cost 300 Coins each, and can be tried on first. Each has four colours of its own, and headwear that can be hidden. All of them also come in the same eight: bubblegum, lavender, lagoon, sunset, lime, chocolate, galaxy and ivory. Each takes only the zones that it has from them.

![Every Outfit in each of the eight colours that all of them share](colours.jpg)

![The Wizard from all sides, in four colours, without its hat, and beside the Reference Set](wizard.jpg)

![The Knight from all sides, in four colours, without its helmet, and beside the Reference Set](knight.jpg)

![The Pirate from all sides, in four colours, without its hat, and beside the Reference Set](pirate.jpg)

![The Astronaut from all sides, in four colours, without its helmet, and beside the Reference Set](astronaut.jpg)

![The Viking from all sides, in four colours, without its helmet, and beside the Reference Set](viking.jpg)

![The Ninja from all sides, in four colours, without its hood, and beside the Reference Set](ninja.jpg)

![The Explorer from all sides, in four colours, without its hat, and beside the Reference Set](explorer.jpg)

![The Chef from all sides, in four colours, without its hat, and beside the Reference Set](chef.jpg)

![The Superhero from all sides, in four colours, without its cap and mask, and beside the Reference Set](superhero.jpg)

![The Robot from all sides, in four colours, without its helmet, and beside the Reference Set](robot.jpg)

![The Dinosaur from all sides, in four colours, without its hood, and beside the Reference Set](dinosaur.jpg)

![The Jester from all sides, in four colours, without its cap, and beside the Reference Set](jester.jpg)

![The Firefighter from all sides, in four colours, without its helmet, and beside the Reference Set](firefighter.jpg)

![The Detective from all sides, in four colours, without its hat, and beside the Reference Set](detective.jpg)

The Superhero is a champion of pies, in a cape, gloves, boots, and a mask that is hidden with its cap. The emblem on its chest is Nosh's own crust with a slice cut out of it, and its cape, cuffs and boots are crimped like pastry. Nothing in it is taken from another hero.

Every animation, on the smallest, average and largest body shape: [Wizard](wizard-animations.jpg), [Knight](knight-animations.jpg), [Pirate](pirate-animations.jpg), [Astronaut](astronaut-animations.jpg), [Viking](viking-animations.jpg), [Ninja](ninja-animations.jpg), [Explorer](explorer-animations.jpg), [Chef](chef-animations.jpg), [Superhero](superhero-animations.jpg), [Robot](robot-animations.jpg), [Dinosaur](dinosaur-animations.jpg), [Jester](jester-animations.jpg), [Firefighter](firefighter-animations.jpg) and [Detective](detective-animations.jpg).

To see them move, run `pnpm dev` and open http://localhost:5280/?avatar.

## In its hand

The Avatar can hold one of 30 things in its right hand. All are free, and go with every Outfit.

| | |
|---|---|
| Adventure | Wand, sword, shield, trident, axe, key, magnifying glass, lantern, torch, telescope and potion |
| Work | Hammer, spanner, paintbrush, pencil and frying pan |
| Play | Balloon, flag, umbrella, butterfly net, fishing rod, tennis racket, microphone, maraca, ukulele, teddy bear and trophy |
| Treats | Ice cream, lollipop and bouquet |

![Everything that can be held, from the front and side, while celebrating and in the low level of detail](held.jpg)

An arm that holds something moves less than an empty one. The forearm points ahead, and the hand turns as the arm goes up, so that a long thing stays upright and out of the face. [A test](../../apps/web/test/avatar.test.ts) checks the largest of them in every animation.

## Avatar editor

![The Avatar editor on a desktop and a phone, with an Outfit being tried on](editor.jpg)

Every change shows straight away, and is kept only when the player saves it. It can't be reached from inside a Level. The Avatar can be turned with a drag, or with a slider for a keyboard or a screen reader. While the player chooses hair, facial hair or hearing aids, the headwear is put aside so that they can be seen.

## Map and results

![The Avatar on the Map, celebrating 3 Stars and after a failure, on a desktop and a phone](screens.jpg)

- On the Map it stands with Nosh at the player's Level: the one that they have just come from, or else the next one, or the last one when all are cleared.
- It celebrates a clear. For 3 Stars, for a Finale and for the last Level of a Course it does so for longer, and Nosh throws confetti. After a failure it is sorry for two seconds and then ready to go again.
- "Play again" has the focus from the start, so nothing waits for a celebration, and "Skip" ends it.
- For players who ask their device for less motion, it holds one pose and nothing flies.
- The low level of detail is shown first, and its outline before that, so both screens work while the rest is still downloading, or if it never arrives.

## During play

![The Avatar beside the hole at the first and last Tier, on a desktop and at the size of a phone](play.jpg)

- It floats beside the rim, at the back or sides of the hole and never in front.
- Several times a second it chooses the place that covers the least, with Targets counting most. If it can't avoid a Target, it fades until the Target can be seen through it.
- It is only drawn. [A test](../../apps/web/test/companion.test.ts) plays the same Level with and without it and gets identical results.
- If it can't be downloaded, the Level plays without it.

## Size

The most that any Avatar takes, with its body, one hairstyle, one Outfit, facial hair, glasses and hearing aids, and with or without its headwear:

| | Triangles | Limit | Download | Limit | Largest texture | Limit |
|---|---|---|---|---|---|---|
| High | 59,996 | 60,000 | 5.2 MB | 6 MB | 2048 | 2048 |
| Medium | 19,996 | 20,000 | 1.8 MB | 2 MB | 1024 | 1024 |
| Low | 5,996 | 6,000 | 596 kB | 600 kB | 512 | 512 |

There is no room left for more, so what it holds has limits of its own on top of these:

| | Triangles, the most | Limit | Download, the largest | Limit | Textures |
|---|---|---|---|---|---|
| High | 3,944 | 4,000 | 190 kB | 300 kB | 512 |
| Medium | 1,480 | 1,500 | 63 kB | 110 kB | 256 |
| Low | 492 | 500 | 29 kB | 40 kB | 128 |

A new Outfit that hides less of the body than the Wizard and the Knight must be simpler, and so must any new hairstyle than the curls.

Triangles and downloads of the parts:

| | High | Medium | Low |
|---|---|---|---|
| Body | 25,316 · 1,535 kB | 9,718 · 586 kB | 3,255 · 246 kB |
| Hairstyles, the largest | 12,504 · 974 kB | 3,886 · 249 kB | 944 · 51 kB |
| Wizard | 26,112 · 1,620 kB | 9,267 · 539 kB | 2,805 · 201 kB |
| Knight | 35,992 · 2,517 kB | 13,531 · 832 kB | 4,037 · 252 kB |
| Pirate | 25,542 · 1,908 kB | 8,851 · 608 kB | 2,693 · 211 kB |
| Astronaut | 42,376 · 2,220 kB | 14,365 · 696 kB | 4,177 · 237 kB |
| Viking | 22,179 · 2,469 kB | 9,099 · 743 kB | 2,742 · 232 kB |
| Ninja | 24,540 · 1,860 kB | 10,289 · 608 kB | 3,306 · 216 kB |
| Explorer | 19,478 · 1,699 kB | 7,803 · 537 kB | 2,658 · 191 kB |
| Chef | 17,235 · 1,486 kB | 7,307 · 509 kB | 2,308 · 194 kB |
| Superhero | 29,266 · 1,969 kB | 10,696 · 643 kB | 3,310 · 228 kB |
| Robot | 36,378 · 2,106 kB | 13,532 · 669 kB | 3,926 · 209 kB |
| Dinosaur | 23,056 · 1,485 kB | 8,838 · 491 kB | 3,152 · 186 kB |
| Jester | 25,804 · 1,607 kB | 9,569 · 568 kB | 2,986 · 201 kB |
| Firefighter | 21,012 · 1,713 kB | 8,848 · 555 kB | 2,798 · 200 kB |
| Detective | 20,653 · 1,751 kB | 8,599 · 591 kB | 2,932 · 211 kB |
| Facial hair, the largest | 1,016 · 85 kB | 232 · 30 kB | 84 · 18 kB |
| Glasses, the largest | 936 · 62 kB | 348 · 31 kB | 62 · 13 kB |
| Hearing aids, the largest | 684 · 54 kB | 166 · 25 kB | 36 · 16 kB |

An Outfit hides much of the body, so a whole Avatar has fewer triangles than its parts together.

During play, high quality uses the medium level, and the others the low one. The high level is for the Avatar editor, the Map and results.

## Licences

| Asset | Source | Licence |
|---|---|---|
| Base mesh, body shapes, faces, expressions, skeleton and weights | [MakeHuman](https://github.com/makehumancommunity/makehuman), at commit `a8bc2d5` | CC0 1.0, stated in its `LICENSE.md`, section C, and at the top of each file |
| Hair, facial hair, eyes, glasses, hearing aids, every Outfit, everything that it holds and every texture | Made for this game | Original |

MakeHuman's program is under the AGPL, but only its assets are used. No add-ons from its community were used, because their licences vary.

## Known limits

- When both arms go up, the Knight's shoulder plates pass behind the edges of the breastplate, as real ones can't.
- The low level's trimmings are wider and flatter, its glasses have no lenses and its curls are one lumpy layer. This shows in the viewer, but not at the size it is drawn on a phone.
- It has been tried at the size of a phone, but not yet on a real one.
