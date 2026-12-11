import { createClient } from '@supabase/supabase-js';
import { demoSeed } from './seed.js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const hasSupabase = Boolean(SUPABASE_URL && SUPABASE_KEY);
export const mode = hasSupabase ? 'supabase' : 'demo';

const supabase = hasSupabase ? createClient(SUPABASE_URL, SUPABASE_KEY) : null;

const LS_KEY = 'sochuyen.demo.v1';
const FUND_NAME = 'Quỹ chung';

function ensureFund(data) {
  let fund = data.members.find((member) => member.is_fund);
  if (!fund) {
    fund = { id: 'm-fund', name: FUND_NAME, position: 9999, is_fund: true };
    data.members.push(fund);
    writeDemo(data);
  }
  return fund;
}

function readDemo() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* storage unavailable: fall back to a fresh seed in memory */
  }
  return demoSeed();
}

function writeDemo(data) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(data));
  } catch {
    /* ignore quota / privacy mode */
  }
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

function newSlug(name) {
  const base = slugify(name) || 'chuyen';
  return `${base}-${Math.random().toString(36).slice(2, 6)}`;
}

function normalize(row) {
  const members = [...(row.members || [])]
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
    .map((m) => ({ id: m.id, name: m.name, is_fund: Boolean(m.is_fund) }));

  const expenses = [...(row.expenses || [])]
    .sort(
      (a, b) =>
        String(a.spent_on).localeCompare(String(b.spent_on)) ||
        String(a.created_at || '').localeCompare(String(b.created_at || '')),
    )
    .map((e) => ({
      id: e.id,
      title: e.title,
      amount: Number(e.amount),
      payer_id: e.payer_id,
      category: e.category || 'khac',
      spent_on: e.spent_on,
      note: e.note || '',
      shares: (e.expense_shares || []).map((s) => s.member_id),
    }));

  const settlements = [...(row.settlements || [])].sort((a, b) =>
    String(a.created_at || '').localeCompare(String(b.created_at || '')),
  );

  return {
    trip: {
      id: row.id,
      slug: row.slug,
      name: row.name,
      destination: row.destination || 'Sapa',
      start_date: row.start_date,
      end_date: row.end_date,
      currency: row.currency || 'VND',
    },
    members,
    expenses,
    settlements,
  };
}

const demo = {
  async loadTrip() {
    const data = readDemo();
    ensureFund(data);
    data.expenses = [...data.expenses].sort((a, b) =>
      String(a.spent_on).localeCompare(String(b.spent_on)),
    );
    return clone(data);
  },

  async createTrip({ name, destination, start_date, end_date, members }) {
    const data = {
      trip: {
        id: crypto.randomUUID(),
        slug: newSlug(name),
        name,
        destination: destination || 'Sapa',
        start_date,
        end_date,
        currency: 'VND',
      },
      members: [
        ...members.map((memberName, index) => ({
          id: `m-${crypto.randomUUID()}`,
          name: memberName,
          position: index,
        })),
        { id: 'm-fund', name: FUND_NAME, position: 9999, is_fund: true },
      ],
      expenses: [],
      settlements: [],
    };
    writeDemo(data);
    return clone(data);
  },

  async updateTrip(trip, patch) {
    const data = readDemo();
    Object.assign(data.trip, patch);
    writeDemo(data);
  },

  async addMember(tripId, name) {
    const data = readDemo();
    const member = { id: `m-${crypto.randomUUID()}`, name, position: data.members.length };
    data.members.push(member);
    writeDemo(data);
    return member;
  },

  async removeMember(memberId) {
    const data = readDemo();
    const used =
      data.expenses.some((e) => e.payer_id === memberId) ||
      data.expenses.some((e) => e.shares.includes(memberId)) ||
      data.settlements.some(
        (s) => s.from_member === memberId || s.to_member === memberId,
      );
    if (used) throw new Error('Người này đã có giao dịch nên không xoá được.');
    data.members = data.members.filter((m) => m.id !== memberId);
    writeDemo(data);
  },

  async saveExpense(tripId, expense) {
    const data = readDemo();
    if (expense.id) {
      data.expenses = data.expenses.map((e) =>
        e.id === expense.id ? { ...e, ...expense } : e,
      );
    } else {
      data.expenses.push({ ...expense, id: `e-${crypto.randomUUID()}` });
    }
    writeDemo(data);
  },

  async deleteExpense(expenseId) {
    const data = readDemo();
    data.expenses = data.expenses.filter((e) => e.id !== expenseId);
    writeDemo(data);
  },

  async addSettlement(tripId, settlement) {
    const data = readDemo();
    data.settlements.push({ ...settlement, id: `s-${crypto.randomUUID()}`, created_at: new Date().toISOString() });
    writeDemo(data);
  },

  async deleteSettlement(settlementId) {
    const data = readDemo();
    data.settlements = data.settlements.filter((s) => s.id !== settlementId);
    writeDemo(data);
  },

  async addContribution(tripId, contribution) {
    const data = readDemo();
    const fund = ensureFund(data);
    data.settlements.push({
      from_member: contribution.from_member,
      to_member: fund.id,
      amount: contribution.amount,
      id: `s-${crypto.randomUUID()}`,
      created_at: new Date().toISOString(),
    });
    writeDemo(data);
  },

  subscribe() {
    return () => {};
  },
};

