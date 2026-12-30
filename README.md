# Hello World Desktop

A minimal desktop app built with [Electron](https://www.electronjs.org/). One
codebase, native builds for **Windows** and **macOS**.

The window shows a "Hello, World" card, the operating system it is running on,
and the Electron / Chromium / Node versions behind it.

## Requirements

- [Node.js](https://nodejs.org/) 20 or newer (includes `npm`)

## Run it in development

```bash
npm install
npm start
```

The app window opens straight away. Edit the files in `src/`, then stop and
start again to see the change.

## Project layout

```
src/main.js       Main process — creates the application window
src/preload.js    Safe bridge that passes version info to the page
src/renderer.js   Fills the page with those values
src/index.html    The page
src/styles.css    Styling (follows the system light/dark theme)
build/icon.png    Source icon, converted to .ico and .icns at build time
```

The window runs with `contextIsolation: true`, `nodeIntegration: false` and
`sandbox: true`. The page itself has no access to Node or the file system — only
the three version strings that `preload.js` hands over.

## Build the installers

Output goes to `dist/`.

### Windows — `HelloWorld-Setup-1.0.0.exe`

On a Windows machine:

```bash
npm install
npm run build:win
```

On Linux or macOS you can cross-build it with Docker (no Wine install needed):

```bash
mkdir -p .docker-home
docker run --rm \
  -u "$(id -u):$(id -g)" \
  -e HOME=/project/.docker-home \
  -v "$PWD":/project \
  -w /project \
  electronuserland/builder:wine \
  /bin/bash -c "npm run build:win"
```

The result is an NSIS installer. The user picks the install folder, and it
creates a desktop and Start Menu shortcut.

### macOS — `HelloWorld-1.0.0.dmg`

**This must be run on a Mac.** Apple's packaging tools only work on macOS, so
there is no way to cross-build a real `.dmg` from Windows or Linux.

```bash
npm install
npm run build:mac
```

This produces a **universal** `.dmg` — one file that runs on both Intel and
Apple Silicon Macs. If the universal build gives trouble, build for one chip
instead:

```bash
npx electron-builder --mac --arm64   # Apple Silicon (M1 and newer)
npx electron-builder --mac --x64     # Intel
```

## Automated builds and tests

`.github/workflows/build.yml` runs on every push. It uses a real Windows machine
and a real Apple Silicon Mac to:

1. Launch the app and check the window rendered — heading, platform name, and
   all three version numbers
2. Save a screenshot of the running app
3. Build the installer
4. **Install from that installer and launch the installed app.** On macOS this
   also checks the code signature is present and that the binary carries both
   chips. Steps 1–3 test the source; this step tests the file users receive

Four files come out of each run, downloadable from the **Actions** tab:

| Artifact | What it is |
| --- | --- |
| `windows-installer` | `HelloWorld-Setup-1.0.0.exe` |
| `macos-installer` | `HelloWorld-1.0.0.dmg` |
| `windows-screenshot` | the app running on Windows |
| `macos-screenshot` | the app running on macOS |

Screenshots upload even when the check fails, so a failure is easy to diagnose.

To run the same check locally:

```bash
npm run smoke
```

## About the security warnings

These builds carry no certificate from Microsoft or Apple, so both systems warn
before the first run. This is normal for an internal demo and does not mean
anything is wrong.

The macOS build **is** ad-hoc signed (`"identity": "-"` in `package.json`). That
is a signature the build makes for itself, with no certificate behind it. It
does not remove the warning below, but it is **required** — Apple Silicon Macs
refuse to launch a binary with no signature at all, showing "the app is damaged"
with no way to continue.

| System | What you see | How to get past it |
| --- | --- | --- |
| Windows | SmartScreen: "Windows protected your PC" | Click **More info** → **Run anyway** |
| macOS | "Hello World cannot be opened because the developer cannot be verified" | Right-click the app → **Open** → **Open**. Or: System Settings → Privacy & Security → **Open Anyway** |

To remove the warnings in a real product you need a code-signing certificate:

- **Windows** — an OV or EV certificate from a certificate authority
  (roughly $200–600 a year)
- **macOS** — an Apple Developer Program membership, $99 a year, plus
  notarisation

Neither is needed for this demo.

## Notes

- The app works fully offline. It loads no fonts, scripts, or styles from the
  internet.
- `build/make-icon.py` regenerates `build/icon.png`. It needs Python with
  Pillow, and only needs to be run if the icon should change.
