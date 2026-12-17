import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

// options.js imports Herdr's modules, which Node does not have; these parts need none of them.
const source = (await readFile(new URL('../mods/omarchy-settings/options.js', import.meta.url), 'utf8')).replace(/^import .*$/gm, '');
const { ROOMY_TERMINALS, choose, grouped, stepped } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
const layout = JSON.parse(await readFile(new URL('../layouts/omarchy.json', import.meta.url), 'utf8'));

const ids = new Set();
(function walk(node) { ids.add(node.id); node.children?.forEach(walk); })(layout);

test('every layout option is well formed and patches blocks that exist', () => {
  for (const [key, o] of Object.entries(layout.options)) {
    assert.match(key, /^[a-z_][a-z0-9_]*$/);
    assert.ok(o.label && o.group && o.description, key);
    const values = o.kind === 'switch' ? ['on', 'off'] : o.choices.map((c) => c.value);
    assert.ok(o.kind === 'switch' ? typeof o.default === 'boolean' : values.includes(o.default), key);
    for (const [value, patch] of Object.entries(o.set)) {
      assert.ok(values.includes(value), `${key}: ${value}`);
      for (const id of Object.keys(patch)) assert.ok(ids.has(id), `${key}: no block ${id}`);
    }
    // The default leaves the layout as written, so a zoomed pane and saved clicks keep working.
    assert.ok(!(String(o.kind === 'switch' ? 'on' : o.default) in o.set), key);
  }
});

test('More room uses values the layout has', () => {
  for (const [key, value] of Object.entries(ROOMY_TERMINALS)) assert.ok(layout.options[key].choices.some((c) => c.value === value), key);
});

test('saves choices per layout and null goes back to the default', () => {
  const person = { zoom: 1, layouts: { main: { pane_gaps: '4' }, omarchy: { spacing: 'none' } } };
  choose(person, 'omarchy', { spacing: null, top_bar: false });
  assert.deepEqual(person, { zoom: 1, layouts: { main: { pane_gaps: '4' }, omarchy: { top_bar: false } } });
});

test('steps stay in range without rounding noise', () => {
  assert.equal(stepped(1, 0.05, 0.8, 2), 1.05);
  assert.equal(stepped(0.8, -0.05, 0.8, 2), 0.8);
});

test('groups options in file order', () => {
  assert.deepEqual(grouped(layout.options).map(([g]) => g), ['Space', 'Frames', 'Show']);
});
