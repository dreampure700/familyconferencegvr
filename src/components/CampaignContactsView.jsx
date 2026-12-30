import { useEffect, useMemo, useState } from 'react';
import { Phone, MessageCircle, Search, Trash2, Download } from 'lucide-react';
import { supabase } from '../lib/supabase';
import {
  CALL_STATUSES,
  STATUS_STYLES,
  DEFAULT_WHATSAPP_TEMPLATE,
} from '../constants/eventConfig';

const WINGS = [
  'All',
  'Wisdom',
  'Youth',
  'Students',
  'Women',
  'Girls',
  'Balavedi',
  'Girls Conference 2026',
  'Wisdom Women Conference 2026',
  'Thanmiya',
  'Teenspace 2026',
];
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

function getTopDesignation(designations) {
  if (!designations) return '';
  const list = String(designations)
    .split(',')
    .map((d) => d.trim())
    .filter(Boolean);
  return list[0] || '';
}

function buildWaMessage(primaryName, otherNames = []) {
  const isFamily = otherNames.length > 0;
  const inviteLine = isFamily
    ? `നിങ്ങളോടൊപ്പം *${otherNames.join(', ')}* എന്നിവരെയും കുടുംബം മുഴുവനും പ്രോഗ്രാമിലേക്ക് കൂട്ടിക്കൊണ്ടുവരാൻ സ്നേഹപൂർവ്വം ക്ഷണിക്കുന്നു. നമുക്കറിയാവുന്ന കുടുംബങ്ങളിലേക്കും ഈ ക്ഷണം എത്തിക്കുക.`
    : `കുടുംബസമേതം എത്തിച്ചേരുവാൻ സ്നേഹപൂർവ്വം ക്ഷണിക്കുന്നു. നമുക്കറിയാവുന്ന കുടുംബങ്ങളിലേക്കും ഈ ക്ഷണം എത്തിക്കുക.`;

  return (
    `അസ്സലാമു അലൈക്കും,\n` +
    `പ്രിയപ്പെട്ട *${primaryName || ''}*.\n\n` +
    `കുടുംബമാണ് ഒരു സമൂഹത്തിന്റെ അടിത്തറ. എന്നാൽ ഇന്ന് കുടുംബബന്ധങ്ങൾ നേരിടുന്ന വെല്ലുവിളികൾ ചെറുതല്ല. അവയ്ക്ക് ഇസ്‌ലാമിന്റെ മാർഗ്ഗദർശനം കൊണ്ട് ഉത്തരം കണ്ടെത്തുക എന്ന ലക്ഷ്യത്തോടെയാണ് ഈ പരിപാടി ഒരുക്കുന്നത്.\n\n` +
    `ഈ ലക്ഷ്യത്തോടെ വിസ്ഡം ഗുരുവായൂർ മണ്ഡലം സംഘടിപ്പിക്കുന്ന ഫാമിലി കോൺഫറൻസ്:\n\n` +
    `✿ *ദി സൊല്യൂഷൻ — ഫാമിലി കോൺഫറൻസ്* ✿\n\n` +
    `📌 കുടുംബം: മാറുന്ന കാലവും പ്രവണതകളും\n` +
    `ഷിഹാബ് എടക്കര\n\n` +
    `📌 മാതാപിതാക്കൾ: സ്നേഹവും പരിചരണവും\n` +
    `ജാഫർ സലഫി\n\n` +
    `📌 വിവാഹ വിശുദ്ധി: സന്തുഷ്ട കുടുംബത്തിന്റെ അടിസ്ഥാനം\n` +
    `ടി.കെ. അഷ്റഫ്\n\n` +
    `📅 തീയതി: 2027 ജനുവരി 3 (ഞായർ)\n` +
    `⏰ സമയം: വൈകിട്ട് 6.45\n` +
    `📍 വേദി: വടക്കേക്കാട്, നാലാം കല്ല്\n\n` +
    `${inviteLine}\n\n` +
    `FB: https://www.facebook.com/share/1AevMtiCAL/\n\n` +
    `🔗 രജിസ്ട്രേഷൻ ലിങ്ക്:\n` +
    `https://familycon-gvr.vercel.app/\n\n` +
    `സസ്നേഹം,\n` +
    `വിസ്ഡം ഗുരുവായൂർ മണ്ഡലം`
  );
}

