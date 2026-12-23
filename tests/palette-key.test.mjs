import assert from 'node:assert/strict';
import { test } from 'node:test';
import { keyOf } from '../mods/omarchy-palette/key-of.js';

const k = (section, keys, action) => ({ section, keys, action });
const bound = [
  k('global', 'alt-up', 'agent.prev'), k('global', 'ctrl-w', 'tab.close'), k('global', 'ctrl-shift-n', 'space.new'),
  k('layout:omarchy', 'alt-up', 'space.prev'), k('layout:omarchy', 'alt-shift-up', 'agent.prev'), k('layout:omarchy', 'ctrl-shift-w', 'omarchy-close.tab'),
  k('terminal', 'ctrl-shift-c', 'terminal.copy'),
];
const key = (name, args = {}, layout = 'omarchy') => keyOf({ name, args }, bound, layout);

test('shows the key that works in this layout, not one the layout uses for something else', () => {
  assert.equal(key('agent.prev'), 'alt-shift-up');
  assert.equal(key('agent.prev', {}, 'main'), 'alt-up');
  assert.equal(key('space.prev'), 'alt-up');
});

test('finds the layout\'s own version of a command, terminal keys and shared keys', () => {
  assert.equal(key('tab.close'), 'ctrl-shift-w');
  assert.equal(key('terminal.copy'), 'ctrl-shift-c');
  assert.equal(key('space.new'), 'ctrl-shift-n');
  assert.equal(key('space.close'), null);
});
