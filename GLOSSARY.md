# Noshwick

A 3D browser game in which the player steers a hungry hole around toy-like places, swallowing objects to grow.

## Language

**Region**:
A group of ten Worlds that share a broad subject, such as Everyday or Nature.
_Avoid_: Zone, chapter

**World**:
One of the places in the game, such as Farmyard, with its own look and Signature Mechanic.
_Avoid_: Level kind, kind, theme

**Level**:
One playable stage within a World. Its number is also the number of its Course.
_Avoid_: Stage, map

**Designed Level**:
A Level that a person made. They are Levels 1, 2, 5, 8 and 10 of each World.
_Avoid_: Handmade Level, original Level

**Generated Level**:
A Level that a script proposed and that was then checked and stored like any other. Players are never told which these are.
_Avoid_: Random Level, procedural Level

**Course**:
The Levels with the same number in every World, such as Course 1: Level 1 of the City, of the Farmyard and so on. Clearing enough of them opens the next Course.
_Avoid_: Round, chapter, season

**Finale Course**:
A Course whose number is a multiple of ten. Each of its Levels is a Finale, and clearing all of them gives a Cosmetic.
_Avoid_: Boss course, milestone (which counts Days Played)

**Level editor**:
The internal tool in which Levels are made and tested. Players never receive it.
_Avoid_: Level builder, Level maker (which players have), designer (the person who uses it)

**Level maker**:
The part of the game in which players make Levels of their own.
_Avoid_: Level editor (which is internal), builder, creator

**Player Level**:
A Level that a player has made. It can hold less than the game's own Levels do, belongs to no Course, and never changes progress.
_Avoid_: Custom Level, user content, community Level

**Starter**:
A small finished Player Level that each World has, for players to change instead of beginning with an empty floor.
_Avoid_: Template, example (which is a Level file to copy from)

**My Levels**:
The screen that lists the Player Levels on the device, where they are made, played, changed, shared and deleted.
_Avoid_: Library, workshop, gallery

**Pattern**:
One way in which a World's generated Levels are laid out, with a way of playing of its own, such as the City's roundabout.
_Avoid_: Template, layout (where the objects of one Level stand)

**Pack**:
The one compressed file in which the site holds all the Levels of a World.
_Avoid_: Bundle, archive

**Finale**:
A Level of a Finale Course, in which the player swallows the Landmark of its World. A World has one for every ten Levels.
_Avoid_: Boss level

**Landmark**:
The largest object in a World, swallowed only in its Finales.
_Avoid_: Boss, finale object

**Map**:
The screen on which the player chooses a Level. It shows one Course at a time.
_Avoid_: World map, level select

**Crowd**:
People that a bell lets out of a door. They walk along a set path to another door and hold the hole back, and nothing can swallow or hurt them.
_Avoid_: Pedestrians, enemies

**Heat**:
What some objects, such as pans, do over and over: they warn, are hot for a while, and cool down again. A hot one Shrinks a hole that touches it, and a cool one can be swallowed.
_Avoid_: Fire, burning object

**Load**:
An object that a working crane swings over the Level and drops on a marked place. It is hidden until it is its turn, and is an ordinary object once it has landed. The working crane itself can't be swallowed, unlike the Crane that is the Building site's Landmark.
_Avoid_: Cargo, delivery

**Belt**:
A moving strip of floor that carries whatever stands on it. It can turn corners, join another belt or go round, and the hole passes beneath it.
_Avoid_: Carousel, conveyor (which is the Mechanic)

**Sprinkler**:
An object that sprays water in a pattern that repeats. The water pushes other objects along, the lighter ones further, but never the hole. A sprinkler can be swallowed, which stops its water.
_Avoid_: Fountain, water jet

**Tide**:
Water that carries whatever floats in it one way, and then the other way, over and over. A warning comes before each turn. It never moves the hole, or anything on the dock.
_Avoid_: Current, waves

**Sea wave**:
Water that runs up a beach and back again, over and over. It carries light objects up the beach and takes some out again, but never moves the hole. Players are told before each one, and just call it a wave.
_Avoid_: Wave (as the general term, which is one refill in Endless), tide, surf

**Dock**:
All the ground of a Level with a Tide that is not water.
_Avoid_: Shore, land

**Current**:
Water that runs along a line on the sea bed, the same way all the time, and takes with it whatever is light enough. It never moves the hole. Each line is one stream, which ends somewhere or goes round.
_Avoid_: Tide (which turns), river

**Mechanic**:
A reusable behaviour that a Level can switch on and configure, such as conveyors or drifting currents.
_Avoid_: Module, feature

**Signature Mechanic**:
The configured Mechanic, or combination of Mechanics, that gives a World its distinct player experience. Two Worlds may share a Mechanic but never a player experience.
_Avoid_: World mechanic, gimmick

**Coins**:
The currency earned through play and spent only on Cosmetics.
_Avoid_: Money, gems

**Cosmetic**:
An item that changes how Nosh or the Avatar looks and never how the game plays. Coins buy most, and Finale Courses give the others.
_Avoid_: Upgrade, skin (as the general term)

**Skin**:
A Cosmetic that changes the inside of the hole.
_Avoid_: Skin (as the general term for a Cosmetic), texture

