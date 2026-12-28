# Model detail on real phones

The manual check that issue #67 asks for, on both baseline phones of [PRD section 11](../../product-requirements-document/noshwick-prd.md#11-technical-design). A person did it on 25 December 2026, with a production build of `9ba8dd2` served over Wi-Fi, because the site was not online yet.

They played the Finales of the City and the Harbour with `?details`, which shows the frame rate and quality.

| Check | Samsung Galaxy A54, Chrome | iPhone 12, Safari |
|---|---|---|
| Quality that the game chose, and kept | Medium | Medium |
| Frame rate during play | 30 fps or more | 30 fps or more |
| Objects that visibly pop as their detail changes | None | None |
| High and then Low, chosen in the settings, are followed and kept | Yes | Yes |

This was a short check of detail, so exact frame rates were not written down. Ten minutes of play, heat, memory and the other Worlds are for issues #54 and #151.

## Doing it again

Use the live site. Before there is one, or to try a branch, run these on a computer and open `http://<its address>:5391` on a phone on the same Wi-Fi:

```sh
pnpm build
pnpm --filter @noshwick/web exec vite preview --host 0.0.0.0 --port 5391
```

1. Open `/?details&unlocked#city/10`, and play for two or three minutes. Watch the frame rate, the quality and whether anything pops.
2. Under **Pause → Settings → Graphics quality**, choose High and then Low. Each must be followed, and never change back by itself.
3. Choose Automatic again, and repeat step 1 with `/?details&unlocked#harbour/10`.

Over plain HTTP, browsers don't keep a Level after the page is reloaded, so it is downloaded again. The live site keeps it.
