import { formatRange, formatVnd } from '../lib/money.js';
import { mode } from '../lib/store.js';
import { PlusIcon, ShareIcon, SlidersIcon, TicketIcon } from './icons.jsx';

export function TicketHeader({ trip, members, expenses, total, onAdd, onShare, onSettings }) {
  const route = [
    trip.destination,
    formatRange(trip.start_date, trip.end_date),
    `${members.length} người`,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <header className="ticket">
      <div className="wrap">
        <div className="ticket-top">
          <div className="brand">
            <TicketIcon />
            <span>Sổ chuyến</span>
            {mode === 'demo' && (
              <span className="demo-chip" title="Dữ liệu lưu trên máy này, chưa nối Supabase">
                demo
              </span>
            )}
          </div>
          <div className="ticket-tools">
            <button
              type="button"
              className="tool"
              onClick={onSettings}
              aria-label="Sửa thông tin chuyến"
            >
              <SlidersIcon />
            </button>
            <button type="button" className="tool" onClick={onShare} aria-label="Chia sẻ link chuyến">
              <ShareIcon />
            </button>
            <button type="button" className="btn btn-primary head-add" onClick={onAdd}>
              <PlusIcon />
              Ghi khoản chi
            </button>
          </div>
        </div>
        <div className="ticket-main">
          <div className="ticket-where">
            <h1 className="trip-name">{trip.name}</h1>
            <p className="route">{route}</p>
          </div>
          <div className="total">
            <span className="total-label">Tổng chi</span>
            <span className="total-amount">{formatVnd(total)}</span>
            <span className="total-meta">
              {expenses.length} KHOẢN · MÃ {trip.slug.toUpperCase()}
            </span>
          </div>
        </div>
      </div>
      <span className="tear" aria-hidden="true" />
    </header>
  );
}