const remote = {
  async loadTrip(slug) {
    if (!slug) return null;
    const { data, error } = await supabase
      .from('trips')
      .select('*, members(*), expenses(*, expense_shares(member_id)), settlements(*)')
      .eq('slug', slug)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return null;
    if (!(data.members || []).some((member) => member.is_fund)) {
      try {
        const fund = await this.ensureFund(data.id);
        data.members = [...(data.members || []), fund];
      } catch {
        // Schema cũ chưa có cột is_fund: chạy lại supabase/schema.sql để bật quỹ.
      }
    }
    return normalize(data);
  },

  async ensureFund(tripId) {
    const { data: existing, error: readError } = await supabase
      .from('members')
      .select('*')
      .eq('trip_id', tripId)
      .eq('is_fund', true)
      .maybeSingle();
    if (readError) throw new Error(readError.message);
    if (existing) return existing;

    const { data, error } = await supabase
      .from('members')
      .insert({ trip_id: tripId, name: FUND_NAME, position: 9999, is_fund: true })
      .select()
      .single();
    if (!error) return data;
    if (error.code === '23505') {
      const { data: raced } = await supabase
        .from('members')
        .select('*')
        .eq('trip_id', tripId)
        .eq('is_fund', true)
        .maybeSingle();
      if (raced) return raced;
    }
    throw new Error(error.message);
  },

  async createTrip({ name, destination, start_date, end_date, members }) {
    let trip = null;
    let lastError = null;
    for (let attempt = 0; attempt < 3 && !trip; attempt += 1) {
      const slug = newSlug(name);
      const { data, error } = await supabase
        .from('trips')
        .insert({
          slug,
          name,
          destination: destination || 'Sapa',
          start_date,
          end_date,
          currency: 'VND',
        })
        .select()
        .single();
      if (error) {
        lastError = error;
        if (error.code !== '23505') break;
      } else {
        trip = data;
      }
    }
    if (!trip) throw new Error(lastError?.message || 'Không tạo được chuyến.');

    const { error: memberError } = await supabase.from('members').insert(
      members.map((memberName, index) => ({
        trip_id: trip.id,
        name: memberName,
        position: index,
      })),
    );
    if (memberError) throw new Error(memberError.message);

    try {
      await this.ensureFund(trip.id);
    } catch {
      // Schema cũ: chuyến vẫn dùng được, quỹ bật sau khi chạy lại schema.sql.
    }

    return this.loadTrip(trip.slug);
  },

  async updateTrip(tripId, patch) {
    const { error } = await supabase.from('trips').update(patch).eq('id', tripId);
    if (error) throw new Error(error.message);
  },

  async addMember(tripId, name) {
    const { data: existing, error: positionError } = await supabase
      .from('members')
      .select('position')
      .eq('trip_id', tripId)
      .order('position', { ascending: false })
      .limit(1);
    if (positionError) throw new Error(positionError.message);
    const position = existing?.[0] ? existing[0].position + 1 : 0;
    const { data, error } = await supabase
      .from('members')
      .insert({ trip_id: tripId, name, position })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data;
  },

  async removeMember(memberId) {
    const { error } = await supabase.from('members').delete().eq('id', memberId);
    if (error) {
      if (error.code === '23503') throw new Error('Người này đã có giao dịch nên không xoá được.');
      throw new Error(error.message);
    }
  },

  async saveExpense(tripId, expense) {
    const payload = {
      trip_id: tripId,
      title: expense.title,
      amount: expense.amount,
      payer_id: expense.payer_id,
      category: expense.category,
      spent_on: expense.spent_on,
      note: expense.note || null,
      updated_at: new Date().toISOString(),
    };
    let expenseId = expense.id;
    if (expenseId) {
      const { error } = await supabase.from('expenses').update(payload).eq('id', expenseId);
      if (error) throw new Error(error.message);
    } else {
      const { data, error } = await supabase.from('expenses').insert(payload).select('id').single();
      if (error) throw new Error(error.message);
      expenseId = data.id;
    }

    const { error: clearError } = await supabase
      .from('expense_shares')
      .delete()
      .eq('expense_id', expenseId);
    if (clearError) throw new Error(clearError.message);

    if (expense.shares.length) {
      const { error: shareError } = await supabase.from('expense_shares').insert(
        expense.shares.map((memberId) => ({
          expense_id: expenseId,
          member_id: memberId,
        })),
      );
      if (shareError) throw new Error(shareError.message);
    }
    return expenseId;
  },

  async deleteExpense(expenseId) {
    const { error } = await supabase.from('expenses').delete().eq('id', expenseId);
    if (error) throw new Error(error.message);
  },

  async addSettlement(tripId, settlement) {
    const { error } = await supabase.from('settlements').insert({
      trip_id: tripId,
      from_member: settlement.from_member,
      to_member: settlement.to_member,
      amount: settlement.amount,
      paid_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
  },

  async addContribution(tripId, contribution) {
    const fund = await this.ensureFund(tripId);
    const { error } = await supabase.from('settlements').insert({
      trip_id: tripId,
      from_member: contribution.from_member,
      to_member: fund.id,
      amount: contribution.amount,
      paid_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
  },

  async deleteSettlement(settlementId) {
    const { error } = await supabase.from('settlements').delete().eq('id', settlementId);
    if (error) throw new Error(error.message);
  },

  subscribe(tripId, onChange) {
    const channel = supabase
      .channel(`trip-${tripId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'expenses', filter: `trip_id=eq.${tripId}` },
        onChange,
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'members', filter: `trip_id=eq.${tripId}` },
        onChange,
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'settlements', filter: `trip_id=eq.${tripId}` },
        onChange,
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'trips', filter: `id=eq.${tripId}` },
        onChange,
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  },
};

export const store = hasSupabase ? remote : demo;