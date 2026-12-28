# Progress changes the stored save, and never replaces what it can't read

A player's progress is one small object, the save, kept in IndexedDB on their device. There is no copy anywhere else, so losing it is the worst thing that the game could do. The obvious way is to hold it in memory while the page is open and write all of it now and then. But a player can have two tabs open, and the one that writes last would undo what the other earned. A page can also close at any moment, and a save made by a later version of the game can meet an older page.

So every change is a small function from one save to the next, such as "add this play" or "buy this". The game applies it at once to the copy on the screen, and then again to what is stored, inside one database transaction that reads and writes. The browser keeps either all of a transaction or none of it. Other tabs are told, and read the save again.

A save has a version. An older one is upgraded a version at a time when it is read. One that is damaged, or from a newer version, is never written over: the player is told and chooses what to do, and if they start again or import a file, the old save is set aside under another name in the same database.

Days Played is kept as the set of dates, not as a number and the last date. A clock that goes backwards then can't take a day away or count one twice.

We rejected:

- **`localStorage`.** It has no transactions, blocks the page while it writes, and can't be read by a service worker.
- **A record for each Level, each Cosmetic and so on.** Nearly every change touches several of them, and exports, imports and upgrades would each have to put them back together.
- **Repairing a damaged save by guessing.** It could hide that something was lost, and the guess would then be stored as if it were true.
- **A signature on exported files.** The key would have to be in the game, which anyone can read. The checksum in a file finds damage and careless edits, and does not stop somebody who wants to cheat, which harms nobody else.

## Consequences

- A change must give the right result whatever save it starts from, because it is applied twice. It can't use the time or chance: they are given to it.
- Changing the shape of a save means raising `SAVE_VERSION` and adding an upgrade, with a test that uses a save of the old shape.
- If the page closes within a few milliseconds of a change, that change can be lost, but everything before it is kept.
- The set of dates grows by a few bytes for each day of play.
