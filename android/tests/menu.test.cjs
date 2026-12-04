/* Android-only menu injection: native checks must remain reachable before story returns. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, '../web/menu.js'), 'utf8');
for (const [lang, label] of [['ru', 'Проверить обновления'], ['en', 'Check for updates'], ['th', 'ตรวจสอบอัปเดต']]) {
  for (const id of ['controls-row', 'menu']) {
    const children = [];
    const container = { append: item => children.push(item) };
    const document = {
      documentElement: { lang }, currentScript: { src: 'https://reader.test/site/app/menu.js' },
      getElementById: name => name === id ? container : null,
      createElement: () => ({}),
      addEventListener: (_, handler) => handler(),
    };
    // The yard-specific early return must not hide the update action.
    vm.runInNewContext(source, { document, URL, location: { pathname: '/site/yard.html' } });
    assert.equal(children.length, 1);
    assert.equal(children[0].textContent, label);
    assert.equal(children[0].href, 'https://github.com/Quadrobic/Quadrobic.github.io/releases/latest');
  }
}
console.log('PASS: localized manual update links in reader/game menus, including story pages.');
