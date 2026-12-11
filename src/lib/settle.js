export function splitAmount(amount, count) {
  if (count <= 0) return [];
  const base = Math.floor(amount / count);
  const remainder = amount - base * count;
  return Array.from({ length: count }, (_, i) => base + (i < remainder ? 1 : 0));
}

export function computeBalances(members, expenses, settlements = []) {
  const paid = {};
  const owed = {};
  for (const member of members) {
    paid[member.id] = 0;
    owed[member.id] = 0;
  }

  for (const expense of expenses) {
    if (paid[expense.payer_id] === undefined) paid[expense.payer_id] = 0;
    paid[expense.payer_id] += expense.amount;
    const shares = (expense.shares || []).filter((id) => owed[id] !== undefined);
    if (!shares.length) continue;
    const parts = splitAmount(expense.amount, shares.length);
    shares.forEach((id, i) => {
      owed[id] += parts[i];
    });
  }

  const remaining = {};
  for (const member of members) {
    remaining[member.id] = (paid[member.id] || 0) - (owed[member.id] || 0);
  }
  for (const settlement of settlements) {
    if (remaining[settlement.from_member] !== undefined) {
      remaining[settlement.from_member] += settlement.amount;
    }
    if (remaining[settlement.to_member] !== undefined) {
      remaining[settlement.to_member] -= settlement.amount;
    }
  }

  return { paid, owed, remaining };
}

export function suggestTransfers(remaining) {
  const creditors = Object.entries(remaining)
    .filter(([, value]) => value > 0)
    .map(([id, value]) => ({ id, amount: value }))
    .sort((a, b) => b.amount - a.amount);
  const debtors = Object.entries(remaining)
    .filter(([, value]) => value < 0)
    .map(([id, value]) => ({ id, amount: -value }))
    .sort((a, b) => b.amount - a.amount);

  const transfers = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(debtors[i].amount, creditors[j].amount);
    if (amount > 0) transfers.push({ from: debtors[i].id, to: creditors[j].id, amount });
    debtors[i].amount -= amount;
    creditors[j].amount -= amount;
    if (debtors[i].amount === 0) i += 1;
    if (creditors[j].amount === 0) j += 1;
  }
  return transfers;
}