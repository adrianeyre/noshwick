# Launch

What people still have to do before v1 can launch, and how. Nobody has done any of it yet unless the issue says so. A coding agent must not make up these results, because the point of each is what a person found. It may tidy up a person's notes, put them on the issue and open issues for the problems in them.

| Step | Issue | Waits for |
|---|---|---|
| 1. Search the trade mark register | #153 | Nothing |
| 2. Rename the repository and put the site online | #158 and #152 | Step 1 |
| 3. Check it yourself | #54, #55, #149, #151, #198 and #199 | Step 2 |
| 4. Play the generated Levels | #235 | Step 2 |
| 5. Playtest the Worlds | #56, #155 and #156 | Steps 3 and 4, with their problems fixed |
| 6. Decide whether to launch | #157 | Steps 1 to 5 |
| Playtest the eight Worlds after launch, and try them on the live site | #297 and #298 | #210, and launch doesn't wait for it |
| Play Courses 11 to 100 | #310 | #210, and launch doesn't wait for it |
| Make a Level without code | #68 | Nothing, and launch doesn't wait for it |

The owner's checks come before the playtests because a tester has only one first attempt at a Level, which a fault that could have been found earlier would waste.

The site can be reached by anyone from step 2. **Launch** means telling people about it, so until step 6 only testers are given the address.

## 1. Search the trade mark register

