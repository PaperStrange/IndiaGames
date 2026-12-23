import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bySize, chooseTextSize, currentTextSize, switchTextSize, TEXT_SIZES } from '../src/text-size.js';

test('the address names the text size, the first size is the default, and an unknown size stops at once', () => {
  assert.equal(chooseTextSize(''), 'usual');
  assert.equal(chooseTextSize('?lang=ja'), 'usual');
  for (const size of TEXT_SIZES) assert.equal(chooseTextSize(`?lang=ja&size=${size}`), size);
  assert.throws(() => chooseTextSize('?size=huge'), /Unknown text size "huge", expected one of usual, large/);
});

test('the switch goes through every size and back, and bySize follows it', () => {
  const layouts = { usual: { titleSize: 104 }, large: { titleSize: 150 } };
  for (const size of [...TEXT_SIZES, TEXT_SIZES[0]]) {
    assert.equal(currentTextSize(), size);
    assert.equal(bySize(layouts), layouts[size]);
    switchTextSize();
  }
});
