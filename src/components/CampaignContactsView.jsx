import { useEffect, useMemo, useState } from 'react';
import { Phone, MessageCircle, Search } from 'lucide-react';
import { supabase } from '../lib/supabase';
import {
  CALL_STATUSES,
  STATUS_STYLES,
  DEFAULT_WHATSAPP_TEMPLATE,
} from '../constants/eventConfig';

const WINGS = ['All', 'Wisdom', 'Youth', 'Students', 'Women', 'Girls', 'Balavedi'];
const UNITS = ['All', 'KOCHANNOOR', 'PILLAKKAD', 'PUNNAYOORKULAM', 'VADAKKEKAD'];
const PAGE_SIZES = [10, 20, 30, 50, 100];

const WING_STYLES = {
  Wisdom: 'bg-teal-50 text-teal-800 ring-teal-200',
  Youth: 'bg-indigo-50 text-indigo-800 ring-indigo-200',
  Students: 'bg-cyan-50 text-cyan-800 ring-cyan-200',
  Women: 'bg-pink-50 text-pink-800 ring-pink-200',
  Girls: 'bg-purple-50 text-purple-800 ring-purple-200',
  Balavedi: 'bg-amber-50 text-amber-800 ring-amber-200',
};

function buildWaMessage(person) {
  return DEFAULT_WHATSAPP_TEMPLATE
    .replaceAll('{name}', person?.name || '')
    .replaceAll('{zone}', person?.unit || 'GURUVAYUR');
}

