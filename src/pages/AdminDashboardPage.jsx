import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Map,
  Users,
  PhoneCall,
  Download,
  Search,
  LogOut,
  Phone,
  MessageCircle,
  CheckCircle2,
  Clock,
  Send,
  AlertCircle,
  RotateCcw,
  ExternalLink,
  Settings,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  EVENT_INFO,
  ZONES,
  CALL_STATUSES,
  STATUS_STYLES,
  DEFAULT_WHATSAPP_TEMPLATE,
} from '../constants/eventConfig';
import {
  subscribeToRegistrations,
  updateRegistrationStatus,
  deleteRegistration,
  restoreRegistration,
  permanentlyDeleteRegistration,
  formatTimestamp,
} from '../lib/registrations';
import { exportRegistrationsToCsv } from '../utils/exportCsv';
import RegistrationModal from '../components/RegistrationModal';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'individuals', label: 'Registrations', icon: Users },
  { id: 'campaign', label: 'Campaign', icon: PhoneCall },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function fillTemplate(template, person) {
  return template
    .replaceAll('{name}', person?.fullName || '')
    .replaceAll('{zone}', person?.zone || '');
}

const SUPER_ADMIN_EMAILS = ['aslam946@gmail.com', 'adelsadiq5@gmail.com'];

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const isSuperAdmin = SUPER_ADMIN_EMAILS.includes(
    (user?.email || '').toLowerCase()
  );
  const isCampaignOnly = !isSuperAdmin;
  const visibleTabs = isCampaignOnly
    ? TABS.filter((t) => t.id === 'overview' || t.id === 'campaign')
    : TABS;
  const [activeTab, setActiveTab] = useState('overview');
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Shared filters
  const [zoneFilter, setZoneFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Campaign state
  const [campaignZone, setCampaignZone] = useState('All');
  const [campaignStatus, setCampaignStatus] = useState('Pending');
  const [messageTemplate, setMessageTemplate] = useState(DEFAULT_WHATSAPP_TEMPLATE);

  // Modal & toast
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [toast, setToast] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  useEffect(() => {
    const unsubscribe = subscribeToRegistrations(
      (items) => {
        setRegistrations(items);
        setLoading(false);
        setError('');
      },
      (err) => {
        setError(err?.message || 'Unable to load registrations from Firestore.');
        setLoading(false);
      }
    );
    return unsubscribe;
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  const activeRegistrations = useMemo(
    () => registrations.filter((r) => !r.deletedAt),
    [registrations]
  );

  const trashedRegistrations = useMemo(
    () => registrations.filter((r) => Boolean(r.deletedAt)),
    [registrations]
  );

  // Summary metrics
  const stats = useMemo(() => {
    const total = activeRegistrations.length;
    const pending = activeRegistrations.filter((r) => r.callStatus === 'Pending').length;
    const confirmed = activeRegistrations.filter(
      (r) => r.callStatus === 'Called - Confirmed'
    ).length;
    const whatsappSent = activeRegistrations.filter(
      (r) => r.callStatus === 'WhatsApp Sent'
    ).length;
    const notReachable = activeRegistrations.filter(
      (r) => r.callStatus === 'Not Reachable'
    ).length;
    const cancelled = activeRegistrations.filter((r) => r.callStatus === 'Cancelled').length;

    const zoneCounts = ZONES.map((zone) => {
      const zoneItems = activeRegistrations.filter((r) => r.zone === zone);
      return {
        zone,
        total: zoneItems.length,
        confirmed: zoneItems.filter((r) => r.callStatus === 'Called - Confirmed').length,
        pending: zoneItems.filter((r) => r.callStatus === 'Pending').length,
        percentage: total > 0 ? Math.round((zoneItems.length / total) * 100) : 0,
      };
    });

    return { total, pending, confirmed, whatsappSent, notReachable, cancelled, zoneCounts };
  }, [activeRegistrations]);

  // Filtered for Zone Report / Individuals
  const filteredRegistrations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeRegistrations.filter((r) => {
      const matchZone = zoneFilter === 'All' || r.zone === zoneFilter;
      const matchStatus = statusFilter === 'All' || r.callStatus === statusFilter;
      const matchQuery =
        !q ||
        r.fullName?.toLowerCase().includes(q) ||
        r.phone?.includes(q) ||
        r.registrationId?.toLowerCase().includes(q) ||
        r.unit?.toLowerCase().includes(q);
      return matchZone && matchStatus && matchQuery;
    });
  }, [activeRegistrations, zoneFilter, statusFilter, searchQuery]);

  // Filtered for Campaign tab
  const campaignList = useMemo(() => {
    return activeRegistrations.filter((r) => {
      const matchZone = campaignZone === 'All' || r.zone === campaignZone;
      const matchStatus = campaignStatus === 'All' || r.callStatus === campaignStatus;
      return matchZone && matchStatus;
    });
  }, [activeRegistrations, campaignZone, campaignStatus]);

  const handleQuickStatusChange = async (docId, newStatus) => {
    setUpdatingId(docId);
    try {
      await updateRegistrationStatus(docId, newStatus);
      showToast(`Status updated to "${newStatus}"`);
    } catch (err) {
      showToast(err?.message || 'Failed to update status');
    } finally {
      setUpdatingId('');
    }
  };

  const handleModalSave = async (docId, newStatus, remarks) => {
    await updateRegistrationStatus(docId, newStatus, remarks);
    showToast('Registration updated');
  };

  const handleDelete = async (docId) => {
    await deleteRegistration(docId);
    showToast('Moved to Trash');
  };

  const handleRestore = async (docId) => {
    await restoreRegistration(docId);
    showToast('Restored from Trash');
  };

  const handlePermanentDelete = async (docId, name) => {
    if (!window.confirm(`Permanently delete ${name}? This cannot be undone.`)) return;
    await permanentlyDeleteRegistration(docId);
    showToast('Permanently deleted');
  };

  return (
    <div className="min-h-screen bg-[#F8F9F5] text-[#1B2A29]">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#DDE5E2] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F4C4C] text-sm font-semibold text-[#F6ECD6]">
              G
            </span>
            <div className="min-w-0">
              <h1 className="truncate font-display text-base font-semibold text-[#1B2A29] sm:text-lg">
                {EVENT_INFO.title}
              </h1>
              <p className="truncate text-xs text-[#526462]">
                Admin Dashboard • {user?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isCampaignOnly && (
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                aria-label="Settings and Trash"
                title="Settings / Trash"
                className={`relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border transition ${
                  activeTab === 'settings'
                    ? 'border-[#0F4C4C] bg-[#0F4C4C] text-white'
                    : 'border-[#DDE5E2] text-[#526462] hover:border-[#0F4C4C]/40 hover:text-[#0F4C4C]'
                }`}
              >
                <Settings className="h-4 w-4" />
                {trashedRegistrations.length > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                    {trashedRegistrations.length}
                  </span>
                )}
              </button>
            )}
            <Link
              to="/"
              className="hidden items-center gap-1.5 rounded-xl border border-[#DDE5E2] px-3 py-2 text-xs font-medium text-[#526462] transition hover:border-[#0F4C4C]/40 hover:text-[#0F4C4C] sm:inline-flex"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Public page
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#DDE5E2] px-3 py-2 text-xs font-medium text-[#1B2A29] transition hover:bg-[#F8F9F5]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </div>

        {/* Compact Header (top tabs moved to floating bottom bar) */}
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 pt-6 pb-28 sm:px-6 sm:pt-8">
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">Firestore connection issue</p>
              <p className="mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-[#526462]">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#DDE5E2] border-t-[#0F4C4C]" />
            <p className="mt-3 text-sm">Loading registrations…</p>
          </div>
        ) : (
          <>
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Summary Cards */}
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  <div className="rounded-2xl border border-[#DDE5E2] bg-white p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-[#526462]">Total Registrations</p>
                      <Users className="h-4 w-4 text-[#0F4C4C]" />
                    </div>
                    <p className="mt-2 font-display text-3xl font-semibold text-[#1B2A29]">
                      {stats.total}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#DDE5E2] bg-white p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-[#526462]">Pending Calls</p>
                      <Clock className="h-4 w-4 text-amber-600" />
                    </div>
                    <p className="mt-2 font-display text-3xl font-semibold text-amber-700">
                      {stats.pending}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#DDE5E2] bg-white p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-[#526462]">Confirmed</p>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    </div>
                    <p className="mt-2 font-display text-3xl font-semibold text-emerald-700">
                      {stats.confirmed}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#DDE5E2] bg-white p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-[#526462]">WhatsApp Sent</p>
                      <Send className="h-4 w-4 text-sky-600" />
                    </div>
                    <p className="mt-2 font-display text-3xl font-semibold text-sky-700">
                      {stats.whatsappSent}
                    </p>
                  </div>
                </div>

                {/* Zone Breakdown */}
                <div className="rounded-2xl border border-[#DDE5E2] bg-white p-6">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display text-lg font-semibold text-[#1B2A29]">
                        Zone-wise breakdown
                      </h2>
                      <p className="text-xs text-[#526462]">
                        Share of total registrations across all zones
                      </p>
                    </div>
                    {!isCampaignOnly && (
                      <button
                        type="button"
                        onClick={() => exportRegistrationsToCsv(registrations, 'all-registrations')}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0F4C4C] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#176B6B]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Export CSV
                      </button>
                    )}
                  </div>

                  <div className="space-y-4">
                    {stats.zoneCounts.map((item) => (
                      <div key={item.zone}>
                        <div className="mb-1.5 flex items-center justify-between text-sm">
                          <span className="font-medium text-[#1B2A29]">{item.zone}</span>
                          <span className="text-xs text-[#526462]">
                            <strong className="text-[#1B2A29]">{item.total}</strong> total •{' '}
                            {item.confirmed} confirmed • {item.pending} pending
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EEF2EF]">
                          <div
                            className="h-full rounded-full bg-[#0F4C4C] transition-all duration-500"
                            style={{ width: `${item.percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ZONE REPORT TAB */}
            {activeTab === 'zones' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#1B2A29]">
                      Zone-wise report
                    </h2>
                    <p className="text-sm text-[#526462]">
                      Filter registrations by zone and export reports to CSV/Excel.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={zoneFilter}
                      onChange={(e) => setZoneFilter(e.target.value)}
                      className="rounded-xl border border-[#DDE5E2] bg-white px-3.5 py-2 text-sm font-medium outline-none focus:border-[#0F4C4C]"
                    >
                      <option value="All">All Zones</option>
                      {ZONES.map((z) => (
                        <option key={z} value={z}>
                          {z}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        exportRegistrationsToCsv(
                          filteredRegistrations,
                          zoneFilter === 'All'
                            ? 'all-zones-report'
                            : `${zoneFilter.toLowerCase()}-zone-report`
                        )
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0F4C4C] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#176B6B]"
                    >
                      <Download className="h-4 w-4" />
                      Export CSV
                    </button>
                  </div>
                </div>

                {/* Mini summary for selected zone */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="rounded-2xl border border-[#DDE5E2] bg-white p-4">
                    <p className="text-xs text-[#526462]">Showing</p>
                    <p className="mt-1 font-display text-2xl font-semibold">
                      {filteredRegistrations.length}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#DDE5E2] bg-white p-4">
                    <p className="text-xs text-[#526462]">Pending</p>
                    <p className="mt-1 font-display text-2xl font-semibold text-amber-700">
                      {filteredRegistrations.filter((r) => r.callStatus === 'Pending').length}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#DDE5E2] bg-white p-4">
                    <p className="text-xs text-[#526462]">Confirmed</p>
                    <p className="mt-1 font-display text-2xl font-semibold text-emerald-700">
                      {
                        filteredRegistrations.filter(
                          (r) => r.callStatus === 'Called - Confirmed'
                        ).length
                      }
                    </p>
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-[#DDE5E2] bg-white">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-[#DDE5E2] bg-[#F8F9F5] text-xs font-semibold text-[#526462]">
                        <tr>
                          <th className="px-4 py-3">Reg ID</th>
                          <th className="px-4 py-3">Name</th>
                          <th className="px-4 py-3">Mobile</th>
                          <th className="px-4 py-3">Zone</th>
                          <th className="px-4 py-3">Unit</th>
                          <th className="px-4 py-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF2EF]">
                        {filteredRegistrations.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-4 py-10 text-center text-[#526462]">
                              No registrations found for this zone.
                            </td>
                          </tr>
                        ) : (
                          filteredRegistrations.map((person) => (
                            <tr
                              key={person.id}
                              onClick={() => setSelectedPerson(person)}
                              className="cursor-pointer transition hover:bg-[#F8F9F5]"
                            >
                              <td className="whitespace-nowrap px-4 py-3 font-medium text-[#0F4C4C]">
                                {person.registrationId}
                              </td>
                              <td className="whitespace-nowrap px-4 py-3 font-medium text-[#1B2A29]">
                                {person.fullName}
                              </td>
                              <td className="whitespace-nowrap px-4 py-3 text-[#526462]">
                                +91 {person.phone}
                              </td>
                              <td className="whitespace-nowrap px-4 py-3 text-[#526462]">
                                {person.zone}
                              </td>
                              <td className="whitespace-nowrap px-4 py-3 text-[#526462]">
                                {person.unit}
                              </td>
                              <td className="whitespace-nowrap px-4 py-3">
                                <span
                                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
                                    STATUS_STYLES[person.callStatus] || STATUS_STYLES.Pending
                                  }`}
                                >
                                  {person.callStatus}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* INDIVIDUALS TAB */}
            {activeTab === 'individuals' && (
              <div className="space-y-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="relative flex-1 max-w-md">
                    <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8A9B96]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search name, phone, unit, or Reg ID…"
                      className="w-full rounded-xl border border-[#DDE5E2] bg-white py-2.5 pr-4 pl-10 text-sm outline-none focus:border-[#0F4C4C] focus:ring-2 focus:ring-[#0F4C4C]/15"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={zoneFilter}
                      onChange={(e) => setZoneFilter(e.target.value)}
                      className="rounded-xl border border-[#DDE5E2] bg-white px-3 py-2 text-sm outline-none focus:border-[#0F4C4C]"
                    >
                      <option value="All">All Zones</option>
                      {ZONES.map((z) => (
                        <option key={z} value={z}>
                          {z}
                        </option>
                      ))}
                    </select>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="rounded-xl border border-[#DDE5E2] bg-white px-3 py-2 text-sm outline-none focus:border-[#0F4C4C]"
                    >
                      <option value="All">All Statuses</option>
                      {CALL_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Delegate Cards Grid */}
                {filteredRegistrations.length === 0 ? (
                  <div className="rounded-2xl border border-[#DDE5E2] bg-white px-4 py-12 text-center text-sm text-[#526462]">
                    No matching registrations found.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {filteredRegistrations.map((person) => {
                      const waText = encodeURIComponent(fillTemplate(messageTemplate, person));
                      const waNumber = person.whatsapp || person.phone;
                      return (
                        <div
                          key={person.id}
                          className="flex flex-col justify-between rounded-2xl border border-[#DDE5E2] bg-white p-5 shadow-xs transition hover:border-[#0F4C4C]/35"
                        >
                          <div
                            onClick={() => setSelectedPerson(person)}
                            className="cursor-pointer"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-[11px] font-semibold tracking-wide text-[#0F4C4C]">
                                  {person.registrationId}
                                </p>
                                <h3 className="mt-0.5 truncate font-display text-lg font-semibold text-[#1B2A29]">
                                  {person.fullName}
                                </h3>
                              </div>
                              <span
                                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                                  STATUS_STYLES[person.callStatus] || STATUS_STYLES.Pending
                                }`}
                              >
                                {person.callStatus}
                              </span>
                            </div>

                            <div className="mt-3 space-y-1 text-xs text-[#526462]">
                              <p>
                                <span className="font-medium text-[#1B2A29]">{person.category}</span>
                                {person.sex ? ` • ${person.sex}` : ''}
                              </p>
                              <p>
                                {person.zone} • {person.unit}
                              </p>
                              {person.place && <p>{person.place}</p>}
                              <p className="pt-1 font-medium text-[#1B2A29]">+91 {person.phone}</p>
                            </div>
                          </div>

                          <div className="mt-4 flex items-center gap-2 border-t border-[#EEF2EF] pt-3.5">
                            <a
                              href={`tel:+91${person.phone}`}
                              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0F4C4C] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#176B6B]"
                            >
                              <Phone className="h-3.5 w-3.5" />
                              Call
                            </a>
                            <a
                              href={`https://wa.me/91${waNumber}?text=${waText}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              WhatsApp
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* SETTINGS / TRASH TAB */}
            {activeTab === 'settings' && !isCampaignOnly && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#1B2A29]">
                      Settings — Trash
                    </h2>
                    <p className="text-sm text-[#526462]">
                      Deleted registrations are stored here. Restore them anytime or delete permanently.
                    </p>
                  </div>
                  <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                    {trashedRegistrations.length} item(s) in Trash
                  </span>
                </div>

                {trashedRegistrations.length === 0 ? (
                  <div className="rounded-2xl border border-[#DDE5E2] bg-white p-12 text-center text-sm text-[#526462]">
                    Trash is empty.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {trashedRegistrations.map((person) => (
                      <div
                        key={person.id}
                        className="flex flex-col justify-between rounded-2xl border border-rose-200 bg-white p-5"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-[11px] font-semibold text-rose-700">
                                {person.registrationId}
                              </p>
                              <h3 className="mt-0.5 truncate font-display text-lg font-semibold text-[#1B2A29]">
                                {person.fullName}
                              </h3>
                            </div>
                            <span className="shrink-0 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                              Deleted
                            </span>
                          </div>
                          <div className="mt-2 space-y-1 text-xs text-[#526462]">
                            <p>+91 {person.phone}</p>
                            <p>
                              {person.zone} • {person.unit}
                            </p>
                            <p>Deleted: {formatTimestamp(person.deletedAt)}</p>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center gap-2 border-t border-[#EEF2EF] pt-3.5">
                          <button
                            type="button"
                            onClick={() => handleRestore(person.id)}
                            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0F4C4C] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#176B6B]"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Restore
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePermanentDelete(person.id, person.fullName)}
                            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* CALL & WHATSAPP CAMPAIGN TAB */}
            {activeTab === 'campaign' && (
              <div className="space-y-6">
                {/* Template Editor */}
                <div className="rounded-2xl border border-[#DDE5E2] bg-white p-5 sm:p-6">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-lg font-semibold text-[#1B2A29]">
                        WhatsApp message template
                      </h2>
                      <p className="text-xs text-[#526462]">
                        Use <code className="rounded bg-[#EEF2EF] px-1.5 py-0.5">{'{name}'}</code>{' '}
                        and <code className="rounded bg-[#EEF2EF] px-1.5 py-0.5">{'{zone}'}</code>{' '}
                        to personalize every message automatically.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMessageTemplate(DEFAULT_WHATSAPP_TEMPLATE)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#DDE5E2] px-3 py-1.5 text-xs font-medium text-[#526462] transition hover:bg-[#F8F9F5]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset default
                    </button>
                  </div>

                  <textarea
                    rows={5}
                    value={messageTemplate}
                    onChange={(e) => setMessageTemplate(e.target.value)}
                    className="w-full rounded-xl border border-[#DDE5E2] bg-[#F8F9F5]/60 p-3.5 text-sm leading-relaxed text-[#1B2A29] outline-none transition focus:border-[#0F4C4C] focus:bg-white focus:ring-2 focus:ring-[#0F4C4C]/15"
                  />
                </div>

                {/* Campaign Filters */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-medium text-[#1B2A29]">
                    Showing <strong>{campaignList.length}</strong> contacts
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={campaignZone}
                      onChange={(e) => setCampaignZone(e.target.value)}
                      className="rounded-xl border border-[#DDE5E2] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#0F4C4C]"
                    >
                      <option value="All">All Zones</option>
                      {ZONES.map((z) => (
                        <option key={z} value={z}>
                          {z}
                        </option>
                      ))}
                    </select>
                    <select
                      value={campaignStatus}
                      onChange={(e) => setCampaignStatus(e.target.value)}
                      className="rounded-xl border border-[#DDE5E2] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#0F4C4C]"
                    >
                      <option value="All">All Statuses</option>
                      {CALL_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Campaign Rows */}
                <div className="space-y-3">
                  {campaignList.length === 0 ? (
                    <div className="rounded-2xl border border-[#DDE5E2] bg-white p-10 text-center text-sm text-[#526462]">
                      No contacts match these filters. You are all caught up!
                    </div>
                  ) : (
                    campaignList.map((person) => {
                      const waText = encodeURIComponent(fillTemplate(messageTemplate, person));
                      return (
                        <div
                          key={person.id}
                          className="flex flex-col gap-4 rounded-2xl border border-[#DDE5E2] bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                        >
                          <div
                            onClick={() => !isCampaignOnly && setSelectedPerson(person)}
                            className={`min-w-0 ${isCampaignOnly ? '' : 'cursor-pointer'}`}
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-semibold text-[#1B2A29]">{person.fullName}</h3>
                              <span className="rounded-md bg-[#EEF2EF] px-2 py-0.5 text-[11px] font-medium text-[#0F4C4C]">
                                {person.zone}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-[#526462]">
                              {isCampaignOnly ? '••••••••••' : `+91 ${person.phone}`} • {person.unit} • {person.registrationId}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {!isCampaignOnly ? (
                              <>
                                <a
                                  href={`tel:+91${person.phone}`}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F4C4C] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#176B6B]"
                                >
                                  <Phone className="h-3.5 w-3.5" />
                                  Call
                                </a>
                                <a
                                  href={`https://wa.me/91${person.phone}?text=${waText}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                                >
                                  <MessageCircle className="h-3.5 w-3.5" />
                                  WhatsApp
                                </a>
                                <select
                                  aria-label={`Update status for ${person.fullName}`}
                                  value={person.callStatus || 'Pending'}
                                  disabled={updatingId === person.id}
                                  onChange={(e) =>
                                    handleQuickStatusChange(person.id, e.target.value)
                                  }
                                  className={`rounded-xl border border-[#DDE5E2] px-3 py-2 text-xs font-semibold outline-none focus:border-[#0F4C4C] disabled:opacity-60 ${
                                    STATUS_STYLES[person.callStatus] || STATUS_STYLES.Pending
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
                                  STATUS_STYLES[person.callStatus] || STATUS_STYLES.Pending
                                }`}
                              >
                                {person.callStatus}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Floating App-Style Bottom Navigation Bar */}
      <nav
        aria-label="Admin navigation"
        className="fixed right-0 bottom-0 left-0 z-40 flex justify-center px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
      >
        <div
          className={`flex w-full items-center justify-around rounded-2xl border border-[#DDE5E2] bg-white/95 p-1.5 shadow-xl shadow-[#0F4C4C]/15 backdrop-blur-md ${
            isCampaignOnly ? 'max-w-[260px]' : 'max-w-md'
          }`}
        >
          {visibleTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex min-h-[48px] flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition active:scale-95 ${
                  isActive
                    ? 'bg-[#0F4C4C] text-white shadow-sm'
                    : 'text-[#526462] hover:bg-[#F8F9F5] hover:text-[#0F4C4C]'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
                <span>{tab.label}</span>
                {tab.id === 'campaign' && stats.pending > 0 && !isActive && (
                  <span className="absolute top-1.5 right-3 h-2 w-2 rounded-full bg-amber-500" />
                )}
                {tab.id === 'settings' && trashedRegistrations.length > 0 && !isActive && (
                  <span className="absolute top-1.5 right-3 h-2 w-2 rounded-full bg-rose-500" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Details & Remarks Modal */}
      <RegistrationModal
        registration={selectedPerson}
        whatsappMessage={
          selectedPerson ? fillTemplate(messageTemplate, selectedPerson) : ''
        }
        onClose={() => setSelectedPerson(null)}
        onSave={handleModalSave}
        onDelete={handleDelete}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed right-5 bottom-5 z-50 rounded-xl bg-[#1B2A29] px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
