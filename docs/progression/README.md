# Progression

How the game goes on from Level to Level, and what players keep between them: the Map, Coins, Cosmetics, the Avatar, the Album, achievements and Days Played. The rules are in [`apps/web/src/progress`](../../apps/web/src/progress/), which knows nothing of the screens in [`apps/web/src/screens`](../../apps/web/src/screens/). How the save is kept is in [ADR-0010](../architectural-decision-record/0010-progress-changes-the-stored-save.md).

## Unlocking everything

To review or test the game without earning it first, press Shift and `` ` `` on any screen. Press them again to go back. Adding `?unlocked` to the address, as in http://localhost:5280/?unlocked, turns it on from the start.

It opens every Level, every World in Endless, every Cosmetic and Outfit and the whole Album, and lists the example Levels too. Coins, Stars, achievements and Days Played stay as they are.

None of this is written to the save. A Cosmetic or Outfit that the player doesn't own is only tried on, and comes off when everything is locked again or the page is reloaded. A Level that is being played goes on. What is earned by playing still counts, as it always does.

## The Map

![The Map on a desktop and a phone](map.jpg)

The game is played by **Course**: Level 1 of every World, in the order of the Map, then Level 2 of every World, and so on.

- Every Level of an open Course can be played, in any order. The Map suggests the first that isn't cleared.
- Clearing any 7 Levels of a Course opens the next Course. Each Course has 18 now, one for each World. A World that is added later locks nothing. The Map says how many are still needed. Stars never lock anything, and a clear in Relaxed Mode counts.
- A Course with fewer than ten Levels needs 70% of those that it has, rounded up. One that has none is passed over.
- A Level that has been cleared always stays open, even if its Course is locked.
- Every tenth Course is a **Finale Course**, and each of its Levels is a Finale. Clearing all of them gives a [Cosmetic](#from-finale-courses).

The card at the top has the one button that starts the next Level: the first in the Course that the player was last in that isn't cleared, or else in a later Course, and then in an earlier one. Below it is one Course as a trail of its Worlds, with the Avatar and Nosh at the next Level, or at the one that the player has just come from. The buttons beside its name lead to the Courses on either side, and a locked one says what opens it.

![A Finale Course on a desktop and a phone](finale-course.jpg)

"All Courses" leads to a grid of every Course that is built, in blocks of ten, with its Stars and whether it is cleared, open or locked. The grid is one stop for the Tab key, and the arrow keys, Home and End move within it.

![All Courses on a desktop and a phone](courses.jpg)

The rules are in [`campaign.ts`](../../apps/web/src/progress/campaign.ts). Why the game is played like this is in [ADR-0016](../architectural-decision-record/0016-a-hundred-levels-a-world-played-by-course.md).

### Saves from before there were Courses

A World used to have Levels 1 to 5. They are now Levels 1, 2, 5, 8 and 10, and a save from before is converted when it is read or imported. Every result moves to the new number, so nothing is lost, and achievements that were already earned stay.

## Playing without a connection

A Level that has been downloaded plays without the internet. When there is no connection, the Map says so at each open Level that isn't on the device, and the button at the top suggests the next Level that can be played: the first that isn't cleared, or else the furthest that is. Endless and the Daily Challenge say the same of the Level that they play.

![The Map without a connection, on a desktop and a phone](offline.jpg)

In Settings, **Download everything** brings every Level, Outfit and achievement at the graphics quality that is chosen: about 1,480 MB at high, 440 MB at medium and 99 MB at low. It says how much first, can be stopped, and carries on from there. A Level that is opened meanwhile comes first. If an update or the browser takes something away again, Settings says so.

![Downloading everything in Settings, on a desktop and a phone](downloads.jpg)

## After a Level

After a clear the main button starts the next Level, such as "Next: Bedroom": the next one of the Course that isn't cleared, then any that were left out, and then the first of the next open Course. When nothing is left it leads to the Map. The next two Levels are downloaded during play, and while the player looks at the results. After a failure, playing again stays the main button.

The last clear of a Course is celebrated with confetti, which can be skipped, and with its Stars. The clear that opens the next Course says so.

![The end of a Finale Course on a desktop and a phone](course-cleared.jpg)

## Coins

| Earned from | Coins |
|---|---|
| First clear of a Level | 20 |
| Each of the 2nd and 3rd Stars, the first time | 10 |
| Achievement | 25 |
| Daily Challenge, first clear each day | 20 |

They are all in [`coins.ts`](../../apps/web/src/progress/coins.ts). The results of a Level list what it earned and why.

## Endless and the Daily Challenge

Both open from below the Course on the Map. Their Levels are described in the [Levels guide](../../packages/levels/README.md#daily-challenges).

- **Endless** can be played in every World whose Level 1 has been cleared. It keeps a personal best for each World and changes nothing else. It earns no Coins, so what is swallowed there isn't added to the Album, and the day isn't counted in Days Played: both could give Coins.
- **The Daily Challenge** may come from a World that isn't open yet. The save keeps the best Score of every date on which it was cleared, so changing the clock never loses one or pays twice for it. It fills the Album and counts for Days Played. It isn't a clear of its Level, and the achievements for how a Level is played don't count in it.

## My Levels

It opens from below the Course on the Map, once the player has cleared their first Level. They can make Player Levels in the Worlds in which they have cleared a Level.

- Clearing a Player Level keeps its best Stars and Score, for that Level only. Nothing else changes: not Coins, the Album, achievements, Days Played or Courses. Otherwise anybody could make a Level that gives them everything.
- The best result goes when the Level is changed, because it says nothing about the new one. Another title or private name doesn't change it.
- A Level can be shared, by link or as a file, once the player has cleared it as it is now, without Power-ups or Relaxed Mode. Any change but another title means clearing it again.
- Opening a link or a file shows what is in it, and nothing starts or is kept until the player chooses **Play** or **Keep in My Levels**. One that is kept is theirs to change, and has to be cleared before they can share it. The game says that nobody has checked it, because anyone can write a link.
- A player can keep 50. Each is an entry of its own in the browser's local storage ([ADR-0020](../architectural-decision-record/0020-player-levels-are-shared-as-links-without-a-server.md)), so one that is damaged affects no other, and none of them can harm the save.

The [Levels guide](../../packages/levels/README.md#player-levels) describes the format.

## Cosmetics

![Nosh at every size, on every ground and with each of the Cosmetics](../nosh/wear.jpg)

| Cosmetic | Kind | Look | Coins |
|---|---|---|---|
| Deep sea | Skin | Rippled water that darkens with depth | 50 |
| Humbug | Skin | Pink and white stripes | 75 |
| Lava | Skin | Black rock with glowing cracks | 100 |
| Night sky | Skin | Indigo, with stars | 150 |
| Crumbs | Trail | Bits of biscuit | 50 |
| Bubbles | Trail | Bubbles | 75 |
| Paw prints | Trail | Muddy paw prints, left and right by turns | 100 |
| Stardust | Trail | Golden stars | 150 |
| Halo | Rim effect | A soft golden glow | 50 |
| Petals | Rim effect | Pink and white petals that turn slowly | 75 |
| Rainbow | Rim effect | Six thin stripes | 100 |
| Fireflies | Rim effect | Little lights that drift round | 150 |
| Crown | Rim effect | Golden points with red, blue and green jewels | Not for sale |

The others that aren't for sale come [from Finale Courses](#from-finale-courses). The twelve that are cost 1,125 Coins together. They are in [`apps/web/src/cosmetics`](../../apps/web/src/cosmetics/). A test plays the same Level with each of them and with none, and checks that everything ends up in exactly the same place. Trails and rim effects lie flat on the ground, beneath every object, and start outside the rim.

### From Finale Courses

Clearing every Level of a Finale Course gives its Cosmetic, once. Stars don't matter. The shop shows it from the start and says how to get it, and Coins can't buy it.

| Finale Course | Cosmetic | Kind | Look |
|---|---|---|---|
| 10 | Crown | Rim effect | Golden points with red, blue and green jewels |
| 20 | Jewels | Trail | Cut stones in the same three colours |
| 30 | Honeycomb | Skin | Cells of wax, some fuller of honey than others |
| 40 | Sunburst | Rim effect | Long and short rays by turns, in three colours |
| 50 | Comets | Trail | Stars that fly ahead of pink, yellow and blue tails |
| 60 | Northern lights | Skin | Three curtains of light over a starry night |
| 70 | Dragon scales | Rim effect | Two rows of green scales edged with gold, and small horns |
| 80 | Butterflies | Trail | Blue and pink butterflies with spots on their wings |
| 90 | Galaxy | Skin | Clouds of violet, pink and gold that wind down among stars |
| 100 | Phoenix | Rim effect | Feathers with an eye in each, and flames between them, on a jewelled band |

![Nosh with each of the ten, on a desktop and a phone](../nosh/finale-courses.jpg)

![Nosh with the Crown on every ground, on a desktop and a phone](../nosh/crown.jpg)

To add one for another Finale Course, draw it, list it in [`catalogue.ts`](../../apps/web/src/cosmetics/catalogue.ts) with no price, and add its Course to `COURSE_COSMETICS` there. The shop leaves it out until the game has that Course. A player who had already cleared that Course gets it the next time they open the game.

![The shop on a desktop and a phone](shop.jpg)

## Outfits

Astronaut, Viking, Ninja, Explorer, Chef, Superhero, Robot, Dinosaur, Jester, Firefighter and Detective cost 300 Coins each, 3,300 together, and the shop leads to the [Avatar editor](../avatar/README.md#avatar-editor), where they can be tried on first. Wearing one counts for the achievement "Dressed up". They aren't in the total above.

## The Album

![An object from the Album in 3D, on a desktop and a phone](album.jpg)

An object is added when it is first swallowed, whether or not the Level is cleared. The Album is made from the Levels, so a new World's objects are in it without any more work. An object that is in several Worlds is on the page of each, and is found in all of them at once.

## Achievements

Each gives 25 Coins, so all twenty-three give 575. None depends on the date or the time.

| | Achievement | What to do | Model | In Relaxed Mode |
|---|---|---|---|---|
| 1 | First bite | Clear a Level. | A red apple with a bite out of it | Yes |
| 2 | Giant appetite | Clear a Finale by swallowing its Landmark. | A lighthouse sinking into a golden-rimmed hole | Yes |
| 3 | Second helping | Clear 10 different Levels. | A stack of pancakes | Yes |
| 4 | The whole helping | Clear every Level of a Course. | A whole cherry pie | Yes |
| 5 | Full tummy | Clear 30 different Levels. | A towering burger | Yes |
| 6 | Star-struck | Earn 3 Stars in a Level. | Three golden stars on bright trails | No |
| 7 | Constellation | Collect 30 Stars in total. | A globe of the night sky | Yes |
| 8 | Polished off | Earn every Star of a Course. | A sparkling plate, knife and fork | No |
| 9 | Just desserts | Clear every Level of Course 10. | A tiered cake that wears a crown | Yes |
| 10 | Half-time oranges | Clear every Level of Course 50. | Orange halves round a gold medal on a ribbon | Yes |
| 11 | The grand banquet | Clear every Level of Course 100. | A golden dome raised over a feast, beneath ten stars | Yes |
| 12 | Snack attack | Swallow 10 objects in one Combo. | A box that bursts with popcorn | Yes |
| 13 | Feeding frenzy | Swallow 25 objects in one Combo. | A whirlwind full of food | Yes |
| 14 | Big eater | Swallow 100 objects in one Level. | A four-scoop ice cream | Yes |
| 15 | Light lunch | Clear a Level after swallowing no more than 15 objects. | A sandwich and a feather | Yes |
| 16 | Cool as a cucumber | Clear a Kitchen Level without touching anything hot. | A cucumber in sunglasses, on ice | Yes |
| 17 | Hide and seek | Find 5 things hidden under furniture in one Level. | Someone peeping out of a toy chest | Yes |
| 18 | Power lunch | Pick up a Power-up. | A lunch box with a bolt of lightning | Yes |
| 19 | In good order | Clear a Level with Sorting without a mistake. | Sorted shapes on their pegs, and a tick | Yes |
| 20 | Second wind | Run out of time, play again straight away and clear the Level. | A stopwatch with wings | No |
| 21 | Curious | Find 50 kinds of object for the Album. | An open Album and a magnifying glass | Yes |
| 22 | World expert | Find every object of a World for the Album. | A globe in a graduate’s cap | Yes |
| 23 | Dressed up | Use a Cosmetic for the hole, or wear an Outfit that you bought. | A top hat and a bow tie | Yes |

In Relaxed Mode a clear earns 1 Star and no time runs out, so it can't give three of them. The game says so beside them.

Each has its own 3D model, a sculpture on a plinth that all twenty-three share. The screen draws every card's picture from the real model in the game's daylight, and pressing a card opens it in 3D, for the player to turn. One that isn't earned yet is grey and faded in both places, and says "Not earned yet", so nothing depends on colour alone.

![Achievements and Days Played on a desktop and a phone](achievements.jpg)

![The twenty-three models](achievement-models.jpg)

Every model from every side, and at each level of detail, is in [models](models).

The models are in [`packages/models/models`](../../packages/models/models/), in folders called `achievement-` and the achievement's id. A test checks that each achievement has one. They are only downloaded when the screen is opened: the medium ones for the cards, or the low ones at Low quality, and one level better for the one that is opened.

## Days Played

It rises by one when the player finishes a Level or the Daily Challenge, cleared or not, on a date that isn't counted yet, by the clock and time zone of the device. Nothing lowers it, and nothing mentions days that were missed.

| Days Played | Reward |
|---|---|
| 3 | Crumbs |
| 7 | Petals |
| 14 | Paw prints |
| 30 | Night sky |

They can also be bought. If the player already owns one when they reach it, they get its price in Coins instead.

## Keeping progress safe

![Settings on a desktop and a phone](settings.jpg)

The browser is asked to protect the save after the first clear, when there is something to lose, and not when the game is first opened. [Settings](../accessibility/README.md#settings) can export progress to a file and import it. An import shows what it would replace, next to what the player has now, and does nothing until they agree. A file that is damaged, changed or from a newer version is refused.

The file has the player’s own Levels too, with their private names and best results. Importing adds them to those on the device and replaces none.