export default function CampaignContactsView({ isCampaignOnly, showToast }) {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wingFilter, setWingFilter] = useState('All');
  const [unitFilter, setUnitFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [updatingId, setUpdatingId] = useState('');

  useEffect(() => {
    let cancelled = false;
    const fetchContacts = async () => {
      const { data, error } = await supabase
        .from('campaign_contacts')
        .select('*')
        .order('wing', { ascending: true })
        .order('unit', { ascending: true })
        .order('name', { ascending: true });
      if (!cancelled) {
        if (!error) setContacts(data || []);
        setLoading(false);
      }
    };
    fetchContacts();

    const channel = supabase
      .channel('campaign-contacts-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'campaign_contacts' },
        () => fetchContacts()
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return contacts.filter((c) => {
      const matchWing = wingFilter === 'All' || c.wing === wingFilter;
      const matchUnit = unitFilter === 'All' || c.unit === unitFilter;
      const matchStatus = statusFilter === 'All' || c.call_status === statusFilter;
      const matchSearch =
        !q ||
        c.name?.toLowerCase().includes(q) ||
        c.designations?.toLowerCase().includes(q) ||
        c.unit?.toLowerCase().includes(q);
      return matchWing && matchUnit && matchStatus && matchSearch;
    });
  }, [contacts, wingFilter, unitFilter, statusFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, safePage, pageSize]);

  const handleStatusChange = async (id, newStatus) => {
    setUpdatingId(id);
    const { error } = await supabase
      .from('campaign_contacts')
      .update({ call_status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', id);
    setUpdatingId('');
    if (error) {
      showToast(error.message || 'Failed to update status');
      return;
    }
    setContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, call_status: newStatus } : c))
    );
    showToast(`Status updated to "${newStatus}"`);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-[#526462]">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#DDE5E2] border-t-[#0F4C4C]" />
        <p className="mt-3 text-sm">Loading Guruvayur office-bearers…</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#1B2A29]">
            Guruvayur Campaign ({filtered.length})
          </h2>
          <p className="text-xs text-[#526462]">
            Office-bearers imported from Thrissur district list
          </p>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8A9B96]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search name or designation…"
            className="w-full rounded-xl border border-[#DDE5E2] bg-white py-2 pr-4 pl-10 text-sm outline-none focus:border-[#0F4C4C]"
          />
        </div>
      </div>

      {/* Wing Filter Chips */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {WINGS.map((w) => {
          const count =
            w === 'All'
              ? contacts.length
              : contacts.filter((c) => c.wing === w).length;
          const active = wingFilter === w;
          return (
            <button
              key={w}
              type="button"
              onClick={() => {
                setWingFilter(w);
                setCurrentPage(1);
              }}
              className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-[#0F4C4C] text-white'
                  : 'border border-[#DDE5E2] bg-white text-[#526462] hover:border-[#0F4C4C]/40'
              }`}
            >
              {w} ({count})
            </button>
          );
        })}
      </div>

      {/* Unit, Status & Batch Size Filters */}
      <div className="grid grid-cols-3 gap-2">
        <select
          value={unitFilter}
          onChange={(e) => {
            setUnitFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="rounded-xl border border-[#DDE5E2] bg-white px-2.5 py-2 text-xs font-medium outline-none focus:border-[#0F4C4C]"
        >
          {UNITS.map((u) => (
            <option key={u} value={u}>
              {u === 'All' ? 'All Units' : u}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="rounded-xl border border-[#DDE5E2] bg-white px-2.5 py-2 text-xs font-medium outline-none focus:border-[#0F4C4C]"
        >
          <option value="All">All Status</option>
          {CALL_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={pageSize}
          onChange={(e) => {
            setPageSize(Number(e.target.value));
            setCurrentPage(1);
          }}
          className="rounded-xl border border-[#DDE5E2] bg-white px-2.5 py-2 text-xs font-medium outline-none focus:border-[#0F4C4C]"
        >
          {PAGE_SIZES.map((n) => (
            <option key={n} value={n}>
              {n} / page
            </option>
          ))}
        </select>
      </div>

      {/* Contact Cards */}
      {paginated.length === 0 ? (
        <div className="rounded-2xl border border-[#DDE5E2] bg-white p-10 text-center text-sm text-[#526462]">
          No contacts match these filters.
        </div>
      ) : (
        <div className="space-y-2.5">
          {paginated.map((person, idx) => {
            const serial = (safePage - 1) * pageSize + idx + 1;
            const waText = encodeURIComponent(buildWaMessage(person));
            return (
              <div
                key={person.id}
                className="flex flex-col gap-3 rounded-2xl border border-[#DDE5E2] bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold text-[#8A9B96]">
                      #{serial}
                    </span>
                    <h3 className="font-semibold text-[#1B2A29]">{person.name}</h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
                        WING_STYLES[person.wing] || 'bg-slate-50 text-slate-700 ring-slate-200'
                      }`}
                    >
                      {person.wing}
                    </span>
                    <span className="rounded-md bg-[#EEF2EF] px-2 py-0.5 text-[10px] font-semibold text-[#0F4C4C]">
                      {person.unit}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#526462]">
                    {person.designations}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#1B2A29]">
                    {isCampaignOnly ? '••••••••••' : `+91 ${person.phone}`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!isCampaignOnly ? (
                    <>
                      <a
                        href={`tel:+91${person.phone}`}
                        aria-label={`Call ${person.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F4C4C] text-white transition hover:bg-[#176B6B]"
                      >
                        <Phone className="h-4 w-4" />
                      </a>
                      <a
                        href={`https://wa.me/91${person.phone}?text=${waText}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`WhatsApp ${person.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white transition hover:bg-emerald-700"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </a>
                      <select
                        value={person.call_status || 'Pending'}
                        disabled={updatingId === person.id}
                        onChange={(e) => handleStatusChange(person.id, e.target.value)}
                        className={`rounded-xl border border-[#DDE5E2] px-2.5 py-2 text-xs font-semibold outline-none focus:border-[#0F4C4C] disabled:opacity-60 ${
                          STATUS_STYLES[person.call_status] || STATUS_STYLES.Pending
                        }`}
                      >
                        {CALL_STATUSES.map((s) => (
                          <option key={s} value={s} className="bg-white text-[#1B2A29]">
                            {s}
                          </option>
                        ))}
                      </select>
                    </>
                  ) : (
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                        STATUS_STYLES[person.call_status] || STATUS_STYLES.Pending
                      }`}
                    >
                      {person.call_status}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Numbered Pagination (1, 2, 3...) */}
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              type="button"
              onClick={() => setCurrentPage(page)}
              className={`h-8 min-w-8 cursor-pointer rounded-lg px-2 text-xs font-semibold transition ${
                page === safePage
                  ? 'bg-[#0F4C4C] text-white'
                  : 'border border-[#DDE5E2] bg-white text-[#526462] hover:border-[#0F4C4C]/40'
              }`}
            >
              {page}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
