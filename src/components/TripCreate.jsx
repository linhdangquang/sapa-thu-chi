import { useState } from 'react';
import { todayIso } from '../lib/money.js';
import { TicketIcon } from './icons.jsx';

function addDaysIso(iso, days) {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return date.toISOString().slice(0, 10);
}

export function TripCreate({ onCreate, notFound }) {
  const today = todayIso();
  const [name, setName] = useState('Ae mình đi Sapa');
  const [start, setStart] = useState(today);
  const [end, setEnd] = useState(addDaysIso(today, 2));
  const [memberText, setMemberText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const members = memberText
      .split(/[\n,]+/)
      .map((value) => value.trim())
      .filter(Boolean)
      .filter((value, index, list) => list.indexOf(value) === index);
    if (!name.trim()) {
      setError('Đặt tên cho chuyến đã.');
      return;
    }
    if (members.length < 2) {
      setError('Thêm ít nhất 2 người, mỗi dòng một tên.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onCreate({
        name: name.trim(),
        destination: 'Sapa',
        start_date: start || null,
        end_date: end || null,
        members,
      });
    } catch {
      setError('Không tạo được chuyến. Kiểm tra Supabase rồi thử lại.');
      setBusy(false);
    }
  }

  return (
    <div className="create-page">
      <div className="create-ticket">
        <header className="create-head">
          <div className="brand">
            <TicketIcon />
            <span>Sổ chuyến</span>
          </div>
          <h1>Mở sổ chuyến mới</h1>
          <p>Ghi chuyến đi, thêm người, rồi chia link cho cả nhóm.</p>
          <span className="tear" aria-hidden="true" />
        </header>

        <form className="create-form" onSubmit={submit}>
          {notFound && (
            <p className="create-banner" role="alert">
              Không tìm thấy chuyến này. Có thể link bị sai, hoặc chuyến đã bị xoá. Tạo sổ mới
              bên dưới.
            </p>
          )}

          <label className="field">
            <span className="field-label">Tên chuyến</span>
            <input
              className="input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ae mình đi Sapa"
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

          <label className="field">
            <span className="field-label">
              Thành viên <span className="optional">mỗi dòng một người</span>
            </span>
            <textarea
              className="input textarea"
              rows={5}
              value={memberText}
              onChange={(event) => setMemberText(event.target.value)}
              placeholder={'Dũng\nLinh\nHà\nTuấn\nMai'}
            />
          </label>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="btn btn-green btn-block" disabled={busy}>
            {busy ? 'Đang mở sổ…' : 'Tạo chuyến'}
          </button>
          <p className="create-note">
            Sau khi tạo, bấm <strong>Chia sẻ</strong> để gửi link cho cả nhóm cùng ghi.
          </p>
        </form>
      </div>
    </div>
  );
}