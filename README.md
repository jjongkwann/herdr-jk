<div align="center">

# herdr-jk

**A personal [Herdr](https://herdr.dev) layout and mods, styled after the [Omarchy](https://github.com/basecamp/omarchy) desktop.**

[What differs from upstream](#what-differs-from-upstream) · [Install](#install) · [Voice dictation](#voice-dictation) · [Keys](#keys) · [What is inside](#what-is-inside) · [Development](#development)

![Omarchy layout in Herdr](preview.png)

</div>

This is [jjongkwann/herdr-jk](https://github.com/jjongkwann/herdr-jk). It started as a copy of [shafiqimtiaz/herdr-omarchy](https://github.com/shafiqimtiaz/herdr-omarchy), Shafiq Imtiaz's Omarchy layout for Herdr, and has since grown its own features for one person's Mac. The look, the themes and the wallpapers come from [Omarchy](https://github.com/basecamp/omarchy) by Basecamp (MIT, see [`LICENSE-omarchy`](LICENSE-omarchy)).

The repo holds the `omarchy` layout and its `omarchy-*` mods, plus `patches/`, the local fixes to installed mods it doesn't own. Terminals and coding agents sit in rounded, see-through tiles over a wallpaper. The sidebar shows which spaces and agents are busy, the top bar shows how much AI quota is left, and a side panel holds your files, Git changes, the commit graph, pull requests and Shepherdr's tasks. From upstream it keeps Omarchy's themes, wallpapers and theme switcher, the restyled palette, Settings and mod manager, and `ctrl-alt-shift-t` to reopen a closed tab in place.

## What differs from upstream

- **Chat | Terminal switch.** With [Shepherdr](https://github.com/eliasstravik/shepherdr)'s chat mod installed, Claude Code and Codex pane headers get a Chat | Terminal switch; `super-ctrl-c` switches the focused pane. A chat pane shows its agent's name, folder and status, and the sidebar and tab strip still count an agent while it is shown as Chat. Pane widths stay the same across the switch. A space's Assistant tab opens in Terminal view: once it has been on screen for two seconds, an Assistant chat with no agent yet starts its agent and the header shows that agent's terminal.
- **Voice dictation.** `super-ctrl-v` dictates into the focused terminal or Shepherdr chat box, typing the words while you speak. See [Voice dictation](#voice-dictation).
- **One shared browser (`omarchy-browser`), off for now.** It runs agent-browser's Chrome for Testing, so until Herdr ships a browser of its own the layout doesn't mount it, the tab strip's Browser button, the Browser pane's tools and `super-ctrl-i` are off, and a task's Browser view is gone from the Tasks panel; agents use Firefox Developer Edition through the `firefox-agent` MCP tools instead. When on: agents drive one persistent browser with the mod's `ab` script, and the tab strip's Browser button opens it as a split to the right of the focused pane. It runs on herdr-app's own task browser (session `herdr-omarchy`, profile `~/.herdr/browser/omarchy`), so sign-ins persist. It needs agent-browser and herdr-app's browser viewer; without them the button says what is missing. While the Browser pane is on screen, its header shows how many errors the page has had since it loaded (console errors, uncaught exceptions, failed loads, as DevTools counts them); a click lists the latest ones. When the page is local (`localhost`, `127.0.0.1`, `*.localhost`, a file), saving a page file (HTML, CSS, JS/TS, JSON, SVG, images, Markdown) in the space's folder reloads it; the header's **On save** button turns that off for the pane. The header's **DevTools** button, or `super-ctrl-i`, opens Chrome's DevTools for the page in a pane below the Browser pane (in a second browser session, so it never mixes with the agents' browser); press it again to close it. While DevTools is open, a breakpoint stops the agents' page too.
- **Wallpaper picker.** `super-ctrl-b` picks any wallpaper from any theme. Picking a theme with `super-ctrl-t` brings that theme's first wallpaper, and `super-ctrl-w` cycles the current theme's wallpapers.
- **See-through panes.** Terminals draw at 86% opacity over the wallpaper with 1.12 line height, tiles and panes have a 12px radius and a 1px frame (2px on the focused pane), and the gaps are 8px.
- **What needs you stands out.** An agent at work shows its task on a second line, and one waiting on you gets a tinted row with a `Needs you` badge. While the sidebar is open, the top bar names the current space and adds a button that jumps to the next space waiting on you; the folded rail brings the space numbers back.
- **AI usage always shows Claude, Codex and Antigravity**, in that order, when this machine has their login; agents in the focused tab follow them. Each provider shows a bar and a percent for its first two limits, then the time until the more used limit resets. In a narrow window the resets hide first, then the second bars. Antigravity's quota comes from `agy usage --json` on the machine its pane runs on, and its two bars are the 5-hour and weekly limits of the model group `agy` is set to. On macOS, Claude's login is read from the Keychain, where Claude Code keeps it fresh.
- **One Git button.** Changes, the commit graph, Review and PRs share one side-panel view with a switch row at the top, so the tab strip has a single Git button.
- **Pane back / forward.** `super-ctrl-left` and `super-ctrl-right` go back and forward through the panes you focused, across tabs and spaces, like a browser's history.
- **Keys for macOS.** Spaces, agents and full screen use `super` (⌘) keys, since Ctrl+1…9 switch desktops on macOS. See [Keys](#keys).
- **Buttons for other mods.** The tab strip shows Simulator, Tasks and Artifacts buttons (and Browser, off for now) only when the mod behind each one is installed. The Files panel uses files-plus.

### Brought in from upstream

These upstream features were merged by the recent tasks and fitted to the changes above:

- **Keybinding groups.** `super-k` lists every key in plain English, grouped by type (Spaces, Tabs, Panes, Agents, Terminal, Git, Dialogs, Look, App). Numbered runs like `alt-1` … `alt-9` fold into one row, a click on a heading folds it, and the fold is remembered.
- **Sidebar close buttons.** Hover a space or an agent to close it with its ×. One with an agent working or waiting on you asks for a second click within 3 seconds.
- **Compact footer.** Settings, Keybindings, Mods and Add machine sit in one 40px row with short labels (full names in tooltips); the folded rail keeps a stack of four.
- **Running-tab keys.** `super-shift-left` and `super-shift-right` jump to the previous or next tab with a working or blocked agent, or to the plain previous or next tab when none has one.
- **Spaces stay where you put them.** Drag a row to reorder; the sidebar never moves a space for its agents' activity (the agents list shows that). A worktree's space sits under its main checkout's.
- **The first agent is the Assistant.** The first Claude Code or Codex opened in a project folder of a space with no Assistant, from the + menu or typed in a terminal, becomes that space's Assistant. An agent in the home folder, one that already has a conversation, a resumed one, or a second agent stays as it is. Shepherdr's `coordinator.auto` set to false turns this off.
- **Resizable sidebar lists.** Drag the gap between spaces and agents to give one more room; each stays at least 90px tall.
- **Agent × at the row's end.** A hovered agent row shows its × at the right end, after the status dot, as a space row does.
- **AI usage fixes.** Claude profile names from `settings.json`'s `claude_labels` are found again, the bar keeps redrawing while a quota request is slow, and each provider has at most one request in flight.
- **Compact tabs.** Tabs share the strip's width and shrink from 190px toward 84px before the strip scrolls. The active tab keeps a little more room for its ×, a narrow tab drops its icons, and the status word is in the tab's tooltip; the dot and spinner stay.
- **Draggable top bar.** Drag any empty part of the top bar, the AI usage block included, to move the window. A click on the usage meters still opens their popup, and the space numbers and buttons still take their clicks.
- **Top bar controls on the left.** The sidebar toggle and search sit beside the space numbers. In a window under 1024px wide the space numbers fold into the current space's badge and the right end keeps only the window buttons, so the AI usage gets more room. Upstream's narrow AI usage (percents only, no bars) and its new top bar widths were left out: the capsules here keep their two bars and hide the resets first.
- **Closing the last tab keeps the space.** Closing a space's last tab or pane from the tab strip, a pane header, the agents list, the palette, `super-w`, `ctrl-shift-w` or `ctrl-shift-x` first opens a shell in its latest folder, so the space stays open. Close space still removes it. Typing `exit`, a terminal ended from outside Herdr, an agent shown as Chat ending by itself, the Close buttons inside a Shepherdr chat and Close in a tab's or pane's right-click menu (Herdr's own menu) still close the space.
- **Settings labels stay on one line.** Settings' buttons and steppers never wrap their labels, and a long font name is cut short and shown whole on hover.
- **Edge fades on the folded rail.** On the folded sidebar, the spaces and agents lists scroll with the wheel and fade at an edge that has more beyond it, instead of showing a scroll bar.
- **Antigravity's live quota.** The AI usage bar asks `agy usage --json` (a status call that spends no tokens) on the machine the pane runs on, every 5 minutes like the other providers, instead of the file the agy statusline last saved. The model group `agy` is set to comes first, and the other group's limits are in the popup.
- **A lighter font picker.** Settings > Look's font list draws the first 40 matches instead of 200; typing narrows it.
- **Layout and Terminal settings.** Settings > Layout sets the gaps, bar heights, terminal padding, borders and corners, and which parts show (top bar, AI usage, tabs, the sidebar and its lists and buttons); **More room** makes gaps, bars and frames smaller at once, and Reset puts every switch back. The layout as written stays the default: 8px gaps, 1px frames and 12px rounded corners. Settings > Terminal sets line height, letter spacing, scroll speed, minimum contrast, ligatures, the scrollbar, copy on select and whether programs may copy. Shortcuts, under the pages in Settings' list, opens the Keybindings list.
- **A shortcut editor.** Click a key in the Keybindings list (`super-k`) to change it or switch it off: press the new keys, then Save or Enter. It warns when the key is already taken, when terminal programs use it, or when the desktop may take a Super key, and Undo last change reverts the last 50 changes one by one. Actions with no key are listed under Without a key, with "Add a key". A numbered run like `alt-1…9` opens into single rows when clicked. The command palette shows the key that works in this layout next to each entry.
- **Terminal IDs on hover.** Agent rows, sub-agent rows and tabs show their terminal IDs (`t7`, or `vps/t7` on another machine) in their tooltips. An agent row on another machine still names the machine.

### Mods it expects

`layouts/omarchy.json` also places mods that live in their own repos. Install them alongside this one:

| Mod | Where it comes from | What it does here |
| --- | --- | --- |
| `files-plus` | [jjongkwann/herdr-files-plus](https://github.com/jjongkwann/herdr-files-plus) | The Files panel |
| `pr-flow` | [jjongkwann/herdr-pr-flow](https://github.com/jjongkwann/herdr-pr-flow) | PRs in the Git panel; `super-shift-r` refreshes it |
| `herdr-sim` | [jjongkwann/herdr-sim](https://github.com/jjongkwann/herdr-sim) | The Simulator panel |
| `chat`, `tasks`, `artifacts`, `task-*`, `new-menu-tasks` | [Shepherdr](https://github.com/eliasstravik/shepherdr) | Chat panes and the Chat \| Terminal switch, the Tasks and Artifacts panels, and the tab strip's `+` menu |
| `reviewer` | Vytas Gavelis's review mod (MIT) | Review in the Git panel |

Fixes made to the installed copies of these mods (pr-flow's place, agy workers in Shepherdr's tasks, workers sent to Firefox while the task browser is off) are kept in [`patches/`](patches/README.md), so they can be applied again after an update.

## Install

Ask your agent in Herdr:

```text
Read ~/.config/herdr-app/AGENTS.md, then add the layout from github.com/jjongkwann/herdr-jk.
```

The agent copies the layout, mods, themes and wallpapers into `~/.config/herdr-app`. Your own layout stays; pick a layout in Settings › Look. Add the [mods it expects](#mods-it-expects) the same way.

> [!NOTE]
> Some mods use the network or run programs:
> - `omarchy-ai-usage` reads the local login files of your AI agents (Claude, Codex, Copilot, OpenCode and Pi) and, on macOS, Claude Code's Keychain entry with `security`. It uses the tokens to get your usage from each provider's API. For Antigravity it runs `agy usage --json` through a login shell (`bash -lc`; on Windows, `agy` itself), on the machine the pane runs on, and reads `agy`'s `settings.json` there for the selected model.
> - `omarchy-spaces`, `omarchy-files` and `omarchy-changes` run `git` in your folders. The commit graph in `omarchy-changes` also runs `find` to look for repos in a folder that is not one.
> - `omarchy-tabs` and `omarchy-pane` run `python3` to read and restore pane trees and sizes.
> - `omarchy-voice` records the microphone. It builds its live helper with `swiftc`, and runs `whisper-cli`, `ffmpeg`, `hc` and `osascript` (to save and restore the clipboard). Everything stays on this computer.
> - `omarchy-browser` runs herdr-app's `bin/herdr-browser` and its viewer. `omarchy-pane` runs `node` (`omarchy-browser/page.mjs`) every 4 seconds while the Browser pane is on screen, to read the page's errors from Chrome's local debugging port, and to reload a local page when a file in the space's folder is saved. Its DevTools pane runs `node` (`omarchy-browser/devtools.mjs`) with herdr-app's viewer on a second session, `herdr-omarchy-devtools` (profile `~/.herdr/browser/omarchy-devtools`), closed again when the pane closes.
> - `omarchy-mod-manager` searches GitHub for mods. It runs `git` and `gh` to download and install them.

### On a Windows PC

`scripts/win-pc.mjs` copies this Mac's whole setup to a Windows PC reached as `win-pc` (`ssh` and `hc`). Run it on the Mac:

```sh
node scripts/win-pc.mjs stage              # builds the package and checks it on a scratch home on the PC
node scripts/win-pc.mjs apply --dry-run    # lists every change apply would make
node scripts/win-pc.mjs apply              # backs up what it changes, then installs
node scripts/win-pc.mjs rollback           # undoes the last apply from its backup
```

- It installs the mods, Shepherdr's `lib`, `core` and `bin`, the themes and wallpapers, the layout, the keys and look settings, and the D2KodingLigature Nerd Font for the signed-in user. Windows' other keys and settings stay.
- Voice dictation, the Simulator and the browser panel stay on the Mac, so the Windows layout has no mic or Simulator.
- Shepherdr's `herdr-task`, `herdr-artifact` and `herdr-secret` are Python scripts, which Windows can't start by name. Each gets a small `.exe` beside it that runs the script.
- Windows keeps many `super` keys for itself (Win+K, Win+W, Win+Up, …), and they never reach Herdr. `stage` lists each one with the key to press instead.
- After `apply`, show the layout with `herdr-app do layout.switch --name omarchy` on the PC.

## Voice dictation

`super-ctrl-v`, or the mic in the top bar, starts dictation; press it again to stop. The mic shows the recording time.

- **Live mode** (macOS 26 or later, where `mods/omarchy-voice/live.swift` builds with `swiftc`): Apple's on-device dictation model types the words into the focused terminal while you say them, in the language macOS dictation is set to. When you stop, whisper.cpp writes the whole recording down and its text replaces what was typed; whisper also catches English words inside Korean speech. Control characters are never typed (they become spaces), so a line end in the text can't press Enter. A small bubble above the input line shows a mic and the language while it listens, and a loader while whisper writes.
- **Into a Shepherdr chat.** With a chat pane focused, the words go into the chat's input box after any draft already there, and whisper's text replaces them when you stop.
- **Without the live helper**, ffmpeg records, whisper.cpp writes the recording down when you stop, and the text is pasted into the focused terminal without Enter. The clipboard then gets back what it held before.

It needs whisper.cpp (`brew install whisper-cpp`) and a whisper model in `~/.config/herdr-app/data/whisper` (`ggml-large-v3-turbo-q5_0.bin` is picked first), and Herdr must be allowed to use the microphone. Live mode also needs the dictation language's on-device model; the path without it needs ffmpeg (`brew install ffmpeg`). A recording stops at 5 minutes. To help whisper with names and terms, list them one per line in `~/.config/herdr-app/data/omarchy-voice/words.txt`; the words on the terminal's screen are added to them.

> [!TIP]
> A one-key start: a [Karabiner-Elements](https://karabiner-elements.pqrs.org) rule can send `super-ctrl-v` (⌘⌃V) when Right Control is tapped alone with Herdr in front. This is setup on your own Mac, not part of the repo. The rule's shape:
>
> ```json
> {
>   "description": "Herdr: right_control alone -> cmd+ctrl+v (voice dictation)",
>   "manipulators": [{
>     "type": "basic",
>     "from": { "key_code": "right_control", "modifiers": { "optional": ["any"] } },
>     "to": [{ "key_code": "right_control" }],
>     "to_if_alone": [{ "key_code": "v", "modifiers": ["left_command", "left_control"] }],
>     "conditions": [{ "type": "frontmost_application_if", "bundle_identifiers": ["^dev\\.herdr\\.app$"] }]
>   }]
> }
> ```

## Keys

These are the keys in [`keys.json`](keys.json). They work only in the Omarchy layout. `super` is ⌘ on macOS. `super-k` lists every key.

`keys.json` also has a `terminal` section with `ctrl-k` → `terminal`, so Ctrl+K stays delete-to-end-of-line in every terminal. `shepherdr update` may add `ctrl-k` (Jump) back to the `global` section, and a `terminal` entry wins over a `global` one.

| Key | Action |
| --- | --- |
| `alt-1` … `alt-9` | Go to tab 1 to 9 |
| `super-alt-1` … `super-alt-9` | Go to space 1 to 9 |
| `alt-left` / `alt-right` | Previous / next tab |
| `super-shift-left` / `super-shift-right` | Previous / next tab with a working or blocked agent; the plain previous / next tab when none has one |
| `alt-up` / `alt-down` or `super-up` / `super-down` | Previous / next space |
| `super-shift-up` / `super-shift-down` | Previous / next agent, in the sidebar's order |
| `super-ctrl-left` / `super-ctrl-right` | Back / forward through the panes you focused |
| `alt-enter` / `alt-shift-enter` | Split the pane right / down |
| `super-return` | New terminal |
| `ctrl-alt-shift-t` | Reopen the last closed tab |
| `super-w` or `ctrl-shift-x` | Close the pane; a space's last pane leaves a fresh shell, so the space stays |
| `ctrl-shift-w` | Close the tab; a space's last tab leaves a fresh shell, so the space stays |
| `super-f` | Zoom the pane |
| `super-ctrl-c` | Switch the focused pane between Chat and Terminal |
| `super-c` / `super-v` | Copy / paste |
| `super-ctrl-v` | Start or stop voice dictation |
| `super-shift-r` | Refresh pull requests (pr-flow) |
| `super-alt-space` or `ctrl-shift-p` | Open the command palette |
| `super-shift-space` | Show or hide the top bar |
| `super-ctrl-f` | Enter or leave full screen |
| `super-k` | Show every key binding |
| `super-ctrl-t` or `super-ctrl-shift-space` | Pick a theme |
| `super-ctrl-b` | Pick a wallpaper, from any theme |
| `super-ctrl-w` or `super-ctrl-space` | Change to the theme's next wallpaper |
| `ctrl-,` | Open Settings |
| `ctrl-shift-m` | Open the mod manager |

Moving between panes is Herdr's own default, `super-alt` arrows; this repo doesn't bind it.

To change a key, open the Keybindings list (`super-k`), click the key and press the new one. It says what else already uses the key, and Undo last change puts the old key back. The change is written to `~/.config/herdr-app/keys.json`.

## What is inside

The repo has the same structure as a Herdr home folder:

| Path | Contents |
| --- | --- |
| `layouts/omarchy.json` | The layout: tile tree, sizes and spacing |
| `mods/` | One folder for each `omarchy-*` mod. Each mod installs on its own. |
| `themes/` | The Omarchy color themes, plus Dracula |
| `backgrounds/omarchy/` | The wallpapers of each theme |
| `keys.json` | The layout keys, and Ctrl+K left to terminals |
| `tests/` | Node tests for the mods' logic |
| `patches/` | Local fixes to installed mods this repo doesn't own, as diffs, with the version each is for ([`patches/README.md`](patches/README.md)) |
| `scripts/patches.mjs` | Shows which patches an install has (`status`) and applies the missing ones (`apply`) |
| `RECIPE.md` | The full brief. An agent can build the layout again from it. |

## Development

Run the tests from the repo root. They use the Node test runner and need no install step:

```sh
npm test
```

Check each mod that you change:

```sh
herdr-app check mods/omarchy-settings
```

[`DEVELOPMENT.md`](DEVELOPMENT.md) shows which file to change for each part of the layout, and [`AGENTS.md`](AGENTS.md) says how to work in this repo.

After `shepherdr update` or reinstalling a mod, check the local patches:

```sh
node scripts/patches.mjs status     # ~/.config/herdr-app; --root <dir> for another
node scripts/patches.mjs apply      # applies the missing ones that apply cleanly
```

> [!TIP]
> Your edits in this repo do not change the copy in `~/.config/herdr-app`. Copy the changed files there to see them in Herdr.

## Credits

- [Omarchy](https://github.com/basecamp/omarchy) by Basecamp: the look, themes, wallpapers and theme previews (MIT, [`LICENSE-omarchy`](LICENSE-omarchy)).
- [Dracula](https://draculatheme.com): the Dracula theme's colors and wallpapers (MIT, [`LICENSE-dracula`](LICENSE-dracula)).
- [shafiqimtiaz/herdr-omarchy](https://github.com/shafiqimtiaz/herdr-omarchy): the layout this repo started from.
- The Chat | Terminal switch and `parked.js` are adapted from [Shepherdr](https://github.com/eliasstravik/shepherdr) (MIT), and `omarchy-voice` follows the dictation flow of Shepherdr's chat mod.
- `omarchy-tabs` is based on RofieSagara/herdr-auto-tabs (Apache-2.0), the commit graph on rabeeh-ta/herdr-git-graph (MIT), and the file icons are Charmed icons. Each mod's `NOTICE` or license file has the details.
