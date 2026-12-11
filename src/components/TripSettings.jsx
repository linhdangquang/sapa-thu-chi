import { useEffect, useRef, useState } from 'react';
import { seatCode } from '../lib/money.js';
import { CloseIcon, PlusIcon, TrashIcon } from './icons.jsx';

export function TripSettings({
  trip,
  members,
  onClose,
  onSave,
  onAddMember,
  onRemoveMember,
  onShare,
}) {
  const ref = useRef(null);
  const [name, setName] = useState(trip.name);
  const [start, setStart] = useState(trip.start_date || '');
  const [end, setEnd] = useState(trip.end_date || '');
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);

  function close() {
    ref.current?.close();
  }

  async function submit(event) {
    event.preventDefault();
    if (!name.trim()) {
      setError('Đặt tên cho chuyến đã.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        name: name.trim(),
        start_date: start || null,
        end_date: end || null,
      });
    } catch {
      setError('Không lưu được. Thử lại.');
      setSaving(false);
    }
  }

  async function add(event) {
    event.preventDefault();
    const value = draft.trim();
    if (!value) return;
    const ok = await onAddMember(value);
    if (ok) setDraft('');
    else setError('Không thêm được người này.');
  }

  async function remove(member) {
    if (members.length <= 2) {
      setError('Chuyến cần ít nhất 2 người.');
      return;
    }
    const ok = await onRemoveMember(member.id);
    if (!ok) setError('Không xoá được người đã có giao dịch.');
  }

  return (
    <dialog
      ref={ref}
      className="sheet sheet-settings"
      aria-labelledby="settings-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) close();
      }}
    >
      <form className="sheet-form" onSubmit={submit}>
        <header className="sheet-head">
          <div>
            <h2 id="settings-title">Sửa chuyến</h2>
            <p className="sheet-serial">Mã {trip.slug.toUpperCase()}</p>
          </div>
          <button type="button" className="icon-btn" onClick={close} aria-label="Đóng">
            <CloseIcon />
          </button>
        </header>

        <div className="sheet-body">
          <label className="field">
            <span className="field-label">Tên chuyến</span>
            <input
              className="input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={60}
            />
          </label>
          <div className="field-row">
            <label className="field">
              <span className="field-label">Bắt đầu</span>
              <input
                type="date"
                className="input"
                value={start}
                onChange={(event) => setStart(event.target.value)}
              />
            </label>
            <label className="field">
              <span className="field-label">Kết thúc</span>
              <input
                type="date"
                className="input"
                value={end}
                onChange={(event) => setEnd(event.target.value)}
              />
            </label>
          </div>

          <div className="field">
            <span className="field-label">Thành viên</span>
            <ul className="settings-members">
              {members.map((member, index) => (
                <li key={member.id}>
                  <span className="seat">{seatCode(index)}</span>
                  <span className="settings-name">{member.name}</span>
                  <button
                    type="button"
                    className="icon-btn icon-btn-sm"
                    onClick={() => remove(member)}
                    aria-label={`Xoá ${member.name} khỏi chuyến`}
                  >
                    <TrashIcon />
                  </button>
                </li>
              ))}
            </ul>
            <div className="member-add">
              <label className="sr-only" htmlFor="settings-new-member">
                Thêm người
              </label>
              <input
                id="settings-new-member"
                className="input"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    add(event);
                  }
                }}
                placeholder="Tên người mới"
                maxLength={30}
              />
              <button type="button" className="btn btn-outline btn-sm" onClick={add}>
                <PlusIcon />
                Thêm
              </button>
            </div>
          </div>

          <button
            type="button"
            className="text-btn share-line"
            onClick={() => {
              close();
              onShare();
            }}
          >
            Chia sẻ link chuyến cho cả nhóm
          </button>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </div>

        <footer className="sheet-foot">
          <span className="spacer" />
          <button type="button" className="btn btn-outline" onClick={close}>
            Huỷ
          </button>
          <button type="submit" className="btn btn-green" disabled={saving}>
            {saving ? 'Đang lưu…' : 'Lưu thay đổi'}
          </button>
        </footer>
      </form>
    </dialog>
  );
}