export default function CampaignContactsView({
  isCampaignOnly,
  campaignRole = 'all',
  showToast,
}) {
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

  const allowedWings = useMemo(() => {
    if (campaignRole === 'women') {
      return [
        'All',
        'Women',
        'Girls',
        'Girls Conference 2026',
        'Wisdom Women Conference 2026',
      ];
    }
    if (campaignRole === 'wisdom') {
      return ['All', 'Wisdom', 'Youth', 'Students', 'Thanmiya', 'Teenspace 2026'];
    }
    return WINGS;
  }, [campaignRole]);

  const roleMatchesContact = (c) => {
    if (campaignRole === 'women') {
      return (
        c.wing === 'Women' ||
        c.wing === 'Girls' ||
        Boolean(c.girls_conference_2026) ||
        Boolean(c.women_conference_2026)
      );
    }
    if (campaignRole === 'wisdom') {
      const isWomenOnly =
        c.wing === 'Women' ||
        c.wing === 'Girls' ||
        c.designations === 'Girls Conference Participant' ||
        c.designations === 'Wisdom Women Conference Participant';
      if (isWomenOnly) return false;
      return (
        c.wing === 'Wisdom' ||
        c.wing === 'Youth' ||
        c.wing === 'Students' ||
        Boolean(c.thanmiya) ||
        Boolean(c.teenspace_2026)
      );
    }
    return true;
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return contacts.filter((c) => {
      if (c.deleted_at) return false;
      if (!roleMatchesContact(c)) return false;
      const isExternalParticipant =
        c.designations === 'Girls Conference Participant' ||
        c.designations === 'Wisdom Women Conference Participant' ||
        c.designations === 'Thanmiya Participant' ||
        c.designations === 'Teenspace 2026 Participant';
      const matchWing =
        wingFilter === 'All'
          ? true
          : wingFilter === 'Girls Conference 2026'
          ? Boolean(c.girls_conference_2026)
          : wingFilter === 'Wisdom Women Conference 2026'
          ? Boolean(c.women_conference_2026)
          : wingFilter === 'Thanmiya'
          ? Boolean(c.thanmiya)
          : wingFilter === 'Teenspace 2026'
          ? Boolean(c.teenspace_2026)
          : c.wing === wingFilter && !isExternalParticipant;
      const matchUnit = unitFilter === 'All' || c.unit === unitFilter;
      const matchStatus = statusFilter === 'All' || c.call_status === statusFilter;
      const matchSearch =
        !q ||
        c.name?.toLowerCase().includes(q) ||
        c.campaign_id?.toLowerCase().includes(q) ||
        c.designations?.toLowerCase().includes(q) ||
        c.unit?.toLowerCase().includes(q);
      return matchWing && matchUnit && matchStatus && matchSearch;
    });
  }, [contacts, wingFilter, unitFilter, statusFilter, searchQuery, campaignRole]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, safePage, pageSize]);

  // Group active contacts by phone number to detect shared family numbers
  const phoneGroups = useMemo(() => {
    const map = {};
    contacts.forEach((c) => {
      if (c.deleted_at || !c.phone) return;
      if (!map[c.phone]) map[c.phone] = [];
      map[c.phone].push(c);
    });
    return map;
  }, [contacts]);

  const handleMarkAction = async (id, field, value = true, phone = null) => {
    setUpdatingId(id);
    // When marking Called or WhatsApp Sent on a shared family number,
    // mark ALL members sharing that phone number together.
    const group = value && phone && phoneGroups[phone] ? phoneGroups[phone] : null;
    const targetIds =
      group && group.length > 1 ? group.map((m) => m.id) : [id];

    const { error } = await supabase
      .from('campaign_contacts')
      .update({ [field]: value, updated_at: new Date().toISOString() })
      .in('id', targetIds);
    setUpdatingId('');
    if (error) {
      showToast(error.message || 'Failed to update');
      return;
    }
    setContacts((prev) =>
      prev.map((c) => (targetIds.includes(c.id) ? { ...c, [field]: value } : c))
    );
    if (value && targetIds.length > 1) {
      showToast(
        field === 'called'
          ? `Marked ${targetIds.length} family members as Called ✓`
          : `Marked ${targetIds.length} family members as WhatsApp Sent ✓`
      );
    } else {
      showToast(
        value
          ? field === 'called'
            ? 'Marked as Called ✓'
            : 'Marked as WhatsApp Sent ✓'
          : field === 'called'
          ? 'Called mark removed'
          : 'WhatsApp mark removed'
      );
    }
  };

  const handleMoveToTrash = async (id, name) => {
    if (!window.confirm(`Move ${name} to Trash?`)) return;
    const { error } = await supabase
      .from('campaign_contacts')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);
    if (error) {
      showToast(error.message || 'Failed to delete');
      return;
    }
    setContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, deleted_at: new Date().toISOString() } : c))
    );
    showToast('Moved to Trash');
  };

  const campaignStats = useMemo(() => {
    const total = filtered.length;
    const called = filtered.filter((c) => Boolean(c.called)).length;
    const waSent = filtered.filter((c) => Boolean(c.whatsapp_sent)).length;
    return {
      total,
      called,
      waSent,
      calledPct: total > 0 ? Math.round((called / total) * 100) : 0,
      waPct: total > 0 ? Math.round((waSent / total) * 100) : 0,
    };
  }, [filtered]);

  const handleExportCsv = () => {
    const csvEsc = (val) => `"${String(val ?? '').replaceAll('"', '""')}"`;
    const headers = [
      'Campaign ID',
      'Name',
      'Phone',
      'Member Status',
      'Wing',
      'Unit',
      'Top Designation',
      'Extra Program Tags',
      'Called',
      'WhatsApp Sent',
    ];
    const rows = filtered.map((c) => {
      const isExternal =
        c.designations === 'Girls Conference Participant' ||
        c.designations === 'Wisdom Women Conference Participant' ||
        c.designations === 'Thanmiya Participant' ||
        c.designations === 'Teenspace 2026 Participant';
      const extraTags = [
        c.girls_conference_2026 ? 'Girls Conference 2026' : '',
        c.women_conference_2026 ? 'Wisdom Women Conference 2026' : '',
        c.thanmiya ? 'Thanmiya' : '',
        c.teenspace_2026 ? 'Teenspace 2026' : '',
      ]
        .filter(Boolean)
        .join(', ');
      return [
        c.campaign_id || '',
        c.name || '',
        c.phone || '',
        isExternal ? 'Not a Member' : 'Member',
        c.wing || '',
        c.unit || '',
        getTopDesignation(c.designations),
        extraTags,
        c.called ? 'Yes' : 'No',
        c.whatsapp_sent ? 'Yes' : 'No',
      ]
        .map(csvEsc)
        .join(',');
    });
    const csv = '\uFEFF' + [headers.map(csvEsc).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `guruvayur-campaign-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${filtered.length} contacts CSV`);
  };

  const handleWhatsAppShare = (person, _groupNames, waText) => {
    handleMarkAction(person.id, 'whatsapp_sent', true, person.phone);
    window.open(
      `https://wa.me/91${person.phone}?text=${waText}`,
      '_blank',
      'noopener,noreferrer'
    );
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
      {/* Live Campaign Summary Report (updates per unit/wing filter) */}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-2xl border border-[#DDE5E2] bg-white p-3 text-center">
          <p className="text-[10px] font-medium text-[#526462] sm:text-xs">Total</p>
          <p className="mt-0.5 font-display text-2xl font-bold text-[#1B2A29]">
            {campaignStats.total}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3 text-center">
          <p className="text-[10px] font-medium text-emerald-700 sm:text-xs">Called</p>
          <p className="mt-0.5 font-display text-xl font-bold text-emerald-800 sm:text-2xl">
            {campaignStats.called}/{campaignStats.total}
          </p>
          <p className="text-[10px] font-semibold text-emerald-700">
            {campaignStats.calledPct}%
          </p>
        </div>
        <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-3 text-center">
          <p className="text-[10px] font-medium text-sky-700 sm:text-xs">WhatsApp</p>
          <p className="mt-0.5 font-display text-xl font-bold text-sky-800 sm:text-2xl">
            {campaignStats.waSent}/{campaignStats.total}
          </p>
          <p className="text-[10px] font-semibold text-sky-700">
            {campaignStats.waPct}%
          </p>
        </div>
      </div>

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

        <div className="flex w-full items-center gap-2 sm:max-w-md">
          <div className="relative flex-1">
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
          {!isCampaignOnly && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#0F4C4C] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#176B6B]"
              title="Download Campaign CSV"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">CSV</span>
            </button>
          )}
        </div>
      </div>

      {/* Wing Filter Chips */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {allowedWings.map((w) => {
          const roleContacts = contacts.filter(
            (c) => !c.deleted_at && roleMatchesContact(c)
          );
          const count =
            w === 'All'
              ? roleContacts.length
              : w === 'Girls Conference 2026'
              ? roleContacts.filter((c) => Boolean(c.girls_conference_2026)).length
              : w === 'Wisdom Women Conference 2026'
              ? roleContacts.filter((c) => Boolean(c.women_conference_2026)).length
              : w === 'Thanmiya'
              ? roleContacts.filter((c) => Boolean(c.thanmiya)).length
              : w === 'Teenspace 2026'
              ? roleContacts.filter((c) => Boolean(c.teenspace_2026)).length
              : roleContacts.filter(
                  (c) =>
                    c.wing === w &&
                    c.designations !== 'Girls Conference Participant' &&
                    c.designations !== 'Wisdom Women Conference Participant' &&
                    c.designations !== 'Thanmiya Participant' &&
                    c.designations !== 'Teenspace 2026 Participant'
                ).length;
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

      {/* Unit & Batch Size Filters */}
      <div className="grid grid-cols-2 gap-2">
        <select
          value={unitFilter}
          onChange={(e) => {
            setUnitFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="rounded-xl border border-[#DDE5E2] bg-white px-3 py-2 text-xs font-medium outline-none focus:border-[#0F4C4C]"
        >
          {UNITS.map((u) => (
            <option key={u} value={u}>
              {u === 'All' ? 'All Units' : u}
            </option>
          ))}
        </select>

        <select
          value={pageSize}
          onChange={(e) => {
            setPageSize(Number(e.target.value));
            setCurrentPage(1);
          }}
          className="rounded-xl border border-[#DDE5E2] bg-white px-3 py-2 text-xs font-medium outline-none focus:border-[#0F4C4C]"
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
            const sharedGroup = phoneGroups[person.phone] || [person];
            const isShared = sharedGroup.length > 1;
            const groupNames = sharedGroup.map((m) => m.name);
            const otherNames = sharedGroup
              .filter((m) => m.id !== person.id)
              .map((m) => m.name);
            const waText = encodeURIComponent(
              buildWaMessage(person.name, otherNames)
            );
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
                    {person.designations !== 'Girls Conference Participant' &&
                    person.designations !== 'Wisdom Women Conference Participant' &&
                    person.designations !== 'Thanmiya Participant' &&
                    person.designations !== 'Teenspace 2026 Participant' ? (
                      <>
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-200">
                          Member
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
                            WING_STYLES[person.wing] || 'bg-slate-50 text-slate-700 ring-slate-200'
                          }`}
                        >
                          {person.wing}
                        </span>
                      </>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 ring-1 ring-inset ring-slate-200">
                        Not a Member
                      </span>
                    )}
                    <span className="rounded-md bg-[#EEF2EF] px-2 py-0.5 text-[10px] font-semibold text-[#0F4C4C]">
                      {person.unit}
                    </span>
                    {person.girls_conference_2026 && (
                      <span className="rounded-full bg-fuchsia-50 px-2 py-0.5 text-[10px] font-semibold text-fuchsia-800 ring-1 ring-inset ring-fuchsia-200">
                        Girls Conference 2026
                      </span>
                    )}
                    {person.women_conference_2026 && (
                      <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-800 ring-1 ring-inset ring-rose-200">
                        Wisdom Women Conference 2026
                      </span>
                    )}
                    {person.thanmiya && (
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-200">
                        Thanmiya
                      </span>
                    )}
                    {person.teenspace_2026 && (
                      <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-800 ring-1 ring-inset ring-sky-200">
                        Teenspace 2026
                      </span>
                    )}
                    {isShared && (
                      <span
                        title={`Shared with: ${groupNames.join(', ')}`}
                        className="rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-semibold text-orange-800 ring-1 ring-inset ring-orange-200"
                      >
                        👨‍👩‍👧 {sharedGroup.length} in family
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#526462]">
                    {getTopDesignation(person.designations)}
                  </p>
                  {isShared && (
                    <p className="mt-0.5 text-[11px] text-orange-700">
                      Same number: {groupNames.filter((n) => n !== person.name).join(', ')}
                    </p>
                  )}
                  <div className="mt-0.5 flex flex-wrap items-center gap-2">
                    <p className="text-xs font-medium text-[#1B2A29]">
                      {isCampaignOnly ? '••••••••••' : `+91 ${person.phone}`}
                    </p>
                    {person.called && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                        Called ✓
                        <button
                          type="button"
                          onClick={() => handleMarkAction(person.id, 'called', false)}
                          aria-label="Remove Called mark"
                          className="cursor-pointer rounded-full px-0.5 text-emerald-700 hover:bg-emerald-200/70"
                        >
                          ×
                        </button>
                      </span>
                    )}
                    {person.whatsapp_sent && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700 ring-1 ring-inset ring-sky-200">
                        WhatsApp Sent ✓
                        <button
                          type="button"
                          onClick={() =>
                            handleMarkAction(person.id, 'whatsapp_sent', false)
                          }
                          aria-label="Remove WhatsApp Sent mark"
                          className="cursor-pointer rounded-full px-0.5 text-sky-700 hover:bg-sky-200/70"
                        >
                          ×
                        </button>
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={`tel:+91${person.phone}`}
                    onClick={() => handleMarkAction(person.id, 'called', true, person.phone)}
                    aria-label={`Call ${person.name}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F4C4C] text-white transition hover:bg-[#176B6B]"
                  >
                    <Phone className="h-4 w-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => handleWhatsAppShare(person, groupNames, waText)}
                    aria-label={`WhatsApp ${person.name}`}
                    title="Send Invite on WhatsApp"
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-emerald-600 text-white transition hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                  </button>
                  {!isCampaignOnly && (
                    <button
                      type="button"
                      onClick={() => handleMoveToTrash(person.id, person.name)}
                      aria-label={`Move ${person.name} to Trash`}
                      title="Move to Trash"
                      className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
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
