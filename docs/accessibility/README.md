# Accessibility

The goal is the [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/) at Level AA. **Accessibility** in the footer tells players so, with what doesn't work well yet. Keep [its words](../../apps/web/src/information/policies.ts) true.

What the game does for players who need or prefer something else, how each part is checked, and what a person still has to check.

## Settings

Every setting opens from the Map and while a Level is paused, applies straight away and is kept on the device. They are in [`settings.ts`](../../apps/web/src/settings/settings.ts).

| Setting | What it does |
|---|---|
| Relaxed Mode | Levels have no timer. A clear counts as usual but earns 1 Star, and never lowers a Star count. Freeze isn't there, because it would do nothing, and a mistake in Sorting costs no time. It can also be turned on from a Level that has just been failed. Endless always has its timer, because it is about the time |
| Steering sensitivity | How far a drag moves the hole, from 50% to 200%, with a place to try it beside it |
| Letter keys | Whether W, A, S, D, P and the other keys that aren't arrows or Escape do anything, for players who press them by accident or use speech control (2.1.4) |
| Left-handed layout | Moves the Pause button and the information in a Level to the other side |
| Sound, Music, Vibration | Each has its own. Swallows, new Tiers, bombs and clears each have a different vibration. Where the browser can't vibrate, the setting says so |
| Movement | Follows the device until the player chooses Reduced or Full |
| Graphics quality | Chosen by the player, or by the game for the device |

A Level that has begun keeps its timer, or goes on without one, until it is started again. Otherwise part of a play would be timed, and nobody could say what it is worth.

## Steering without dragging

A tap or a click sends the hole to that place, at the speed of a key, until the player steers in another way (2.5.7). The arrow keys and a gamepad do the same as a drag.

## The Level maker

Everything that can be done by dragging in the [Level maker](../../GLOSSARY.md) can be done without (2.5.7), and with only the keyboard (2.1.1).

- **Place it for me** puts what has been chosen on a free spot, and buttons move whatever is selected by half a metre.
- **List** names everything in the Level with its place, such as "Taxi, 3 m left, 2 m up". Choosing one selects it.
- The floor takes the focus. With something chosen, the arrow keys move a marker, and Enter places it there. With something selected they move it.

| Key on the floor | What it does |
|---|---|
| Arrow keys | Move by half a metre, or by 2 m with Shift |
| Enter or Space | Places what has been chosen, or selects what is at the marker |
| R | Turns what is selected |
| Ctrl+D | Copies it |
| Delete or Backspace | Deletes it |
| Plus and minus | Zoom |
| Escape | Stops placing, or deselects |

Ctrl+Z and Ctrl+Shift+Z undo and redo wherever the focus is. On a Mac, Cmd works in place of Ctrl. Every change, undo and redo is announced, and so is how many problems the Level has. Playing the Level still depends on seeing it.

## The footer

The footer stays at the bottom of the window. It says how high it is in `--footer`, so that whatever takes the focus, or appears for a moment, stops above it (2.4.11). When it would cover more than a quarter of the window, as with large text on a phone, it waits at the end of the page instead (1.4.10). The first link of every screen skips to the main content (2.4.1).

## Reduced motion

| Usually | With reduced motion |
|---|---|
| The camera flies to another view, and moves away quickly as the hole grows | It cuts to a view that is far away, and changes its distance slowly |
| Between Waves of Endless, the view goes home with the hole | It cuts to where the next Wave starts |
| Objects wobble at the rim | They lean and stay so |
| Warnings pulse, and the arrows of the tide run | They are drawn at full strength and hold still. Their words and icons are the same |
| When the last Target falls, play slows down and the camera moves in | Play keeps its speed and the camera stays. The words "The last one!" are the same |
| Nosh's crust and tongue move with every reaction | Nosh takes a pose for each |
| The pictures of the game on the Map and other screens play once | They show one moment. The button that stops the first one isn't there |
| The finger of the hint for steering slides | It stands still beside its arrows |
| Idle animation, confetti and moving backgrounds | They stand still, apart from the blinking of the Avatar |

