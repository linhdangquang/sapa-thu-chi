import { useEffect, useRef, useState } from 'react';
import { formatVnd, formatVndPlain, parseVnd } from '../lib/money.js';
import { CloseIcon } from './icons.jsx';

export function FundSheet({ members, balance, onClose, onSave }) {
  const ref = useRef(null);
  const [fromId, setFromId] = useState(members[0]?.id || '');
  const [amount, setAmount] = useState(0);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (!fromId) {
      setError('Chọn người góp quỹ.');
      return;
    }
    if (!amount || amount <= 0) {
      setError('Nhập số tiền lớn hơn 0.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await onSave({ from_member: fromId, amount });
    } catch {
      setError('Không lưu được. Kiểm tra kết nối rồi thử lại.');
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={ref}
      className="sheet sheet-settings"
      aria-labelledby="fund-sheet-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) ref.current.close();
      }}
    >
      <form className="sheet-form" onSubmit={submit}>
        <header className="sheet-head">
          <div>
            <h2 id="fund-sheet-title">Góp quỹ chung</h2>
            <p className="sheet-serial">Số dư hiện tại · {formatVnd(balance)}</p>
          </div>
          <button type="button" className="icon-btn" onClick={() => ref.current?.close()} aria-label="Đóng">
            <CloseIcon />
          </button>
        </header>

        <div className="sheet-body">
          <label className="field">
            <span className="field-label">Ai góp</span>
            <select className="input" value={fromId} onChange={(event) => setFromId(event.target.value)}>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span className="field-label">Số tiền</span>
            <span className="amount-wrap">
              <input
                className="input amount-input"
                value={amount ? formatVndPlain(amount) : ''}
                onChange={(event) => setAmount(parseVnd(event.target.value))}
                placeholder="0"
                inputMode="numeric"
                autoComplete="off"
                autoFocus
              />
              <span className="amount-unit">₫</span>
            </span>
          </label>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </div>

        <footer className="sheet-foot">
          <span className="spacer" />
          <button type="button" className="btn btn-outline" onClick={() => ref.current?.close()}>
            Huỷ
          </button>
          <button type="submit" className="btn btn-green" disabled={saving}>
            {saving ? 'Đang lưu…' : 'Ghi góp quỹ'}
          </button>
        </footer>
      </form>
    </dialog>
  );
}