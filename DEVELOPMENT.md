# Working on Omarchy

Each folder under `mods/` is a self-contained Herdr mod. `main.js` is its entry point. Keep helper imports within that folder so the mod can be installed independently. Herdr runs the UI with `gpui-kit`, `gpui-base`, and `herdr`. Mods also get `crypto` (`createHash`) and `os`; the rest of Node is available only in tests. `layouts/omarchy.json` also places mods from other repos (files-plus, pr-flow, herdr-sim, Shepherdr's chat, tasks and artifacts, reviewer); they are not in this repo. Fixes to their installed copies are diffs in `patches/` ([`patches/README.md`](patches/README.md)). [`AGENTS.md`](AGENTS.md) has the rules for working here and the testing notes.

## Where to make changes

| Change | File |
| --- | --- |
| Layout, tile sizes, spacing | `layouts/omarchy.json` |
| Layout switches (spacing, frames, shown parts) | `options` in `layouts/omarchy.json` |
| Theme colors | `themes/*.json` |
| Theme wallpapers | `backgrounds/omarchy/<theme>/` |
| Next-wallpaper and full-screen keys | `mods/omarchy-bar/main.js` |
| Top bar: menu, sidebar toggle, space numbers, search, window buttons; narrow-window sizes | `mods/omarchy-bar/main.js` |
| Wallpaper picker | `mods/omarchy-backgrounds/main.js` |
| Theme picker | `mods/omarchy-themes/main.js` |
| Commit graph table, header, Manygit list | `mods/omarchy-changes/graph/graph.js` |
| Git commands, parsing, menus, dialogs | `mods/omarchy-changes/graph/git.js` |
| Settings state, persistence, machine actions | `mods/omarchy-settings/main.js` |
| Layout, theme, appearance, font pickers | `mods/omarchy-settings/look.js` |
| Layout and Terminal settings pages | `mods/omarchy-settings/options.js` |
| Settings buttons, rows, toggles, steppers | `mods/omarchy-settings/controls.js` |
| Usage endpoints, credentials, agent/provider routing | `mods/omarchy-ai-usage/providers.js` |
| Usage countdowns and quota-window timing | `mods/omarchy-ai-usage/time.js` |
| Usage display, refresh scheduling, cached results | `mods/omarchy-ai-usage/main.js` |
| Mod installation, updates, removal | `mods/omarchy-mod-manager/core.js` |
| Mod Manager text contrast and colors | `mods/omarchy-mod-manager/palette.js` |
| Mod Manager navigation and display | `mods/omarchy-mod-manager/main.js` |
| Changes view: diff, wrap, split, branches, commit | `mods/omarchy-changes/main.js` |
| Git switch row: Changes, Graph, Review, PRs | `mods/omarchy-changes/switch.js` |
| Tab strip, its panel buttons, running-tab and pane back/forward keys | `mods/omarchy-tabs/main.js` |
| Tab widths: compact tabs that shrink before the strip scrolls | `mods/omarchy-tabs/sizing.js` |
| Next or previous tab with a running agent | `mods/omarchy-tabs/jump.js` |
| The first agent opened in a space becomes its Assistant | `mods/omarchy-tabs/first-agent.js` |
| Pane back / forward history | `mods/omarchy-tabs/history.js` |
| Reopen closed tab: snapshot and reopen key | `mods/omarchy-tabs/main.js` |
| Reopen: agent resume commands | `mods/omarchy-tabs/reopen.js` |
| Reopen: process scan, exact pane tree restore | `mods/omarchy-tabs/reopen.py` |
| Keybindings list, sections, folding and the key editor | `mods/omarchy-keys/main.js` |
| Keybinding labels, types, folded runs and actions without a key | `mods/omarchy-keys/describe.js` |
| Changing keys: conflicts, switching off, undo | `mods/omarchy-keys/bind.js` |
| Key shown next to a palette entry | `mods/omarchy-palette/key-of.js` |
| Pane header, Chat \| Terminal switch | `mods/omarchy-pane/main.js` |
| Assistant tab opening in Terminal view | `mods/omarchy-pane/assistant.js` |
| Pane widths across the Chat \| Terminal swap | `mods/omarchy-pane/pane-size.py` |
| Windows install: what goes in it, key and settings merges | `scripts/win-pc/core.mjs` |
| Windows install: building the package, commands run on the Mac | `scripts/win-pc.mjs` |
| Windows install: stage checks, apply, rollback on the PC | `scripts/win-pc/remote.mjs` |
| Agents shown as Chat (one copy per mod, kept identical) | `mods/omarchy-agents/parked.js`, `mods/omarchy-spaces/parked.js`, `mods/omarchy-tabs/parked.js` |
| Ending agents whose chat pane closed | `mods/omarchy-agents/sweep.js` |
| Closing a space's last tab or pane without closing the space | `mods/omarchy-close/safe-close.js`, `mods/omarchy-close/main.js` |
| Asking omarchy-close to close (one copy per mod, kept identical) | `close.js` in `omarchy-agents`, `omarchy-palette`, `omarchy-pane`, `omarchy-tabs` |
| Folded rail scrolling and its edge fades (one copy per mod, kept identical) | `mods/omarchy-agents/scroll-rail.js`, `mods/omarchy-spaces/scroll-rail.js` |
| Spaces list and its hover close button | `mods/omarchy-spaces/main.js` |
| Agents list and its hover close button | `mods/omarchy-agents/main.js` |
| Sidebar footer and its height | `mods/omarchy-chrome/main.js` |
| Dictation: recording, whisper, paste, chat box | `mods/omarchy-voice/main.js`, `mods/omarchy-voice/voice.js` |
| Live dictation helper (macOS 26+) | `mods/omarchy-voice/live.swift` |
| Dictation bubble and where it sits | `mods/omarchy-voice-live/main.js`, `mods/omarchy-voice-live/spot.js` |
| Shared browser: open command, agent script, viewer | `mods/omarchy-browser/open.js`, `mods/omarchy-browser/ab`, `mods/omarchy-browser/view.sh` |
| Browser pane header: the page's error count and its popup, reload on save | `mods/omarchy-pane/viewer.js`, `mods/omarchy-pane/main.js`, `mods/omarchy-browser/page.mjs` |
| DevTools pane below the Browser pane, its button and key | `mods/omarchy-browser/devtools.mjs`, `mods/omarchy-pane/viewer.js`, `mods/omarchy-pane/main.js` |
| Theme switcher and its previews | `mods/omarchy-themes/main.js`, `mods/omarchy-themes/previews/` |
| A fix to an installed mod from another repo (Shepherdr, pr-flow, ...) | `patches/<owner>/<version>/<name>.patch`, and its row in `patches/README.md` |
| Patch status and apply | `scripts/patches.mjs` |

## Check changes

From the repo root, run `npm test`. Tests use Node's built-in runner with no installation step. Provider tests use fake login files and HTTP responses.

For a patch, run `node scripts/patches.mjs status --root <dir>` on a scratch copy of the install tree it targets: it should show as `missing` before you apply it there and `applied` after.

From the repo root, check each changed mod, for example:

```sh
herdr-app check mods/omarchy-settings
herdr-app check mods/omarchy-ai-usage
herdr-app check mods/omarchy-mod-manager
```

`check` loads the entry point, helper imports, and initial UI. It does not exercise later clicks or asynchronous states. When changing UI behavior, also exercise the affected picker, panel, or dialog in Herdr. Repo edits and installed copies under `~/.config/herdr-app` are separate unless explicitly linked.

## Layout switches

Settings > Layout draws whatever `options` in the shown layout declares, grouped by each option's `group` (our own field; Herdr ignores it). Choices are saved in `settings.json` under `layouts.<name>`, so copying the layout again keeps them. A default must not have a `set` entry: the layout as written is the default, and zooming a pane can still thicken its frame. Every id a `set` names must be a block of this layout: Herdr rejects the whole layout otherwise and shows `main` (`tests/settings-options.test.mjs` checks both).

## Changing keys

Herdr runs a bound key before a mod sees it. While a key is being changed, `omarchy-keys` therefore adds a `mod:omarchy-keys` section to `keys.json` that sends every bound key to the dialog, and removes it afterwards. A key is switched off by binding it to `terminal`, not by deleting it, as this repo's `keys.json` does with `ctrl-k`.
