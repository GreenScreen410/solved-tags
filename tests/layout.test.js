import assert from 'node:assert/strict';
import test from 'node:test';
import { parseHTML } from 'linkedom';
import { findContributionLayout } from '../src/entrypoints/content/layout.js';
import { showPagePreview } from '../src/entrypoints/content/ui/pagePreview.js';

function contributionPage(content) {
  const { document } = parseHTML(`
    <main><div><div>
      <div aria-hidden="true">Contributions</div>
      <div><div><div><h1>Contributions</h1></div></div></div>
      <div class="chakra-stack" id="stack">
        <div id="toolbar"><div>
          <button aria-pressed="false">Comments</button>
          <div class="chakra-stack" id="controls">
            <div data-part="root"><select><option value="scoring"></option></select></div>
            <div data-part="root" id="sort">
              <select><option value="recent"></option></select>
              <div><button data-part="trigger">Latest</button></div>
            </div>
          </div>
        </div></div>
        ${content}
      </div>
    </div></div></main>`);
  return document.querySelector('main');
}

const rows = `<div id="list">
  <div><a href="https://solved.ac/en/p/1000/contributions">A</a></div>
  <div><a href="https://solved.ac/en/p/1001/contributions">B</a></div>
</div>`;

test('finds the full toolbar and list across nested headers and extra wrappers', () => {
  const main = contributionPage(rows);
  main.querySelector('#stack').removeAttribute('class');
  main.querySelector('#toolbar > div').className = 'chakra-stack';
  const layout = findContributionLayout(main);
  for (const id of ['stack', 'toolbar', 'controls', 'sort']) {
    assert.equal(layout[id], main.querySelector('#' + id));
  }
  assert.equal(layout.template, main.querySelector('#sort button'));
  assert.equal(layout.toolbar.nextElementSibling.id, 'list');
});

test('waits for initial placeholders and accepts an empty result', () => {
  const main = contributionPage('<div><div class="chakra-skeleton"></div></div>');
  assert.equal(findContributionLayout(main), undefined);
  main.querySelector('#stack').lastElementChild.textContent = 'No contributions';
  assert.equal(findContributionLayout(main).toolbar.id, 'toolbar');
});

test('does not attach when the page is locked or a filter is missing', () => {
  assert.equal(findContributionLayout(null), undefined);
  const main = contributionPage(rows);
  main.querySelector('select').remove();
  assert.equal(findContributionLayout(main), undefined);
  main.innerHTML = '<a href="/en/login">Sign in</a>';
  assert.equal(findContributionLayout(main), undefined);
});

test('preview follows the selected order and restores the native rows', () => {
  const main = contributionPage(rows);
  const { stack } = findContributionLayout(main);
  const [a, b] = main.querySelector('#list').children;
  a.style.order = '5';
  const restore = showPagePreview(stack, ['1001', '1000']);
  assert.equal(a.style.order, '2');
  assert.equal(b.style.order, '0');
  restore();
  assert.equal(a.style.order, '5');
  assert.equal(main.querySelector('[data-solved-tags-preview-row]'), null);
});