**Trail**:
A Cosmetic that is left on the ground behind the hole for a moment.
_Avoid_: Track, particles

**Rim effect**:
A Cosmetic that surrounds the hole's rim.
_Avoid_: Border, aura

**Achievement**:
One of a fixed list of things to do, which gives Coins once. None depends on the date.
_Avoid_: Trophy, badge, quest

**Target**:
An object the player must swallow to clear a Level.
_Avoid_: Goal, objective

**Tier**:
A step in the hole's growth, reached by swallowing enough mass. Growth is never permanently lost during a Level.
_Avoid_: Size, rank

**Shrink**:
A temporary reduction in the hole's size caused by a hazard, after which it returns to its Tier.
_Avoid_: Damage, level down

**Obstacle**:
Something in a Level that hinders the hole: a wall, a gate, a bomb or a heavy item.
_Avoid_: Hazard (as the general term), enemy

**Gate**:
A wall that opens for the rest of the play when its key is swallowed.
_Avoid_: Door, lock

**Key**:
An object that opens a gate when swallowed. Both show the same symbol.
_Avoid_: Unlock item

**Chamber**:
A part of a Level with walls all round, which only its gate lets the hole into.
_Avoid_: Tomb, room, vault

**Heavy item**:
An object that slows the hole for a while when swallowed. Its size and mass have nothing to do with it.
_Avoid_: Weight (which is a Special Rule)

**Power-up**:
A pickup placed in a Level that takes effect as soon as it is collected and is never carried over: Magnet, Freeze, Giant, Shield or Radar.
_Avoid_: Booster, inventory item

**Special Rule**:
A change to what the player must do in a Level: Sorting or Weight.
_Avoid_: Mode, modifier

**Sorting**:
The Special Rule that Targets must be swallowed in a set order. One that is out of turn comes back.
_Avoid_: Sequence, matching

**Weight**:
The Special Rule that swallowing too many heavy items close together slows the hole further.
_Avoid_: Mass (which is what makes the hole grow)

**Star**:
A rating from one to three for a clear, with the second and third awarded for time left.
_Avoid_: Score, grade

**Relaxed Mode**:
An option to play without a timer. A clear counts as progress but earns at most one Star.
_Avoid_: Easy mode, practice

**Album**:
The record of every kind of object the player has ever swallowed.
_Avoid_: Collection, inventory

**Score**:
Points earned by swallowing, raised by Combos and kept as a personal best. It never affects Stars.
_Avoid_: Stars, rating

**Combo**:
A run of swallows in quick succession that multiplies Score.
_Avoid_: Chain, streak

**Endless**:
A mode played in Waves until the clock runs out.
_Avoid_: Survival, infinite mode

**Wave**:
One refill of the World in Endless. Clearing its Targets adds time and returns the hole to its starting size.
_Avoid_: Round, stage

**Daily Challenge**:
A proven Level or variation chosen by the player's local calendar date, the same for everyone on that date.
_Avoid_: Daily level, seed of the day

**Variation**:
A Level with other Targets, time or rules, which is only played as a Daily Challenge.
_Avoid_: Remix, mutator

**Days Played**:
The total number of days on which the player has played. It never resets.
_Avoid_: Streak

**Milestone**:
A number of Days Played that gives a Cosmetic. It is shown in advance.
_Avoid_: Streak reward, daily reward

**Save**:
Everything the game keeps about a player's progress, which is only on their device.
_Avoid_: Profile, account

**Nosh**:
The hole as a character: the game's mascot, the Avatar's companion and what the player steers.
_Avoid_: Player, Avatar

**Crust**:
Nosh's lip: the crimped golden ring around the opening. It moves with every reaction, but its inner edge stays where the hole is.
_Avoid_: Rim (which is the edge that objects fall over), ring

**Near miss**:
Something that was well over the hole and got away, or a bomb that passed close by. Nosh reacts to it, and it counts for nothing else.
_Avoid_: Fail, close call

**Bot**:
The automated player that proves a Level can be beaten without Power-ups. It does not judge whether a Level is fun.
_Avoid_: AI, opponent

**Avatar**:
The character who represents the player and accompanies Nosh. It never affects what happens in a Level.
_Avoid_: Player model, Nosh

**Outfit**:
A complete costume for the Avatar, such as Wizard or Knight. Parts of different Outfits are never mixed.
_Avoid_: Theme, skin, costume

**Headwear**:
The hat or helmet that belongs to an Outfit. A player can hide it.
_Avoid_: Hat (as the general term), accessory

**Avatar editor**:
The screen where the player changes the Avatar's Appearance, Outfit and what it holds.
_Avoid_: Wardrobe, character creator

**Appearance**:
The Avatar's physical features and what helps it to see and hear, such as skin tone, body shape, hairstyle, glasses and hearing aids. Every option is free and available to everyone.
_Avoid_: Look, character type

**Quality**:
How much detail the game draws: high, medium or low. The game chooses it for the device unless the player does, and it never affects what happens in a Level.
_Avoid_: Graphics settings, performance mode

**Level of detail**:
One of the three versions of a model: high, medium or low. Quality sets the best that is drawn, and each object gets that or less by how large it looks.
_Avoid_: LOD, resolution

**Reference Set**:
The approved models that every new model is compared with, so that quality doesn't depend on opinion.
_Avoid_: Sample models, examples
