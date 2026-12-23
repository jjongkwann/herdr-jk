# AGENTS.md

How to work in this repo. [`README.md`](README.md) says what the layout does, [`DEVELOPMENT.md`](DEVELOPMENT.md) which file to change for each part, and [`RECIPE.md`](RECIPE.md) is the full brief for building it again.

## What the repo holds

- This is `jjongkwann/herdr-jk` (remote `origin`). It holds the `omarchy` layout (`layouts/omarchy.json`), its `omarchy-*` mods, `keys.json`, themes and wallpapers, and `patches/`: local fixes to installed mods it doesn't own, with `scripts/patches.mjs` to check and apply them ([`patches/README.md`](patches/README.md)).
- Other mods the layout places live in their own repos: `files-plus`, `pr-flow`, `herdr-sim`, Shepherdr's `chat`, `tasks`, `artifacts`, `task-*` and `new-menu-tasks`, and `reviewer`. `layouts/omarchy.json` naming mods that are not in this repo is intended. Don't copy those mods in, and don't remove them from the layout. Every mod it names must still be installed, though: Herdr leaves a layout that names a missing mod out of `layouts()` (Settings and the palette don't list it), and on its next start it shows `main` instead. When an owner deletes a mod, remove its blocks from the layout, as Shepherdr 3.1.27 did with `task-files` and `task-changes`. A fix to one of their installed copies goes in `patches/` as a diff, not as a copy of the mod.
- The repo started from `shafiqimtiaz/herdr-omarchy` (remote `upstream`), which is reference only: its push URL is disabled. Bring an upstream commit in with `git cherry-pick -x <sha>` so the upstream sha stays in the message. When it conflicts, keep this repo's behavior and fit the upstream feature into it. Never push to upstream or open pull requests there.
- Commit messages are English and follow the repo's style: `feat(omarchy-keys): ...`, `fix(omarchy-ai-usage): ...`.

## Checks

Run both before you call a change done:

```sh
npm test                          # node --test tests/*.mjs, no install step (scripts/patches.mjs too)
herdr-app check mods/<name>       # each mod you changed
```

`herdr-app check` loads the entry point, its helper imports and the first render. It does not run clicks or later asynchronous states. `herdr-app check mods/omarchy-keys` can fail with "interrupted" when the machine is busy (the render goes over the time limit); rerun it before blaming your change.

## The installed copy

- Herdr runs the copy in `~/.config/herdr-app`, which is separate from this repo. Edits here change nothing in the app until the changed files are copied there.
- Herdr rewrites the installed `layouts/omarchy.json` as the person works (sizes, open panels, the wallpaper). Never copy it back into the repo.
- The person installs this on this Mac and, with `scripts/win-pc.mjs`, on their Windows PC (win-pc). That package is built from this Mac's `~/.config/herdr-app`: `node scripts/win-pc.mjs stage` proves it on a scratch home on the PC, `apply` backs up what it changes and installs it, and `rollback` undoes an apply. A change reaches Windows only through a new stage and apply. In a Herdr task, run `stage` only: `apply` and `rollback` are the Assistant's. Shepherdr's machines sync also puts herdr-task and the role templates on win-pc, and the `windows-*` patches make them run there ([`patches/README.md`](patches/README.md#tasks-on-a-windows-machine)).
- In a Herdr task, don't copy files into `~/.config/herdr-app`, switch layouts or drive the Herdr window: the Assistant installs the change after the person accepts it.
- Saving a mod file in `~/.config/herdr-app` reloads every copy of that mod. Make all of a file's changes in one save.
- A fix to an installed mod this repo doesn't own (Shepherdr's mods, pr-flow, ...) is kept in `patches/` as a diff against the install root, with the owner's version it is for. An update overwrites the installed files: run `node scripts/patches.mjs status`, then apply the missing patches as [`patches/README.md`](patches/README.md) says. The 3.1.5 patches (mic with ffmpeg, the whisper model path, the macOS clipboard, ...) were dropped after the update to 3.1.34, which covers or replaces them, the 3.1.34 patches were ported to 3.1.41, those to 3.1.44, and those to 3.1.46 (`patches/shepherdr/3.1.46/`).
- In a Herdr task, build and test a patch on a scratch copy of the installed tree (`node scripts/patches.mjs status --root <scratch>`); the Assistant applies it to `~/.config/herdr-app`.

## Writing mod code

- Each folder under `mods/` is a mod that installs on its own. `main.js` is its entry point, and it imports only files in its own folder.
- Mods use `gpui-kit`, `gpui-base` and `herdr`. They also get `crypto` (`createHash`) and `os`; `os.platform()` returns `"macos"`, not `"darwin"`. `window()` is undefined under `herdr-app check`.
- `parked.js` has one copy each in `omarchy-agents`, `omarchy-spaces` and `omarchy-tabs`. Keep the three identical; `tests/parked.test.mjs` checks it.
- `omarchy-tabs/coordinator.js`, `dirs.js`, `live.js`, `spacelog.js` and `ui.js` are copies of Shepherdr's files in `~/.config/herdr-app/lib/` (`coordinator.js` with the `windows-coordinator` patch), and `omarchy-tabs/core/paths.js` and `core/spaces.js` of its files in `~/.config/herdr-app/core/` (coordinator.js imports them). From 3.1.46, `~/.config/herdr-app/bin/sync-shared` leaves them alone (omarchy-tabs isn't one of Shepherdr's mods, so `--check` prints a `note:` line for each and passes), and the installed copies are the ones this repo installs. Copy them again by hand from Shepherdr's `lib/` and `core/` when Shepherdr changes them (the daily upstream check flags the change), then install them with the update's other files ([`patches/README.md`](patches/README.md#after-the-update-to-shepherdr-3146)).
- Put logic that needs tests in a file with no `herdr` imports (for example `omarchy-pane/assistant.js`, `omarchy-tabs/jump.js`, `omarchy-tabs/history.js`), so `node --test` can import it.
- Shepherdr's installed mods in `~/.config/herdr-app/mods` are read-only references for the points where this repo meets them, such as the shared `chat.startreq` request, `coordinator.openreq`, and the chat's `data/chat-sendreq.json` with `chat.send`.

## Testing notes

- `tests/ai-usage.test.mjs` loads the mod's files through `Function()` with the herdr functions passed in. Its `mount(h)` gives a `cx` mock that keeps the 60-second tick and counts `notify()` calls.
- To test a mod's clicks without the live app, load its `main.js` against a fake herdr host and elements that record their children and handlers, as `tests/sidebar-close.test.mjs` does.
- To see a mod's render without touching the live app, copy `keys.json` and `mods/` into a scratch folder and run `HERDR_APP_HOME=<scratch> herdr-app check <mod> --print-spec`. `keys()` drops keys whose mod is not in that home.
- `herdr-app check mods/omarchy-chrome` renders only the header, since it gets no props. To check the footer, check a scratch copy whose `main.js` makes `props()` return `{ footer: true }`.
