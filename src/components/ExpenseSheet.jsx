import { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES } from '../lib/categories.js';
import { formatVnd, formatVndPlain, parseVnd, todayIso } from '../lib/money.js';
import { splitAmount } from '../lib/settle.js';
import { CloseIcon, TrashIcon } from './icons.jsx';

export function ExpenseSheet({ initial, members, fund, initialPayer, serial, onClose, onSave, onDelete }) {
  const ref = useRef(null);
  const titleRef = useRef(null);
  const [title, setTitle] = useState(initial?.title || '');
  const [amount, setAmount] = useState(initial?.amount || 0);
  const [payerId, setPayerId] = useState(
    initial?.payer_id || initialPayer || members[0]?.id || '',
  );
  const [shares, setShares] = useState(
    () => new Set(initial?.shares?.length ? initial.shares : members.map((m) => m.id)),
  );
  const [category, setCategory] = useState(initial?.category || 'an');
  const [spentOn, setSpentOn] = useState(initial?.spent_on || todayIso());
  const [note, setNote] = useState(initial?.note || '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
    if (!initial) {
      const frame = requestAnimationFrame(() => titleRef.current?.focus());
      return () => cancelAnimationFrame(frame);
    }
    return undefined;
  }, [initial]);

  const split = useMemo(() => {
    if (!shares.size || !amount) return null;
    return splitAmount(amount, shares.size);
  }, [amount, shares]);
  const uneven = split ? split.some((part) => part !== split[0]) : false;

  function toggleShare(id) {
    setShares((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function close() {
    ref.current?.close();
  }

  async function submit(event) {
    event.preventDefault();
    if (!title.trim()) {
      setError('Đặt tên cho khoản chi đã.');
      return;
    }
    if (!amount || amount <= 0) {
      setError('Nhập số tiền lớn hơn 0.');
      return;
    }
    if (!payerId) {
      setError('Chọn người đã trả.');
      return;
    }
    if (!shares.size) {
      setError('Chọn ít nhất một người cùng chịu.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await onSave({
        id: initial?.id,
        title: title.trim(),
        amount,
        payer_id: payerId,
        shares: [...shares],
        category,
        spent_on: spentOn,
        note: note.trim(),
      });
    } catch {
      setError('Không lưu được. Kiểm tra kết nối rồi thử lại.');
      setSaving(false);
    }
  }

  async function remove() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setError('');
    try {
      await onDelete(initial.id);
    } catch {
      setError('Không xoá được. Thử lại.');
      setConfirmDelete(false);
    }
  }

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="sheet-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) close();
      }}
    >
      <form className="sheet-form" onSubmit={submit}>
        <header className="sheet-head">
          <div>
            <h2 id="sheet-title">{initial ? 'Sửa khoản chi' : 'Ghi khoản chi'}</h2>
            {initial && <p className="sheet-serial">Khoản chi · {serial || 'đã ghi'}</p>}
          </div>
          <button type="button" className="icon-btn" onClick={close} aria-label="Đóng">
            <CloseIcon />
          </button>
        </header>

        <div className="sheet-body">
          <label className="field">
            <span className="field-label">Khoản chi</span>
            <input
              ref={titleRef}
              className="input"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Bữa tối thắng cố"
              autoFocus={!initial}
              maxLength={80}
            />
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
              />
              <span className="amount-unit">₫</span>
            </span>
          </label>

          <div className="field-row">
            <label className="field">
              <span className="field-label">Người trả</span>
              <select
                className="input"
                value={payerId}
                onChange={(event) => setPayerId(event.target.value)}
              >
                {members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
                {fund && <option value={fund.id}>{fund.name}</option>}
              </select>
            </label>
            <label className="field">
              <span className="field-label">Ngày</span>
              <input
                type="date"
                className="input"
                value={spentOn}
                onChange={(event) => setSpentOn(event.target.value)}
              />
            </label>
          </div>

          <fieldset className="field fieldset">
            <legend className="field-label">Chia cho</legend>
            <div className="pick-grid">
              {members.map((member) => (
                <label key={member.id} className="pick">
                  <input
                    type="checkbox"
                    checked={shares.has(member.id)}
                    onChange={() => toggleShare(member.id)}
                  />
                  <span>{member.name}</span>
                </label>
              ))}
            </div>
            <p className="share-sum">
              {shares.size === 0
                ? 'Chưa chọn người nào'
                : split
                  ? `${shares.size} người · ${uneven ? '≈ ' : ''}${formatVnd(split[0])}/người`
                  : `${shares.size} người · nhập số tiền để chia`}
              <button
                type="button"
                className="text-btn"
                onClick={() => setShares(new Set(members.map((m) => m.id)))}
              >
                Cả nhóm
              </button>
            </p>
          </fieldset>

          <fieldset className="field fieldset">
            <legend className="field-label">Loại</legend>
            <div className="pick-grid pick-grid-cats">
              {CATEGORIES.map((item) => (
                <label key={item.id} className="pick">
                  <input
                    type="radio"
                    name="category"
                    value={item.id}
                    checked={category === item.id}
                    onChange={() => setCategory(item.id)}
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <label className="field">
            <span className="field-label">
              Ghi chú <span className="optional">không bắt buộc</span>
            </span>
            <textarea
              className="input textarea"
              rows={2}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Ví dụ: 3 xe, chỉ 3 người chạy"
              maxLength={140}
            />
          </label>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </div>

        <footer className="sheet-foot">
          {initial &&
            (confirmDelete ? (
              <span className="confirm">
                Xoá khoản này?
                <button type="button" className="btn btn-danger btn-sm" onClick={remove}>
                  Xoá
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setConfirmDelete(false)}
                >
                  Thôi
                </button>
              </span>
            ) : (
              <button type="button" className="btn btn-danger-ghost" onClick={remove}>
                <TrashIcon />
                Xoá
              </button>
            ))}
          <span className="spacer" />
          <button type="button" className="btn btn-outline" onClick={close}>
            Huỷ
          </button>
          <button type="submit" className="btn btn-green" disabled={saving}>
            {saving ? 'Đang lưu…' : 'Lưu khoản chi'}
          </button>
        </footer>
      </form>
    </dialog>
  );
}