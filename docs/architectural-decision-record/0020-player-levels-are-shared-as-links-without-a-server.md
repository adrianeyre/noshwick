# Player Levels are shared as links, without a server

Players can make Levels of their own. This decides how those are kept and shared, which [ADR-0003](0003-no-backend-or-data-collection-in-v1.md) left open: it has no server, and children are likely to play.

A **Player Level** stays on the device of whoever made it. Each is an entry of its own in the browser's local storage, apart from the save, so that a broken Level can't harm progress. To share one, its maker sends a link that holds the whole Level after the `#`, which browsers never send to the host, or a file. Nobody but the two people ever has it.

Anyone can write such a link, so a Player Level can say very little, and nothing in it is trusted:

- **Its own format, not that of the game's Levels.** Those can have any size, any number of objects and kinds with any name. A Player Level has a World, one of three floors, a time limit, Targets, walls, bombs, Power-ups and objects, and nothing else. It has at most 150 things.
- **Only the game's own models.** It names kinds, and the game knows their shape, size and material. It can't change them.
- **No words.** A title is two numbers that pick from lists in the game. The private name that a player types stays on their device and in the export of their own save.
- **Checked before it is used,** by the same checks as every Level except the Bot, which would take too long on a phone.

The format has a version. A later version of the game converts older Levels, and a model that is taken away needs one to take its place, because Levels that use it are on devices that nobody can reach.

We rejected:

- **A server with a gallery.** Strangers' Levels would need moderating, their makers would need accounts, and there would be personal data to protect.
- **Letting players type titles that others see.** Without moderation, a link would be a way to send a child any words.
- **Keeping Player Levels in the save.** Every change to a Level would write all of the player's progress, and one bad Level could make it unreadable.
- **Offering the internal Level editor to players.** It needs a mouse and knowledge of Tiers and mass, and can make Levels that would stop a phone.

## Consequences

- Clearing browser data loses Player Levels, as it does progress. Exporting a save takes them along.
- A shared Level can't be taken back or corrected, and nobody can say how many there are.
- Without the Bot, the game can't promise that a Player Level can be beaten. It can only be asked of its maker.
- The words of titles, and their order, can never change. New ones go at the end.
- A link has to fit in a message, which limits how much a Level can hold. The longest is about 740 characters.
- A link gives kinds by their place in a list, so that list can only grow at its end.
