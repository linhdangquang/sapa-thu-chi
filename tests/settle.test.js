import test from 'node:test';
import assert from 'node:assert/strict';
import { computeBalances, splitAmount, suggestTransfers } from '../src/lib/settle.js';
import { demoSeed } from '../src/lib/seed.js';

test('splitAmount dồn phần lẻ để tổng luôn khớp', () => {
  const parts = splitAmount(100000, 3);
  assert.deepEqual(parts, [33334, 33333, 33333]);
  assert.equal(
    parts.reduce((sum, part) => sum + part, 0),
    100000,
  );
  assert.deepEqual(splitAmount(10, 0), []);
});

test('computeBalances: tổng remaining luôn bằng 0', () => {
  const { trip, members, expenses } = demoSeed();
  const { paid, owed, remaining } = computeBalances(members, expenses, []);

  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  assert.equal(
    Object.values(paid).reduce((sum, value) => sum + value, 0),
    total,
  );
  assert.equal(
    Object.values(owed).reduce((sum, value) => sum + value, 0),
    total,
  );
  assert.equal(
    Object.values(remaining).reduce((sum, value) => sum + value, 0),
    0,
  );
  assert.ok(trip.name.length > 0);
});

test('suggestTransfers: mọi người về 0 sau khi chuyển', () => {
  const { members, expenses } = demoSeed();
  const { remaining } = computeBalances(members, expenses, []);
  const transfers = suggestTransfers(remaining);

  const after = { ...remaining };
  for (const transfer of transfers) {
    after[transfer.from] += transfer.amount;
    after[transfer.to] -= transfer.amount;
  }
  for (const member of members) {
    assert.ok(Math.abs(after[member.id]) < 1, `${member.name} còn ${after[member.id]}`);
  }
  assert.ok(transfers.length > 0);
});

test('một lượt đã trả làm giảm số lượt còn lại', () => {
  const { members, expenses } = demoSeed();
  const before = computeBalances(members, expenses, []);
  const first = suggestTransfers(before.remaining)[0];
  const after = computeBalances(members, expenses, [
    { from_member: first.from, to_member: first.to, amount: first.amount },
  ]);
  const transfers = suggestTransfers(after.remaining);

  assert.ok(transfers.length < suggestTransfers(before.remaining).length);
  assert.equal(after.remaining[first.from], 0);
  assert.ok(
    Object.values(after.remaining).reduce((sum, value) => sum + value, 0) === 0,
  );
});

test('chia cho một phần nhóm: người không tham gia không bị trừ', () => {
  const members = [
    { id: 'a', name: 'A' },
    { id: 'b', name: 'B' },
    { id: 'c', name: 'C' },
  ];
  const expenses = [
    { id: 'e', amount: 90000, payer_id: 'a', shares: ['a', 'b'] },
  ];
  const { owed, remaining } = computeBalances(members, expenses, []);
  assert.equal(owed.a, 45000);
  assert.equal(owed.b, 45000);
  assert.equal(owed.c, 0);
  assert.equal(remaining.a, 45000);
  assert.equal(remaining.b, -45000);
  assert.equal(remaining.c, 0);
});

test('quỹ chung: góp đủ rồi chi từ quỹ thì quỹ về 0, chốt sổ như thường', () => {
  const fund = { id: 'fund', name: 'Quỹ chung', is_fund: true };
  const members = [
    { id: 'a', name: 'A' },
    { id: 'b', name: 'B' },
    fund,
  ];
  const expenses = [
    { id: 'e', amount: 300000, payer_id: 'fund', shares: ['a', 'b'] },
  ];
  const settlements = [{ from_member: 'a', to_member: 'fund', amount: 300000 }];

  const { remaining } = computeBalances(members, expenses, settlements);
  assert.equal(remaining.fund, 0);
  assert.equal(remaining.a, 150000);
  assert.equal(remaining.b, -150000);
  assert.deepEqual(suggestTransfers(remaining), [{ from: 'b', to: 'a', amount: 150000 }]);
});

test('quỹ chung: còn dư thì quỹ hoàn lại người đã góp', () => {
  const fund = { id: 'fund', name: 'Quỹ chung', is_fund: true };
  const members = [
    { id: 'a', name: 'A' },
    { id: 'b', name: 'B' },
    fund,
  ];
  const expenses = [
    { id: 'e', amount: 300000, payer_id: 'fund', shares: ['a', 'b'] },
  ];
  const settlements = [{ from_member: 'a', to_member: 'fund', amount: 400000 }];

  const { remaining } = computeBalances(members, expenses, settlements);
  assert.equal(remaining.fund, -100000);
  assert.equal(-remaining.fund, 100000);
  assert.deepEqual(suggestTransfers(remaining), [
    { from: 'b', to: 'a', amount: 150000 },
    { from: 'fund', to: 'a', amount: 100000 },
  ]);
});