The first picture on the Map takes longer than five seconds, so a button beside it stops it (2.2.2). The others are over sooner. All are hidden from screen readers, and the words beside them say the same. Their own words are drawn at one size, like those in a photograph, so the checks of text size leave them out. [`pictures.spec.ts`](../../apps/web/e2e/pictures.spec.ts) checks that they stay only pictures.

The game has no screen shake. Whatever adds it must ask `prefersStillness()` in [`stillness.ts`](../../apps/web/src/stillness.ts) first.

Nothing flashes more than three times a second, whatever the setting. [`flashes.test.ts`](../../apps/web/test/flashes.test.ts) counts it for everything that changes its brightness by itself. Add to it whatever does so next.

## Colour

Targets, hazards and Power-ups differ in shape, so they can be told apart without colour:

- **Targets** have a light outline with a dark edge, which shows on every ground. The light outline alone was hard to see on the pale floors of the Supermarket, Kitchen and Bedroom.
- **Hazards**: a bomb is round and black with a fuse, heat has a jagged edge, a crowd's way has arrows, and a crane's drop has a striped ring. Each warning also has an icon and words.
- **Power-ups** each stand on a plate with their own shape. Keys and heavy items have a badge.

![A pan heating up and hot, the way of a crowd and the crowd, a crane's drop, and all Power-ups with a bomb, keys, a heavy item and a Target, in greyscale and three kinds of colour blindness](colour-vision.jpg)

The pictures use the simulation in Chrome's developer tools, under **Rendering → Emulate vision deficiencies**. Look at anything new that a player must notice in the same way.

## Large text

With text at 200% on a phone, there isn't room at the top of a Level for everything. The Targets, Power-ups and warnings then go to the bottom, so that the hole stays in sight, and a warning takes the place of the Targets while it lasts. On a phone on its side, warnings are at the bottom whatever the size of the text.

![A Level on a phone 360 pixels wide, with the usual text and with text at 200%, upright and on its side](large-text.jpg)

## Screen readers

- Every page has a title of its own, which is its main heading.
- When one page replaces another, its main heading takes the focus and is read. In a Level, the Targets are read with it, and how to steer is announced when its hint appears after a few seconds. Use [`Heading`](../../apps/web/src/Heading.tsx) for the main heading of anything new that fills the page.
- What changes without moving the focus is announced: warnings, achievements, and what buying, using or saving something did.
- Pressing a button never loses the focus. A button that changes stays the same element, one that has nothing more to do has `aria-disabled` instead of `disabled`, and one that disappears passes the focus on first.

## Automated checks

[`accessibility.spec.ts`](../../apps/web/e2e/accessibility.spec.ts) opens every screen, message and dialog, and the start of a Level. Each must:

- pass [axe](https://github.com/dequelabs/axe-core)
- have no text below 14 px, none cut off and no sideways scrolling, on a phone 360 pixels wide, in portrait and landscape, at 100% and with text at 200%
- be usable with only the keyboard, with the focus always in sight

[`footer.spec.ts`](../../apps/web/e2e/footer.spec.ts) checks the footer, its dialogs and the link that skips to the main content, and [`steering.spec.ts`](../../apps/web/e2e/steering.spec.ts) checks tapping and the letter keys.

[`screen-reader.spec.ts`](../../apps/web/e2e/screen-reader.spec.ts) checks what the section above says about titles, the focus and announcements.

They run in CI with the other Playwright tests. The list is in [`states.ts`](../../apps/web/e2e/states.ts). A new screen joins it by itself, but a new dialog must be added.

## What a person has to check

Automated checks can't tell whether something makes sense when it is heard. Nobody has done this yet. It is [#198](https://github.com/adrianeyre/temp/issues/198). Go through these with VoiceOver on a Mac or an iPhone, and give each problem an issue:

1. The Map: the next Level, the Course with its Worlds and Stars, and what is locked are read in a sensible order. All Courses says the number, Stars and state of each.
2. The Avatar editor: choosing and saving a look says what has changed.
3. The Album, the shop and achievements: what is owned, in use or still to be found is said.
4. Settings: every switch says its name, its state and its description.
5. A Level: its name and the Targets are read when it opens, then how to steer, and warnings are announced.
6. Pausing, clearing and failing: the dialog's title is read, and closing it returns to a sensible place.
7. The Level maker: make a Level from an empty floor with the list and the buttons. What each change did, and where things are, is said.
