# Updates wait for the player, and bring their Worlds with them

Since [ADR-0017](0017-each-level-is-downloaded-by-itself.md) this is about each Level, not each World: what a Level draws is brought up to date if all of it was on the device.

The game is installed and played offline, so a service worker keeps it on the device. What it keeps can then differ from what the site has, and the usual ways of dealing with that each break a promise. Taking a new version at once can replace the code under a Level that is being played. Reloading the page by itself loses that Level. And a World that was downloaded for the old version has files that the new one doesn't use, so a player who updates at home would find on the train that their Worlds are gone.

So a new version is downloaded whole, beside the one in use, and then waits. It takes over when every page of the game has been closed, or when the player presses **Update now**, which only the Map offers, because nothing there can be lost.

Before a version says that it is ready, it also downloads the new version of every World file on the device, and whatever has been added to a World that was complete. The old files stay until the new version has a World ready. If any of this fails, the old version stays in use and the browser tries again later. Only a full device is no reason to wait: the player then gets the new version, and downloads their Worlds again.

The version before is kept as well, because one tab can take the new version while another is in the middle of a Level.

Everything besides Worlds and the Avatar is kept from the first visit, which is the first load that CI holds under 5 MB. Pages still download Worlds themselves, as they need to show the progress and to work in a browser without service workers.

We rejected:

- **vite-plugin-pwa**, which the PRD named. It does the simple part well, but comparing two versions of the Worlds, checking that a page and its code are from the same version and keeping the one before would all still be ours, inside a much larger library.
- **Asking the network first.** The game would wait for it at every visit, and for a long time where the connection is bad.
- **Leaving Worlds until they are opened.** That is simpler, and breaks the promise that a World which has been played opens offline.

## Consequences

- The site changes in the browser later than on the server. The version at the bottom of the Map says which one is running.
- The host holds only the newest files, on Vercel too ([ADR-0021](0021-the-site-is-built-on-vercel.md)). A page that is too old to download a World says so, and its button gets the new version or, if that fails, takes the old one off the device.
- An update that changes many models is a large download for someone with many Worlds, also on mobile data.
- `sw.js` must keep its address for ever. To remove the service worker one day, that file has to be replaced with one that unregisters itself.
- Playwright blocks the service worker, except in `offline.spec.ts`, because it would answer before the tests that stand in for the network.
