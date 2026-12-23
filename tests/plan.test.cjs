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
test('программа зала полная', () => {
  for (const c of plan.gym.rotation) assert.ok(plan.gym.workouts[c].ex.length, c);
});
test('в плане нет калорий и личных данных', () => {
  assert.doesNotMatch(read('plan.json'), /калори|ккал|целевой вес|\+7\d|\b8 ?7\d\d/i);
});
test('смены: только количества', () => {
  for (const [k, x] of Object.entries(JSON.parse(read('shifts.json')))) {
    assert.match(k, /^\d{4}-\d\d-\d\d$/);
    assert.ok(x.rev > 0 && x.items.every(i => ['vit', 'in', 'b', 'bx', 'zb', 'el'].includes(i.t) && i.q >= 0));
  }
});
test('в открытых файлах нет личных данных', () => {
  const page = read('index.html');
  assert.doesNotMatch(page, /WKG|ORD_NAME|WPRE|amt:\d{4,}|base:\d|dad-debt/);
  assert.doesNotMatch(read('plan.json'), /возраст|\d+ лет|долг|курса/i);
});
