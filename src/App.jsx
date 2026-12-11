import { useEffect, useMemo, useRef, useState } from 'react';
import { ExpenseSheet } from './components/ExpenseSheet.jsx';
import { FundSheet } from './components/FundSheet.jsx';
import { Ledger } from './components/Ledger.jsx';
import { Rail } from './components/Rail.jsx';
import { TicketHeader } from './components/TicketHeader.jsx';
import { TripCreate } from './components/TripCreate.jsx';
import { TripSettings } from './components/TripSettings.jsx';
import { PlusIcon } from './components/icons.jsx';
import { formatVnd, padSerial, seatCode } from './lib/money.js';
import { computeBalances, suggestTransfers } from './lib/settle.js';
import { hasSupabase, mode, store } from './lib/store.js';

function Boot() {
  return (
    <div className="boot" aria-busy="true" aria-label="Đang mở sổ chuyến">
      <div className="boot-head">
        <span className="boot-bar boot-bar-sm" />
        <span className="boot-bar boot-bar-lg" />
      </div>
      <div className="wrap boot-body">
        <span className="boot-bar" />
        <span className="boot-bar" />
        <span className="boot-bar boot-bar-short" />
      </div>
    </div>
  );
}

function Failure({ message, onRetry }) {
  return (
    <div className="screen-note">
      <div className="notice-panel">
        <h1>Không mở được sổ chuyến</h1>
        <p>{message || 'Có lỗi khi tải dữ liệu.'}</p>
        <button type="button" className="btn btn-green" onClick={onRetry}>
          Thử lại
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const initialSlugRef = useRef(new URLSearchParams(window.location.search).get('trip'));
  const slugRef = useRef(initialSlugRef.current);
  const [status, setStatus] = useState('loading');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [mobileTab, setMobileTab] = useState('ledger');
  const [sheet, setSheet] = useState(null);
  const [fundSheetOpen, setFundSheetOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const toastTimer = useRef(null);

  function showToast(text, kind = 'ok') {
    setToast({ text, kind, key: Date.now() });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3400);
  }

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  useEffect(() => {
    let alive = true;
    setStatus('loading');
    store
      .loadTrip(slugRef.current)
      .then((result) => {
        if (!alive) return;
        if (result) {
          setData(result);
          setStatus('ready');
          if (result.trip.slug !== slugRef.current) {
            slugRef.current = result.trip.slug;
            const url = new URL(window.location.href);
            url.searchParams.set('trip', result.trip.slug);
            window.history.replaceState(null, '', url);
          }
        } else {
          setData(null);
          setStatus('new');
        }
      })
      .catch((err) => {
        if (!alive) return;
        setError(err.message);
        setStatus('error');
      });
    return () => {
      alive = false;
    };
  }, [reloadKey]);

  const allMembers = data?.members ?? [];
  const fund = allMembers.find((member) => member.is_fund);
  const members = allMembers.filter((member) => !member.is_fund);
  const expenses = data?.expenses ?? [];
  const settlements = data?.settlements ?? [];

  const { paid, owed, remaining } = useMemo(
    () => computeBalances(allMembers, expenses, settlements),
    [allMembers, expenses, settlements],
  );
  const transfers = useMemo(() => suggestTransfers(remaining), [remaining]);

  const fundBalance = fund ? -(remaining[fund.id] || 0) : 0;
  const fundContributed = fund
    ? settlements
        .filter((settlement) => settlement.to_member === fund.id)
        .reduce((sum, settlement) => sum + settlement.amount, 0)
    : 0;
  const fundSpent = fund
    ? expenses
        .filter((expense) => expense.payer_id === fund.id)
        .reduce((sum, expense) => sum + expense.amount, 0)
    : 0;

  const trip = data?.trip;
  const total = useMemo(
    () => expenses.reduce((sum, expense) => sum + expense.amount, 0),
    [expenses],
  );
  const serialById = useMemo(
    () => new Map(expenses.map((expense, index) => [expense.id, padSerial(index)])),
    [expenses],
  );
  const seatById = useMemo(
    () => new Map(members.map((member, index) => [member.id, seatCode(index)])),
    [members],
  );
  const payerName = (id) =>
    allMembers.find((member) => member.id === id)?.name || 'Đã xoá';

  const filteredExpenses =
    filter === 'all' ? expenses : expenses.filter((expense) => expense.payer_id === filter);
  const filteredTotal = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  async function refresh() {
    const result = await store.loadTrip(slugRef.current);
    if (result) setData(result);
  }

  useEffect(() => {
    if (!trip || mode !== 'supabase') return undefined;
    return store.subscribe(trip.id, () => {
      refresh().catch(() => {});
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trip?.id]);

  async function saveExpense(payload) {
    await store.saveExpense(trip.id, payload);
    await refresh();
    setSheet(null);
    showToast(payload.id ? 'Đã sửa khoản chi.' : 'Đã ghi khoản chi.');
  }

  async function removeExpense(expenseId) {
    await store.deleteExpense(expenseId);
    await refresh();
    setSheet(null);
    showToast('Đã xoá khoản chi.');
  }

  async function addMember(name) {
    try {
      await store.addMember(trip.id, name);
      await refresh();
      showToast(`Đã thêm ${name}.`);
      return true;
    } catch (err) {
      showToast(err.message || 'Không thêm được người này.', 'error');
      return false;
    }
  }

  async function removeMember(memberId) {
    try {
      await store.removeMember(memberId);
      await refresh();
      showToast('Đã xoá người khỏi chuyến.');
      return true;
    } catch (err) {
      showToast(err.message || 'Không xoá được.', 'error');
      return false;
    }
  }

  async function saveTrip(patch) {
    await store.updateTrip(trip.id, patch);
    await refresh();
    setSettingsOpen(false);
    showToast('Đã lưu thông tin chuyến.');
  }

  async function payTransfer(transfer) {
    try {
      await store.addSettlement(trip.id, {
        from_member: transfer.from,
        to_member: transfer.to,
        amount: transfer.amount,
      });
      await refresh();
      const amount = formatVnd(transfer.amount);
      if (transfer.to === fund?.id) {
        showToast(`Đã ghi nhận ${payerName(transfer.from)} nộp quỹ ${amount}.`);
      } else if (transfer.from === fund?.id) {
        showToast(`Đã ghi nhận quỹ hoàn ${payerName(transfer.to)} ${amount}.`);
      } else {
        showToast(`Đã ghi nhận ${payerName(transfer.from)} trả ${payerName(transfer.to)} ${amount}.`);
      }
    } catch {
      showToast('Không ghi nhận được. Thử lại.', 'error');
    }
  }

  async function undoTransfer(settlement) {
    try {
      await store.deleteSettlement(settlement.id);
      await refresh();
      showToast(
        settlement.to_member === fund?.id ? 'Đã bỏ lượt góp quỹ.' : 'Đã bỏ đánh dấu lượt chuyển.',
      );
    } catch {
      showToast('Không bỏ được đánh dấu. Thử lại.', 'error');
    }
  }

  async function contribute({ from_member, amount }) {
    await store.addContribution(trip.id, { from_member, amount });
    await refresh();
    setFundSheetOpen(false);
    showToast(`Đã ghi ${payerName(from_member)} góp quỹ ${formatVnd(amount)}.`);
  }

  async function share() {
    const url = new URL(window.location.href);
    url.searchParams.set('trip', trip.slug);
    url.hash = '';
    try {
      await navigator.clipboard.writeText(url.toString());
      showToast(
        mode === 'demo'
          ? 'Đã copy link. Bản demo chỉ mở trên máy này.'
          : 'Đã copy link chuyến — gửi cho cả nhóm.',
      );
    } catch {
      window.prompt('Copy link này gửi cho cả nhóm:', url.toString());
    }
  }

  async function createTrip(payload) {
    const created = await store.createTrip(payload);
    slugRef.current = created.trip.slug;
    const url = new URL(window.location.href);
    url.searchParams.set('trip', created.trip.slug);
    window.history.replaceState(null, '', url);
    setData(created);
    setStatus('ready');
  }

  function switchMobileTab(next) {
    if (next !== mobileTab) {
      document.querySelector('.mobile-tabs')?.scrollIntoView({ block: 'start' });
    }
    setMobileTab(next);
  }

  function pickFilter(id) {
    setFilter(id);
    if (window.matchMedia('(max-width: 1079px)').matches) {
      switchMobileTab('ledger');
    }
  }

  if (status === 'loading') return <Boot />;
  if (status === 'error') {
    return <Failure message={error} onRetry={() => setReloadKey((key) => key + 1)} />;
  }
  if (status === 'new') {
    return <TripCreate onCreate={createTrip} notFound={Boolean(initialSlugRef.current)} />;
  }

  return (
    <div className="app">
      <TicketHeader
        trip={trip}
        members={members}
        expenses={expenses}
        total={total}
        onAdd={() => setSheet({ expense: null })}
        onShare={share}
        onSettings={() => setSettingsOpen(true)}
      />

      <main className="wrap main">
        <div className="mobile-tabs" aria-label="Mục">
          <button
            type="button"
            aria-pressed={mobileTab === 'ledger'}
            onClick={() => switchMobileTab('ledger')}
          >
            Sổ chi <span>{expenses.length}</span>
          </button>
          <button
            type="button"
            aria-pressed={mobileTab === 'settle'}
            onClick={() => switchMobileTab('settle')}
          >
            Chốt sổ <span>{transfers.length}</span>
          </button>
        </div>

        <div className="layout">
          <Ledger
            expenses={filteredExpenses}
            allCount={expenses.length}
            members={members}
            filter={filter}
            onFilter={setFilter}
            onEdit={(expense) => setSheet({ expense })}
            onAdd={() => setSheet({ expense: null })}
            serialById={serialById}
            seatById={seatById}
            payerName={payerName}
            total={filteredTotal}
            hiddenOnMobile={mobileTab !== 'ledger'}
          />
          <Rail
            members={members}
            fund={fund}
            paid={paid}
            owed={owed}
            remaining={remaining}
            transfers={transfers}
            settlements={settlements}
            expenseCount={expenses.length}
            filter={filter}
            onFilter={pickFilter}
            onAddMember={addMember}
            onPay={payTransfer}
            onUndo={undoTransfer}
            fundBalance={fundBalance}
            fundContributed={fundContributed}
            fundSpent={fundSpent}
            onContribute={() => setFundSheetOpen(true)}
            onFundExpense={() => setSheet({ expense: null, fundPayer: true })}
            hiddenOnMobile={mobileTab !== 'settle'}
          />
        </div>

        {mode === 'demo' && (
          <p className="demo-note">
            Chế độ demo: dữ liệu chỉ lưu trong trình duyệt này. Nối Supabase theo{' '}
            <code>README.md</code> để cả nhóm cùng thấy một sổ.
          </p>
        )}
      </main>

      <button type="button" className="mobile-add" onClick={() => setSheet({ expense: null })}>
        <PlusIcon />
        Ghi khoản chi
      </button>

      {sheet && (
        <ExpenseSheet
          initial={sheet.expense}
          members={members}
          fund={fund}
          initialPayer={sheet.fundPayer ? fund?.id : undefined}
          serial={sheet.expense ? serialById.get(sheet.expense.id) : undefined}
          onClose={() => setSheet(null)}
          onSave={saveExpense}
          onDelete={removeExpense}
        />
      )}

      {fundSheetOpen && fund && (
        <FundSheet
          members={members}
          balance={fundBalance}
          onClose={() => setFundSheetOpen(false)}
          onSave={contribute}
        />
      )}

      {settingsOpen && (
        <TripSettings
          trip={trip}
          members={members}
          onClose={() => setSettingsOpen(false)}
          onSave={saveTrip}
          onAddMember={addMember}
          onRemoveMember={removeMember}
          onShare={share}
        />
      )}

      {toast && (
        <div className="toast" role="status" data-kind={toast.kind} key={toast.key}>
          {toast.text}
        </div>
      )}

      {!hasSupabase && <span className="sr-only">Chế độ demo, không có Supabase.</span>}
    </div>
  );
}