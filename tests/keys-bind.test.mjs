import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GUARD, bind, changes, chord, guarded, holder, normal, refuse, revert, unbind, unguarded, warnings } from '../mods/omarchy-keys/bind.js';

const file = () => ({
  global: { 'alt-left': 'pane.go:left', 'ctrl-shift-t': 'tab.new' },
  terminal: { 'ctrl-left': 'send:\u001bb' },
  'layout:omarchy': { 'alt-left': 'tab.prev', 'super-k': 'terminal', f2: 'omarchy-dialog.rename-tab' },
});

test('writes a key event the way keys.json spells it', () => {
  assert.equal(chord({ key: 't', modifiers: { control: true, shift: true } }, 'linux'), 'ctrl-shift-t');
  assert.equal(chord({ key: 'k', modifiers: { platform: true } }, 'linux'), 'super-k');
  assert.equal(chord({ key: 'k', modifiers: { platform: true } }, 'macos'), 'cmd-k');
  assert.equal(chord({ key: 'shift', modifiers: { shift: true } }, 'linux'), null);
  assert.equal(normal('shift-ctrl-T'), 'ctrl-shift-t');
  assert.equal(normal('ctrl--'), 'ctrl--');
});

test('refuses keys that type and the reset key', () => {
  assert.ok(refuse('a'));
  assert.ok(refuse('shift-a'));
  assert.ok(refuse('ctrl-alt-shift-escape'));
  for (const ok of ['f2', 'shift-f5', 'alt-a', 'ctrl-shift-t']) assert.equal(refuse(ok), null);
});

test('finds who holds a key; a switched-off key is free', () => {
  assert.equal(holder(file(), 'omarchy', 'alt-left').action, 'tab.prev');
  assert.equal(holder(file(), 'main', 'alt-left').action, 'pane.go:left');
  assert.equal(holder(file(), 'omarchy', 'super-k'), null);
  assert.equal(holder(file(), 'omarchy', 'alt-q'), null);
});

test('warns about a taken key and one programs need', () => {
  assert.match(warnings(file(), 'omarchy', 'alt-left', (a) => a)[0], /tab\.prev/);
  assert.equal(warnings(file(), 'omarchy', 'ctrl-c', (a) => a).length, 1);
  assert.deepEqual(warnings(file(), 'omarchy', 'alt-q', (a) => a), []);
});

test('moves a shortcut and switches the old key off, so an update does not bring it back', () => {
  const next = bind(file(), 'omarchy', 'layout:omarchy', 'omarchy-dialog.rename-tab', 'alt-r', 'f2');
  assert.equal(next['layout:omarchy']['alt-r'], 'omarchy-dialog.rename-tab');
  assert.equal(next['layout:omarchy'].f2, 'terminal');
});

test('a new key also wins over a more specific section that has it', () => {
  const next = bind(file(), 'omarchy', 'global', 'tab.new', 'alt-left');
  assert.equal(holder(next, 'omarchy', 'alt-left').action, 'tab.new');
  assert.equal(holder(bind(file(), 'omarchy', 'layout:omarchy', 'tab.new', 'ctrl-left'), 'omarchy', 'ctrl-left').action, 'tab.new');
});

test('moving a key to itself keeps it', () => {
  assert.equal(bind(file(), 'omarchy', 'layout:omarchy', 'x', 'f2', 'f2')['layout:omarchy'].f2, 'x');
});

test('undo restores changed, added and switched-off keys, and leaves the input alone', () => {
  const before = file();
  for (const after of [bind(before, 'omarchy', 'layout:omarchy', 'tab.new', 'ctrl-left', 'f2'), unbind(before, 'global', 'ctrl-shift-t')])
    assert.deepEqual(revert(after, changes(before, after)), file());
  assert.deepEqual(before, file());
});

test('while editing, every bound key goes to the editor; afterwards the file is as it was', () => {
  const on = guarded(file());
  assert.equal(on[GUARD]['ctrl-shift-t'], 'omarchy-keys.press:ctrl-shift-t');
  assert.equal(on[GUARD]['super-k'], 'omarchy-keys.press:super-k');
  assert.deepEqual(guarded(on), on);
  assert.deepEqual(unguarded(on), file());
});
