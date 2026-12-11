import { categoryLabel } from '../lib/categories.js';
import { formatDayShort, formatVnd, formatVndPlain } from '../lib/money.js';
import { PlusIcon } from './icons.jsx';

export function Ledger({
  expenses,
  allCount,
  members,
  filter,
  onFilter,
  onEdit,
  onAdd,
  serialById,
  seatById,
  payerName,
  total,
  hiddenOnMobile,
}) {
  const filtered = filter !== 'all';
  return (
    <section className="ledger" data-mobile-hidden={hiddenOnMobile ? 'true' : 'false'}>
      <div className="ledger-head">
        <div className="ledger-title">
          <h2 className="section-title">Sổ chi</h2>
          <span className="section-note">
            {expenses.length} khoản · {formatVnd(total)}
          </span>
        </div>
        <div className="filters" role="group" aria-label="Lọc theo người trả">
          <button
            type="button"
            className="chip"
            aria-pressed={filter === 'all'}
            onClick={() => onFilter('all')}
          >
            Tất cả
          </button>
          {members.map((member) => (
            <button
              key={member.id}
              type="button"
              className="chip"
              aria-pressed={filter === member.id}
              onClick={() => onFilter(filter === member.id ? 'all' : member.id)}
            >
              {member.name}
            </button>
          ))}
        </div>
      </div>

      {allCount > 0 && (
        <div className="ledger-cols" aria-hidden="true">
          <span>Ngày</span>
          <span>Khoản chi</span>
          <span>Người trả</span>
          <span>Chia</span>
          <span className="ta-r">Số tiền</span>
        </div>
      )}

      {expenses.length === 0 ? (
        <div className="empty">
          {allCount === 0 ? (
            <>
              <h3>Chưa có khoản nào</h3>
              <p>Ghi khoản đầu tiên — chầu cà phê cũng tính.</p>
              <button type="button" className="btn btn-green" onClick={onAdd}>
                <PlusIcon />
                Ghi khoản chi
              </button>
            </>
          ) : (
            <>
              <h3>{payerName(filter)} chưa trả khoản nào</h3>
              <p>Thử lọc người khác, hoặc xem lại toàn bộ sổ.</p>
              <button type="button" className="btn btn-outline" onClick={() => onFilter('all')}>
                Xem tất cả
              </button>
            </>
          )}
        </div>
      ) : (
        <ul className="ledger-list">
          {expenses.map((expense) => {
            const seat = seatById.get(expense.payer_id);
            const per = expense.shares.length
              ? formatVndPlain(Math.round(expense.amount / expense.shares.length))
              : null;
            return (
              <li key={expense.id}>
                <button
                  type="button"
                  className="row"
                  onClick={() => onEdit(expense)}
                  aria-label={`Sửa ${expense.title}, ${formatVnd(expense.amount)}, ${payerName(expense.payer_id)} trả`}
                >
                  <span className="c-title">
                    <span className="row-title">{expense.title}</span>
                    <span className="row-sub">
                      <span className="cat">{categoryLabel(expense.category)}</span>
                      {expense.note && <span className="row-note">{expense.note}</span>}
                    </span>
                  </span>
                  <span className="c-meta">
                    <span className="c-date">
                      <span className="date">{formatDayShort(expense.spent_on)}</span>
                      <span className="serial">{serialById.get(expense.id)}</span>
                    </span>
                    <span className="c-payer">
                      {seat && <span className="seat">{seat}</span>}
                      {payerName(expense.payer_id)}
                    </span>
                    <span className="c-split">
                      <span>{expense.shares.length} người</span>
                      {per && <span className="per">{per}/người</span>}
                    </span>
                  </span>
                  <span className="c-amount">{formatVnd(expense.amount)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {filtered && expenses.length > 0 && (
        <p className="ledger-caption">
          Đang lọc: {payerName(filter)} · {expenses.length} khoản
        </p>
      )}
    </section>
  );
}