import { useState } from 'react';
import { formatVnd, formatVndPlain, seatCode } from '../lib/money.js';
import { ArrowIcon, CheckIcon, PlusIcon, UndoIcon } from './icons.jsx';

function nameOf(members, id, fund) {
  if (fund && fund.id === id) return fund.name;
  return members.find((m) => m.id === id)?.name || 'Đã xoá';
}

function Manifest({
  members,
  paid,
  owed,
  remaining,
  filter,
  onFilter,
  onAddMember,
}) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    const value = draft.trim();
    if (!value) return;
    const ok = await onAddMember(value);
    if (ok) {
      setDraft('');
      setAdding(false);
      setError('');
    } else {
      setError('Không thêm được. Thử lại.');
    }
  }

  return (
    <section className="panel manifest" aria-labelledby="manifest-title">
      <div className="panel-head">
        <h2 className="panel-title" id="manifest-title">
          Danh sách
        </h2>
        <span className="panel-meta">{members.length} GHẾ</span>
      </div>
      <ul className="member-list">
        {members.map((member, index) => {
          const net = remaining[member.id] || 0;
          return (
            <li key={member.id}>
              <button
                type="button"
                className="member"
                aria-pressed={filter === member.id}
                onClick={() => onFilter(filter === member.id ? 'all' : member.id)}
              >
                <span className="seat seat-lg">{seatCode(index)}</span>
                <span className="member-main">
                  <span className="member-name">{member.name}</span>
                  <span className="member-sub">
                    trả {formatVndPlain(paid[member.id] || 0)} · chịu{' '}
                    {formatVndPlain(owed[member.id] || 0)}
                  </span>
                </span>
                <span
                  className={`net ${net > 0 ? 'net-credit' : net < 0 ? 'net-debt' : 'net-zero'}`}
                >
                  {net > 0 ? '+' : net < 0 ? '−' : ''}
                  {formatVndPlain(Math.abs(net))} ₫
                  <span className="sr-only">
                    {net > 0 ? ' được nhận' : net < 0 ? ' còn phải trả' : ' sòng phẳng'}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {adding ? (
        <form className="member-add" onSubmit={submit}>
          <label className="sr-only" htmlFor="new-member">
            Tên người mới
          </label>
          <input
            id="new-member"
            className="input"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Tên người mới"
            autoFocus
            maxLength={30}
          />
          <button type="submit" className="btn btn-green btn-sm">
            Thêm
          </button>
        </form>
      ) : (
        <button type="button" className="add-link" onClick={() => setAdding(true)}>
          <PlusIcon />
          Thêm người
        </button>
      )}
      {error && <p className="panel-error">{error}</p>}
    </section>
  );
}

function FundPanel({ fund, balance, contributed, spent, onContribute, onFundExpense }) {
  return (
    <section className="panel fund-panel" aria-labelledby="fund-title">
      <div className="panel-head">
        <h2 className="panel-title" id="fund-title">
          {fund.name}
        </h2>
        <span className="panel-meta">
          {balance > 0 ? 'CÒN QUỸ' : balance < 0 ? 'CHI QUÁ' : 'TRỐNG'}
        </span>
      </div>
      <div className="fund-body">
        <span className="fund-label">Số dư</span>
        <span className={`fund-balance${balance < 0 ? ' net-debt' : ''}`}>
          {balance < 0 ? '−' : ''}
          {formatVnd(Math.abs(balance))}
        </span>
        <p className="fund-sub">
          Đã góp {formatVndPlain(contributed)} · đã chi {formatVndPlain(spent)}
        </p>
        <div className="fund-actions">
          <button type="button" className="btn btn-green btn-sm" onClick={onContribute}>
            Góp quỹ
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={onFundExpense}>
            Chi từ quỹ
          </button>
        </div>
      </div>
    </section>
  );
}

function Settle({
  members,
  fund,
  transfers,
  settlements,
  expenseCount,
  onPay,
  onUndo,
}) {
  const remainingTotal = transfers.reduce((sum, t) => sum + t.amount, 0);
  const name = (id) => nameOf(members, id, fund);

  return (
    <section className="panel settle" aria-labelledby="settle-title">
      <div className="panel-head">
        <h2 className="panel-title" id="settle-title">
          Chốt sổ
        </h2>
        <span className="panel-meta">
          {expenseCount === 0 ? '0 LƯỢT' : transfers.length ? `${transfers.length} LƯỢT` : 'XONG'}
        </span>
      </div>

      {expenseCount === 0 ? (
        <p className="settle-empty">Ghi vài khoản chi rồi quay lại đây chốt sổ.</p>
      ) : transfers.length > 0 ? (
        <>
          <p className="settle-line">
            Gợi ý {transfers.length} lượt chuyển · còn{' '}
            <span className="mono">{formatVnd(remainingTotal)}</span>
          </p>
          <ul className="transfers">
            {transfers.map((transfer) => (
              <li className="transfer" key={`${transfer.from}-${transfer.to}-${transfer.amount}`}>
                <div className="transfer-top">
                  <span className="transfer-pair">
                    {name(transfer.from)}
                    <ArrowIcon />
                    {name(transfer.to)}
                  </span>
                  <span className="transfer-amt">{formatVnd(transfer.amount)}</span>
                </div>
                <button
                  type="button"
                  className="stamp-btn"
                  onClick={() => onPay(transfer)}
                  aria-label={`Đánh dấu ${name(transfer.from)} đã trả ${name(transfer.to)} ${formatVnd(
                    transfer.amount,
                  )}`}
                >
                  <CheckIcon />
                  Đã trả
                </button>
              </li>
            ))}
          </ul>
          <p className="settle-hint">Chuyển tiền xong thì bấm “Đã trả”.</p>
        </>
      ) : (
        <div className="settled-stamp" role="status">
          <span className="settled-stamp-text">Đã chốt sổ</span>
          <span className="settled-stamp-sub">0 ₫ còn lại</span>
        </div>
      )}

      {settlements.length > 0 && (
        <div className="settled-list">
          <h3>Đã soát · {settlements.length}</h3>
          <ul>
            {[...settlements].reverse().map((settlement) => (
              <li key={settlement.id}>
                <span className="settled-pair">
                  {name(settlement.from_member)} → {name(settlement.to_member)}
                </span>
                <span className="mono">{formatVnd(settlement.amount)}</span>
                <button
                  type="button"
                  className="undo"
                  onClick={() => onUndo(settlement)}
                  aria-label={
                    settlement.to_member === fund?.id
                      ? `Bỏ lượt góp quỹ của ${name(settlement.from_member)}`
                      : `Bỏ đánh dấu ${name(settlement.from_member)} trả ${name(
                          settlement.to_member,
                        )}`
                  }
                >
                  <UndoIcon />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export function Rail({
  members,
  fund,
  paid,
  owed,
  remaining,
  transfers,
  settlements,
  expenseCount,
  filter,
  onFilter,
  onAddMember,
  onPay,
  onUndo,
  fundBalance,
  fundContributed,
  fundSpent,
  onContribute,
  onFundExpense,
  hiddenOnMobile,
}) {
  return (
    <aside className="rail" data-mobile-hidden={hiddenOnMobile ? 'true' : 'false'}>
      <Manifest
        members={members}
        paid={paid}
        owed={owed}
        remaining={remaining}
        filter={filter}
        onFilter={onFilter}
        onAddMember={onAddMember}
      />
      {fund && (
        <FundPanel
          fund={fund}
          balance={fundBalance}
          contributed={fundContributed}
          spent={fundSpent}
          onContribute={onContribute}
          onFundExpense={onFundExpense}
        />
      )}
      <Settle
        members={members}
        fund={fund}
        transfers={transfers}
        settlements={settlements}
        expenseCount={expenseCount}
        onPay={onPay}
        onUndo={onUndo}
      />
    </aside>
  );
}