The [UK register](https://trademarks.ipo.gov.uk/ipo-tmtext) asks visitors to prove that they are human, so this can't be automated.

1. Search for each of these words, in classes 9 (software and downloadable games), 28 (games and toys) and 41 (entertainment and online games): `Noshwick`, `Nosh`, `Noshwich`, `Noshwic`, `Noshwik`, `Nashwick`, `Noshville`. For the first two, also search for marks that contain the word or sound like it.
2. Leave out marks that are dead, such as those refused or expired.
3. Write on #153, for every search, the date, the word, how it was matched, the classes and the number of results. For every live mark that is close, add its number, owner, classes and what it covers.
4. Decide there. Keep the name unless a live mark in one of those classes is identical or sounds nearly the same. If there is one, get advice before anything is made public. `Nosh` matters too, because it is the mascot's name: a mark for food doesn't count, but one for games does.
5. Update [open question 1](../product-requirements-document/noshwick-prd.md#16-open-questions) in the PRD.

If a close match is found, everything public waits while you take advice: the new name for the repository, the live site and the playtests, so that no tester learns a name that may change. Meanwhile #54, #55 and #151 can make progress on a local build over home Wi-Fi. Installing the game, playing offline and #199 still need the live site.

A search is not legal advice.

## 2. Rename the repository and put the site online

The code was brought into the public `adrianeyre/noshwick` on 28 December 2026, instead of renaming the old repository. Issue numbers here and in the other documents are those of the old, private one, `adrianeyre/temp`.

1. Follow the one-off setup in the [deployment guide](../deployment/README.md#one-off-setup).
2. Check that CI, the deployment and its smoke test pass, and that the live site shows the new commit.

Search engines may list the site from then on, because [`robots.txt`](../../apps/web/public/robots.txt) and the page allow it. To keep it out of them until step 6, change `index, follow` to `noindex` in [`index.html`](../../apps/web/index.html) first, and back again at launch.

Saves belong to the site's address and not to the repository, so renaming can't lose any.

The site is about 1,620 MB, in about 1,900 files. The [deployment guide](../deployment/README.md#the-size-of-the-site) has the limits that CI holds it to. From here the game also grows by [adding Courses](../architectural-decision-record/0016-a-hundred-levels-a-world-played-by-course.md), whose Levels are small.

## 3. Check it yourself

### Install it on both phones

For #149 and #229. Playwright tests playing offline and updates, but only a person can install the game. Use a Samsung Galaxy A54 with Chrome and an iPhone 12 with Safari, or similar, and a computer.

1. Clear any three Levels of Course 1, such as Level 1 of the City, the Farmyard and the School. Back on the Map, the game suggests installing it. On the iPhone, export your progress in Settings first.
2. Install it. Check its name and icon on the home screen, that it opens without the browser's bars, and that nothing is under the notch.
3. On the iPhone, import your progress into the installed game.
4. Open Level 1 of the Farmyard, and play it for a minute. Close the game, turn on flight mode and open the game again. That Level must play, the Map must mark the Levels that need a connection, and the button at the top must play one that doesn't.
5. Turn flight mode off. In Settings, press **Download everything** and check that it gives its size first, shows its progress and can be stopped and carried on. When it has finished, turn on flight mode and play a Level from each World.
6. After the next deployment, open the game and play a Level. The Map must offer the new version, and your progress must still be there after you take it. Settings must then say whether anything needs downloading again.

Write on #149 the phone, the browser, the version at the bottom of the Map and what happened at each step.

### Check performance on real phones

For #151 and #54, on the same phones and a computer. #54 asked for the City and the Farmyard before the other Worlds were built, and the same session answers it. The check needs an Outfit, a trail and sound. Your Avatar wears an Outfit from the start. A trail costs Coins, which clearing Course 1 earns.

1. Charge the phone, unplug it, close other apps and turn off power saving. Leave **Graphics quality** on Automatic.
2. Open https://noshwick.adrianeyre.co.uk/?details&unlocked. The line of measurements says how the Level has gone so far, such as "this Level: 41 fps on average, 33 at the lowest, 0 of 95 s below 30". It counts only while you play, and stays when the Level ends.
3. Play the Finale of every World, which is Level 10, until its Landmark has fallen. Write down the line at the end of each, with the quality.
4. Play without a break for 20 minutes, and end with the Finale that you began with. Compare the two, and write down whether the phone got hot, the quality went down or the page reloaded by itself, which is what running out of memory looks like.

Copy this to #151 for each device:

```md
**Phone, browser and version:**

| Finale | Quality | Average | Lowest | Seconds below 30 |
|---|---|---|---|---|
| City | | | | of |
| Farmyard | | | | of |
| School | | | | of |
| Supermarket | | | | of |
| Kitchen | | | | of |
| Bedroom | | | | of |
| Garden | | | | of |
| Building site | | | | of |
| Airport | | | | of |
| Harbour | | | | of |

**The first Finale again after 20 minutes:**
**Heat, memory and anything else:**
```

A phone passes when:

- every Finale stays at 30 fps or more, apart from a second or two
- it still does after 20 minutes, and the page has not crashed or reloaded by itself
- the quality stays at Medium. Going down to Low by itself is a fail

A computer passes at 60 fps. Open an issue for everything that fails.

#54 also asks for the sizes of the first load, a World and the Avatar. Those can be measured without a phone, so a coding agent may fill them in.

### Review the quality

For #55, on a phone and a computer. It covers every World and Outfit, not only the first two of each, because #157 needs them all. Compare each with the [model style guide](../model-style-guide/README.md) and look at each Outfit close up in the Avatar editor and during play.

```md
| World | Phone | Computer | Accept, fix or leave out | Why |
|---|---|---|---|---|
| City | | | | |
| Farmyard | | | | |
| School | | | | |
| Supermarket | | | | |
| Kitchen | | | | |
| Bedroom | | | | |
| Garden | | | | |
| Building site | | | | |
| Airport | | | | |
| Harbour | | | | |

| Outfit | Close up | During play | Accept or fix | Why |
|---|---|---|---|---|
| Wizard | | | | |
| Knight | | | | |
| Pirate | | | | |
| Astronaut | | | | |
| Viking | | | | |
| Ninja | | | | |
| Explorer | | | | |
| Chef | | | | |
| Superhero | | | | |
| Robot | | | | |
| Dinosaur | | | | |
| Jester | | | | |
| Firefighter | | | | |
| Detective | | | | |
```

Fix a World if its fault is small, and otherwise launch without it. Each Course then has fewer Levels, and the game works out by itself how many open the next. Launch needs five Outfits that are good enough, and there are fourteen. Fix one that isn't, or take it out of the game until it is.

### Listen with VoiceOver

For #198. Go through [all seven points](../accessibility/README.md#what-a-person-has-to-check) in Safari on a Mac, then the Map and one Level on the iPhone, where VoiceOver changes how dragging works. This doesn't need the live site.

```md
**Device, its version and browser:**

| Point | What was heard | Good, or issue |
|---|---|---|
| Map | | |
| Avatar editor | | |
| Album, shop and achievements | | |
| Settings | | |
| Level | | |
| Pausing, clearing and failing | | |
| The Level maker | | |
| Map, on the iPhone | | |
| Level, on the iPhone | | |
```

A problem stops the launch only if it stops somebody finishing what they were doing. Every other problem still gets an issue.

### Try the settings on the live site

For #199, on a phone.

```md
**Phone, browser and version:**

| Check | What happened |
|---|---|
| Every setting changed, and still there after reloading | |
| A Level with Relaxed Mode, the left-handed layout and reduced motion on | |
| The same Level with all of them off | |
| A Level with the phone's largest text, upright | |
| The same, on its side | |
```

## 4. Play the generated Levels

For #235, before anyone else playtests. A script made Levels 3, 4, 6, 7 and 9 of these Worlds ([Levels guide](../../packages/levels/README.md#generated-levels)), and the Bot can beat them all. Only a person can say whether they are fun. Play one of each World on a phone, on https://noshwick.adrianeyre.co.uk, without looking at its plan first. They come from different Courses:

| Level | Address | Fun? | Fair? | Different from Levels 1, 2, 5, 8 and 10? | Accepted, or the issue |
|---|---|---|---|---|---|
| City 7 | `/?unlocked#city/7` | | | | |
| Farmyard 4 | `/?unlocked#farmyard/4` | | | | |
| School 9 | `/?unlocked#school/9` | | | | |
| Supermarket 3 | `/?unlocked#supermarket/3` | | | | |
| Kitchen 6 | `/?unlocked#kitchen/6` | | | | |
| Bedroom 7 | `/?unlocked#bedroom/7` | | | | |
| Garden 4 | `/?unlocked#garden/4` | | | | |
| Building site 9 | `/?unlocked#building-site/9` | | | | |
| Airport 6 | `/?unlocked#airport/6` | | | | |
| Harbour 3 | `/?unlocked#harbour/3` | | | | |

Copy the table into #235, fill it in, and open an issue for each Level that needs a change. To replace a Level, give it [another seed or pattern](../../packages/levels/README.md#generated-levels), or change it in the editor. Then decide whether the generated Levels are good enough for the playtests.

## 5. Playtest the Worlds

Each Level needs three people who have never seen it, and the Farmyard and the City need five, on a phone, on https://noshwick.adrianeyre.co.uk. One person can play several Levels, but only their first attempt at each counts. Open any Level with `?unlocked`, such as https://noshwick.adrianeyre.co.uk/?unlocked#school/1.

In each World they play six Levels: the five designed ones, which are Levels 1, 2, 5, 8 and 10, and one generated Level.

| World | Designed Levels | Generated Level |
|---|---|---|
| City | 1, 2, 5, 8, 10 | 3 |
| Farmyard | 1, 2, 5, 8, 10 | 4 |
| School | 1, 2, 5, 8, 10 | 6 |
| Supermarket | 1, 2, 5, 8, 10 | 7 |
| Kitchen | 1, 2, 5, 8, 10 | 9 |
| Bedroom | 1, 2, 5, 8, 10 | 3 |
| Garden | 1, 2, 5, 8, 10 | 4 |
| Building site | 1, 2, 5, 8, 10 | 6 |
| Airport | 1, 2, 5, 8, 10 | 7 |
| Harbour | 1, 2, 5, 8, 10 | 9 |

The eight Worlds of the other Regions are not in this table. They have [a playtest of their own](#the-eight-worlds-after-launch).

That makes 60 Levels, with every generated Course played in two Worlds. Play the six in the order of their numbers, and don't say that some are generated.

Ten people are enough if they share the Worlds like this. Everyone begins with Level 1 of the City, which is the first that a new player sees, on the address without `?unlocked`. Split the rest over two sittings if somebody gets tired.

| Player | Worlds |
|---|---|
| A | City, Farmyard, School, Garden |
| B | City, Farmyard, Supermarket, Building site |
| C | City, Farmyard, Kitchen, Airport |
| D | City, Farmyard, Bedroom, Harbour |
| E | City, Farmyard, School, Airport |
| F | School, Supermarket, Garden |
| G | Supermarket, Kitchen, Building site |
| H | Kitchen, Bedroom, Airport |
| I | Bedroom, Garden, Harbour |
| J | Building site, Harbour |

Watch in person, or by a video call that shows the phone's screen.

1. Say only "Play this, and say out loud what you are thinking". Give no hints, even when they are stuck.
2. Leave Relaxed Mode off, or nobody can fail.
3. For each Level, write down whether the first attempt cleared it, anything that they misread and what they said.
4. After each World, ask the question in the table. The Signature Mechanic is understood if the answer describes it. Then point at each Power-up that they collected and ask what it did. Last, ask which of the six Levels they liked most and which least. If the generated one is often the least, open an issue about the patterns.
5. For #56, when A to E finish a Level of the City or the Farmyard, say nothing and write down whether they choose to play another.
6. Write down every crash, with the phone, the browser and the version at the bottom of the Map.

Don't write down names, ages or anything else about a player, only their letter. Ask adults. If a child plays, a parent must agree first.

**#155**

| World | Signature Mechanic | Ask | Power-ups, by Level |
|---|---|---|---|
| School | A bell lets out crowds that block paths | “When did you get stuck, and what was in the way?” | Magnet 3, 5, 7, 9, 10; Freeze 6, 8, 10; Giant 4, 8; Radar 6, 7, 9 |
| Supermarket | Stacked shelves topple | “What happened to the shelves?” | Magnet 2, 9, 10; Freeze 5, 6, 8, 9, 10; Giant 3, 4, 7, 8; Radar 5, 6, 7 |
| Kitchen | Hot pans Shrink the hole | “What made the hole smaller?” | Magnet 5, 7, 9, 10; Freeze 6, 8, 10; Giant 3, 6, 8, 9; Radar 4, 7 |
| Bedroom | Things hide under furniture | “Where were the things that you couldn’t see?” | Magnet 2, 10; Freeze 4, 5, 7, 8, 9, 10; Giant 6, 7, 8, 9; Radar 3, 5, 6 |

**#156**

| World | Signature Mechanic | Ask | Power-ups, by Level |
|---|---|---|---|
| Garden | Sprinklers push objects | “What moved the things around?” | Magnet 2, 4, 6, 7, 10; Freeze 3, 6, 7, 8, 9, 10; Giant 8; Radar 5, 9 |
| Building site | Cranes drop loads on marks | “What did the marks on the ground mean?” | Magnet 5, 7, 9, 10; Freeze 8, 10; Giant 6; Shield 3, 5, 6, 8, 9; Radar 4, 7, 8 |
| Airport | Belts carry luggage | “What did the moving strips do?” | Magnet 1, 2, 5, 6, 7, 8, 9, 10; Freeze 2, 3, 5, 7, 9, 10; Giant 6, 8; Radar 4, 8, 10 |
| Harbour | The tide moves what floats | “Why did the floating things move?” | Magnet 2, 3, 5, 6, 8, 10; Freeze 4, 5, 8, 9, 10; Giant 6, 7, 9; Radar 7 |

Every Power-up is in at least two designed Levels, which [`power-ups.test.ts`](../../packages/levels/test/power-ups.test.ts) checks. Whether it is understood is for the playtest.

Record each Level on its issue like this. The clear rate is first-attempt clears out of players:

```md
| Level | Players | First-attempt clears | Comments | Accepted, or issue |
|---|---|---|---|---|
| School 1 | 3 | | | |
| School 2 | 3 | | | |
| School 5 | 3 | | | |
| School 6, generated | 3 | | | |
| School 8 | 3 | | | |
| School 10 | 3 | | | |
```

Three players are a small sample, so:

- If nobody clears a Level, it can't launch as it is. Open an issue that says what to change, and test it again with three people who haven't played that Level. Testers of other Worlds count.
- If only one does, read the comments. The Level can still be accepted.
- If two of the three misunderstand the Signature Mechanic, change the Level that introduces it, and test that again too.

Record the City and the Farmyard on #56 in the same table. The 30% target is for every Level, and with five players it takes two clears.

### The eight Worlds after launch

For #297, and in the same way: three people who have never seen a Level play it on a phone, on the live site. Only their five designed Levels are playtested: the others come under [the later Courses](#the-later-courses). Record them on #297 in the same table, and the same rules say what happens to a Level that few people clear.

| World | Signature Mechanic | Ask | Power-ups, by Level |
|---|---|---|---|
| Sushi bar | Belts carry dishes past | “What did the moving strips do?” | Magnet 1, 2, 5, 8, 10; Freeze 2, 8, 10; Giant 8; Radar 5, 10 |
| Arctic | Slippery ice | “What was different about steering here?” | Magnet 1, 2, 5, 8, 10; Freeze 2, 8, 10; Giant 8; Radar 5, 10 |
| Coral reef | Currents drift objects | “What moved the things around?” | Magnet 1, 2, 5, 8, 10; Freeze 2, 8, 10; Giant 8; Radar 5, 10 |
| Beach | Waves wash objects in and out | “What moved the things around?” | Magnet 1, 2, 5, 8, 10; Freeze 2, 8, 10; Giant 8; Radar 5, 10 |
| Ancient Egypt | Keys open sealed chambers | “How did you get into the chambers?” | Magnet 1, 2, 5, 8, 10; Freeze 2, 5, 8, 10; Giant 8; Radar 10 |
| Stone Age camp | Boulders must be cleared in order | “Why did some boulders come back?” | Magnet 1, 2, 5, 8, 10; Freeze 2, 8, 10; Giant 8; Radar 5, 10 |
| Robot factory | Switches turn belts round | “What did the plates on the floor do?” | Magnet 1, 2, 5, 8, 10; Freeze 2, 8, 10; Giant 8; Radar 5, 10 |
| Haunted house | Ghosts move furniture | “What happened to the furniture?” | Magnet 1, 2, 5, 8, 10; Freeze 2, 8, 10; Giant 8; Radar 5, 10 |

For #298, the owner plays Level 1 and the Finale of each World on a phone, on the live site, opening them from the Map:

```md
**Phone, browser and version:**

| World | Opens from the Map | Models, music and pictures load | Level 1 | Finale |
|---|---|---|---|---|
| Sushi bar | | | | |
| Arctic | | | | |
| Coral reef | | | | |
| Beach | | | | |
| Ancient Egypt | | | | |
| Stone Age camp | | | | |
| Robot factory | | | | |
| Haunted house | | | | |
```

### The later Courses

For #310. The Bot can beat every Level of Courses 11 to 100, and the owner decided on 26 December 2026 to keep those of the Everyday Worlds without playtests (#236). The eight Worlds after them got theirs a day later, and nobody has played those either. Play these 162 on a phone, on the live site, without looking at their plans first. They are one Level of each World in every block of ten Courses, and every block has a Level from each of its ten Courses. The Finales are in bold.

| World | 11 to 20 | 21 to 30 | 31 to 40 | 41 to 50 | 51 to 60 | 61 to 70 | 71 to 80 | 81 to 90 | 91 to 100 |
|---|---|---|---|---|---|---|---|---|---|
| City | 11 | 22 | 33 | 44 | 55 | 66 | 77 | 88 | 99 |
| Farmyard | 12 | 23 | 34 | 45 | 56 | 67 | 78 | 89 | **100** |
| School | 13 | 24 | 35 | 46 | 57 | 68 | 79 | **90** | 91 |
| Supermarket | 14 | 25 | 36 | 47 | 58 | 69 | **80** | 81 | 92 |
| Kitchen | 15 | 26 | 37 | 48 | 59 | **70** | 71 | 82 | 93 |
| Bedroom | 16 | 27 | 38 | 49 | **60** | 61 | 72 | 83 | 94 |
| Garden | 17 | 28 | 39 | **50** | 51 | 62 | 73 | 84 | 95 |
| Building site | 18 | 29 | **40** | 41 | 52 | 63 | 74 | 85 | 96 |
| Airport | 19 | **30** | 31 | 42 | 53 | 64 | 75 | 86 | 97 |
| Harbour | **20** | 21 | 32 | 43 | 54 | 65 | 76 | 87 | 98 |
| Sushi bar | 11 | 22 | 33 | 44 | 55 | 66 | 77 | 88 | 99 |
| Arctic | 12 | 23 | 34 | 45 | 56 | 67 | 78 | 89 | **100** |
| Coral reef | 13 | 24 | 35 | 46 | 57 | 68 | 79 | **90** | 91 |
| Beach | 14 | 25 | 36 | 47 | 58 | 69 | **80** | 81 | 92 |
| Ancient Egypt | 15 | 26 | 37 | 48 | 59 | **70** | 71 | 82 | 93 |
| Stone Age camp | 16 | 27 | 38 | 49 | **60** | 61 | 72 | 83 | 94 |
| Robot factory | 17 | 28 | 39 | **50** | 51 | 62 | 73 | 84 | 95 |
| Haunted house | 18 | 29 | **40** | 41 | 52 | 63 | 74 | 85 | 96 |

Open each with its World and number, such as https://noshwick.adrianeyre.co.uk/?unlocked&details#airport/12. With `details`, the bottom of the screen shows the average frame rate of the Level so far, and the lowest. In a Finale, neither may go below 30. If one does, play it again, in case the phone was busy or warm.

Copy both tables to #310, and put a tick for each Level that is accepted, or the issue that says what to change:

```md
**Phone, browser and version:**

| World | 11 to 20 | 21 to 30 | 31 to 40 | 41 to 50 | 51 to 60 | 61 to 70 | 71 to 80 | 81 to 90 | 91 to 100 |
|---|---|---|---|---|---|---|---|---|---|
| City | | | | | | | | | |
| Farmyard | | | | | | | | | |
| School | | | | | | | | | |
| Supermarket | | | | | | | | | |
| Kitchen | | | | | | | | | |
| Bedroom | | | | | | | | | |
| Garden | | | | | | | | | |
| Building site | | | | | | | | | |
| Airport | | | | | | | | | |
| Harbour | | | | | | | | | |
| Sushi bar | | | | | | | | | |
| Arctic | | | | | | | | | |
| Coral reef | | | | | | | | | |
| Beach | | | | | | | | | |
| Ancient Egypt | | | | | | | | | |
| Stone Age camp | | | | | | | | | |
| Robot factory | | | | | | | | | |
| Haunted house | | | | | | | | | |

| Finale | Average fps | Lowest fps |
|---|---|---|
| Harbour 20 | | |
| Airport 30 | | |
| Building site 40 | | |
| Garden 50 | | |
| Bedroom 60 | | |
| Kitchen 70 | | |
| Supermarket 80 | | |
| School 90 | | |
| Farmyard 100 | | |
| Haunted house 40 | | |
| Robot factory 50 | | |
| Stone Age camp 60 | | |
| Ancient Egypt 70 | | |
| Beach 80 | | |
| Coral reef 90 | | |
| Arctic 100 | | |
```

## 6. Decide whether to launch

With about 10 playtesters, on their own phones and the live site. Copy this to #157 and fill it in:

```md
| Target | Result |
|---|---|
| Everyone finishes Level 1 without instructions | of |
| At least 4 of 10 choose to play again the next day | of |
| No crashes | |
| No Level has a first-attempt clear rate below 30% | Lowest: |
| At least 5 Outfits meet the quality standard | |
| Every launched World meets the quality standard | |
| Performance check (#54, #151) | |
| Accessibility checks (#198, #199) | |
| Trade mark decision (#153) | |
| Playtests (#56, #155, #156) | |

**Decision:**
```

For the second target, don't ask them to come back. Ask the day after whether they played again. The game can't tell you, because it [collects nothing](../architectural-decision-record/0003-no-backend-or-data-collection-in-v1.md).

## Make a Level without code

For #68. Do it yourself, with only the [Levels guide](../../packages/levels/README.md) and the editor, which `pnpm editor` opens. Make one for the City or the Farmyard, and open a pull request that changes no code. Give everything slow or confusing an issue. Its CI can't run until step 2 is finished.
