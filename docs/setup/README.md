# Setup

How to run Noshwick on your own computer. It needs no account, no keys and no database.

- [What you need](#what-you-need)
- [Windows](#windows)
- [macOS](#macos)
- [Linux](#linux)
- [Get the code and run it](#get-the-code-and-run-it)
- [Try it on a phone](#try-it-on-a-phone)
- [When something fails](#when-something-fails)

## What you need

| | |
|---|---|
| [Git](https://git-scm.com) | To get the code |
| Node 26.15.1 or later | The version is in [`.nvmrc`](../../.nvmrc). [fnm](https://github.com/Schniz/fnm) installs it on every system |
| [pnpm](https://pnpm.io) 12 or later | It switches itself to the version pinned in [`package.json`](../../package.json) |
| About 4 GB of disk space | The 3D models take 1 GB, and their history nearly as much again |
| A browser with WebGL 2 | Any recent Chrome, Edge, Firefox or Safari |

Only for some work:

- [Blender 5.3](https://www.blender.org/download/), to [build models](../../packages/models/README.md)
- Playwright's browsers, to run the [browser tests](../development/README.md#browser-tests)

The project is developed on macOS and Linux, and CI runs on Linux. Nobody has tested the steps for Windows yet, so please [say](https://github.com/adrianeyre/noshwick/issues) if one fails.

## Windows

In PowerShell:

```powershell
winget install Git.Git
winget install Schniz.fnm
```

Have every new window find Node, by adding a line to your PowerShell profile:

```powershell
if (!(Test-Path $PROFILE)) { New-Item -Path $PROFILE -ItemType File -Force }
Add-Content $PROFILE 'fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression'
```

If PowerShell then says that running scripts is disabled, allow your own with `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

Open a **new** window, and install Node and pnpm:

```powershell
fnm install 26.15.1
fnm default 26.15.1
npm install --global pnpm@12
```

Tell Git to keep the line endings as they are, because the tests and tools expect those of Linux:

```powershell
git config --global core.autocrlf input
```

That changes every repository on the computer. For only this one, use `git clone -c core.autocrlf=input …` below instead.

Then [get the code](#get-the-code-and-run-it). WSL 2 works too: follow the steps for [Linux](#linux) inside it, and keep the code in its own files and not under `/mnt/c`, which is much slower.

## macOS

With [Homebrew](https://brew.sh), in Terminal:

```sh
brew install git fnm
echo 'eval "$(fnm env --use-on-cd --shell zsh)"' >> ~/.zshrc
```

Open a **new** window, and install Node and pnpm:

```sh
fnm install 26.15.1
fnm default 26.15.1
npm install --global pnpm@12
```

Then [get the code](#get-the-code-and-run-it).

## Linux

Install Git, curl and unzip. On Debian and Ubuntu:

```sh
sudo apt update && sudo apt install -y git curl unzip
```

On Fedora it is `sudo dnf install -y git curl unzip`, and on Arch `sudo pacman -S git curl unzip`.

Then install fnm, which adds itself to your shell's settings:

```sh
curl -fsSL https://fnm.vercel.app/install | bash
```

Open a **new** window, and install Node and pnpm:

```sh
fnm install 26.15.1
fnm default 26.15.1
npm install --global pnpm@12
```

## Get the code and run it

This is the same on every system. The first command downloads about 1 GB.

```sh
git clone https://github.com/adrianeyre/noshwick.git noshwick
cd noshwick
pnpm install
pnpm dev
```

Open http://localhost:5280. The page reloads as you edit. Press Ctrl and C to stop.

To run what players get, with its service worker, build it first:

```sh
pnpm build
pnpm --filter @noshwick/web preview
```

Then open http://localhost:4173. [Development](../development/README.md) lists every other command.

## Try it on a phone

With the phone on the same Wi-Fi as the computer:

```sh
pnpm dev --host
```

Open the **Network** address that it shows on the phone. Without HTTPS a browser leaves out gamepads, installing the game and playing offline, so test those on the live site.

## When something fails

| What happens | What to do |
|---|---|
| `Unsupported engine`, or an odd error about TypeScript syntax | `node --version` shows an older Node. Run `fnm use`, or open a new window |
| `pnpm` or `fnm` is not found | Open a new window. If that doesn't help, the line for your shell's settings above is missing |
| `Port 5280 is in use`, or the address is another one than 5280 | Something else uses the port. Stop it, or open the address that `pnpm dev` shows |
| `Port 4173 is already in use` | Add another, as in `pnpm --filter @noshwick/web exec vite preview --port 4180` |
| The page says that something went wrong before a Level | The browser has no WebGL 2. Turn on hardware acceleration in its settings, and update the graphics driver |
| The game is slow | Choose a lower **Graphics quality** in Settings. `?details` in the address shows the frame rate |
| An old version stays on http://localhost:4173 | The service worker keeps the one before. Close every tab of the game and open it again, or clear the site's data |
| `Host system is missing dependencies` in browser tests, on Linux | Run `pnpm --filter @noshwick/web exec playwright install --with-deps` |
| Tests about text fail on Windows only | Git has changed the line endings. Set `core.autocrlf` as above, and clone again |
