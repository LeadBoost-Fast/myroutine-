// node --test tests/*.test.cjs. Проверяет plan.json и shifts.json перед публикацией.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const plan = JSON.parse(read('plan.json'));

test('у каждого приёма есть время и блюдо', () => {
  const ids = new Set(plan.meals.map(m => m.id));
  assert.ok(plan.mealTimes.E);
  for (const list of Object.values(plan.mealTimes)) for (const [t, id] of list) {
    assert.match(t, /^\d\d:\d\d$/);
    assert.ok(ids.has(id), id);
  }
  for (const m of plan.meals) for (const p of m.products) {
    assert.ok(p.name && p.portion && p.price >= 0 && p.protein >= 0, m.id);
  }
});
test('id покупок не повторяются, цены заданы', () => {
  assert.equal(new Set(plan.shop.map(x => x.id)).size, plan.shop.length);
  for (const x of plan.shop) assert.ok(x.k > 0 && x.price > 0, x.id);
});
test('запасы: продукты меню и замены связаны с покупками', () => {
  const all = plan.shop.concat(plan.subs), item = new Map(all.map(x => [x.id, x]));
  assert.equal(item.size, all.length);
  for (const x of all) {
    assert.ok(['г', 'мл', 'шт', 'банка'].includes(x.u), x.id);
    assert.ok(x.pack > 0 && x.step > 0 && x.inq > 0 && x.ask && x.unit, x.id);
  }
  for (const m of plan.meals) for (const p of m.products) {
    assert.ok(p.use.length, p.name);
    for (const y of p.use) assert.ok(item.has(y.id) && y.q > 0, p.name);
    if (p.sw) assert.ok(plan.swaps[p.sw], p.name);
    const n = /(\d+) (г|мл|шт)$/.exec(p.portion);
    if (n) assert.equal(p.use.reduce((a, y) => a + y.q, 0), +n[1], `${p.name}: порция и use расходятся`);
  }
  for (const [id, w] of Object.entries(plan.swaps)) {
    assert.ok(w.q > 0 && w.to.length, id);
    for (const o of w.to) assert.ok(item.has(o.id) && o.q > 0 && o.protein >= 0, id);
  }
});
test('программа зала полная', () => {
  for (const c of plan.gym.rotation) assert.ok(plan.gym.workouts[c].ex.length, c);
});
test('в плане нет калорий и личных данных', () => {
  assert.doesNotMatch(read('plan.json'), /калори|ккал|целевой вес|\+7\d|\b8 ?7\d\d/i);
});
test('смены: только количества', () => {
  for (const [k, x] of Object.entries(JSON.parse(read('shifts.json')))) {
    assert.match(k, /^\d{4}-\d\d-\d\d$/);
    if (x.del) { assert.ok(x.del === true && x.rev > 0 && !x.items); continue; }
    assert.ok(x.rev > 0 && x.items.every(i => ['vit', 'in', 'b', 'bx', 'zb', 'el'].includes(i.t) && i.q >= 0));
  }
});
test('в открытых файлах нет личных данных', () => {
  const page = read('index.html');
  assert.doesNotMatch(page, /WKG|ORD_NAME|WPRE|amt:\d{4,}|base:\d|dad-debt/);
  assert.doesNotMatch(read('plan.json'), /возраст|\d+ лет|долг|курса/i);
});

test('покупки: каждая вещь привязана к этапу и шагу', () => {
  const { items, steps, order } = plan.purchases;
  assert.equal(new Set(items.map(x => x.id)).size, items.length);
  for (const x of items) {
    assert.ok(x.price > 0 && x.name && x.stage && /^\d{4}-\d\d-\d\d$/.test(x.when), x.id);
    assert.ok(steps[x.step - 1], x.id + ': нет шага');
    assert.match(x.url, /^https:\/\//);
  }
  steps.forEach((s, i) => assert.ok(s.stage || items.some(x => x.step === i + 1), s.name));
  assert.ok(order.length);
});
test('сцена сетапа: все картинки на месте', () => {
  const js = read('setup/scene.js');
  const names = [...js.matchAll(/im\('(\w+)'\)/g)].map(m => m[1]);
  assert.ok(names.length > 5);
  for (const n of new Set(names)) assert.ok(require('node:fs').existsSync(require('node:path').join(__dirname, '../setup', n + '.webp')), n);
});
test('сетап на телефоне: кадры всех шагов на месте', () => {
  const fs = require('node:fs'), path = require('node:path');
  let n = 0;
  for (let i = 0; i < 12; i++) {
    const b = fs.readFileSync(path.join(__dirname, '../setup/kadry', String(i).padStart(2, '0') + '.bin')), c = b.readUInt32LE(0);
    let o = 4 + c * 4;
    for (let j = 0; j < c; j++) { assert.equal(b.toString('latin1', o + 8, o + 12), 'WEBP'); o += b.readUInt32LE(4 + j * 4); }
    assert.equal(o, b.length); n += c;
  }
  assert.equal(n, 361);
  assert.match(read('index.html'), /big\?'setup\/scene\.js':'setup\/frames\.js'/);
});
