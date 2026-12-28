import { useEffect, useMemo, useState } from 'react';
import { Users, CalendarCheck, History, Target, Pencil, Check, X, MessageCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { DESIGNATIONS } from '../constants/eventConfig';

export const UNIT_CLUSTERS = [
  { key: 'VADAKKEKAD', label: 'വടക്കേക്കാട് (Vadakkekkad)' },
  { key: 'PUNNAYOORKULAM', label: 'പുന്നയൂർക്കുളം (Punnayurkulam)' },
  { key: 'KOCHANNOOR', label: 'കൊച്ചന്നൂർ (Kochannoor)' },
  { key: 'PILLAKKAD', label: 'പിള്ളക്കാട് (Pillakkad)' },
];

export const PANCHAYATH_TO_UNIT = {
  'വടക്കേക്കാട് (Vadakkekkad)': 'VADAKKEKAD',
  'പുന്നയൂർ (Punnayur)': 'VADAKKEKAD',
  'പുന്നയൂർക്കുളം (Punnayurkulam)': 'PUNNAYOORKULAM',
  'ഗുരുവായൂർ മുൻസിപ്പാലിറ്റി (Guruvayoor)': 'KOCHANNOOR',
  'ഒരുമനയൂർ (Orumanayur)': 'KOCHANNOOR',
  'ചാവക്കാട് മുൻസിപ്പാലിറ്റി (Chavakkad)': 'PILLAKKAD',
  'കടപ്പുറം (Kadappuram)': 'PILLAKKAD',
  'പാവറട്ടി (Pavaratty)': 'PILLAKKAD',
};

function isSameLocalDay(dateStr, refDate) {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  return (
    d.getFullYear() === refDate.getFullYear() &&
    d.getMonth() === refDate.getMonth() &&
    d.getDate() === refDate.getDate()
  );
}

export default function OverviewClusterView({
  registrations,
  isSuperAdmin,
  showToast,
}) {
  const [zoneTotalTarget, setZoneTotalTarget] = useState(400);
  const [editingZoneTotal, setEditingZoneTotal] = useState(false);
  const [draftZoneTotal, setDraftZoneTotal] = useState('400');
  const [targets, setTargets] = useState({
    VADAKKEKAD: 100,
    PUNNAYOORKULAM: 100,
    KOCHANNOOR: 100,
    PILLAKKAD: 100,
  });
  const [wardMap, setWardMap] = useState({});
  const [editingUnit, setEditingUnit] = useState('');
  const [draftTarget, setDraftTarget] = useState('');

  useEffect(() => {
    const fetchTargets = async () => {
      const { data } = await supabase.from('unit_targets').select('*');
      if (data && data.length > 0) {
        const map = {};
        data.forEach((row) => {
          if (row.unit === 'ZONE_TOTAL') {
            setZoneTotalTarget(row.target);
            setDraftZoneTotal(String(row.target));
          } else {
            map[row.unit] = row.target;
          }
        });
        setTargets((prev) => ({ ...prev, ...map }));
      }
    };

    const fetchMappings = async () => {
      const { data } = await supabase.from('cluster_mappings').select('*');
      if (data) {
        const next = {};
        data.forEach((row) => {
          next[`${row.panchayath}|||${row.ward}`] = row.unit_cluster;
        });
        setWardMap(next);
      }
    };

    fetchTargets();
    fetchMappings();

    const channel = supabase
      .channel('cluster-mappings-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'cluster_mappings' },
        () => fetchMappings()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const stats = useMemo(() => {
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);

    const total = registrations.length;
    const todayCount = registrations.filter((r) => isSameLocalDay(r.createdAt, now)).length;
    const yesterdayCount = registrations.filter((r) =>
      isSameLocalDay(r.createdAt, yesterday)
    ).length;
    const assignedTotal = Object.values(targets).reduce(
      (sum, val) => sum + (Number(val) || 0),
      0
    );
    const totalTarget = zoneTotalTarget;
    const remainingTarget = totalTarget - assignedTotal;

    const resolveUnit = (r) =>
      wardMap[`${r.zone}|||${r.unit}`] ||
      wardMap[`${r.zone}|||All Wards`] ||
      PANCHAYATH_TO_UNIT[r.zone];

    const SHORT_LABELS = {
      'അംഗമല്ല (Not a Member)': 'Not a Member',
      'വിസ്‌ഡം ഓർഗനൈസേഷൻ (Wisdom Organisation)': 'Org',
      'യൂത്ത് (Youth)': 'Youth',
      'സ്റ്റുഡന്റ്സ് (Students)': 'Students',
      'വിമൻസ് (Womens)': 'Womens',
      'ഗേൾസ് (Girls)': 'Girls',
    };

    const unitRows = UNIT_CLUSTERS.map((u) => {
      const unitRegs = registrations.filter((r) => resolveUnit(r) === u.key);
      const count = unitRegs.length;
      const target = Number(targets[u.key]) || 0;
      const pct = target > 0 ? Math.round((count / target) * 100) : 0;
      const breakdown = DESIGNATIONS.map((label) => ({
        shortLabel: SHORT_LABELS[label] || label,
        count: unitRegs.filter((r) => r.category === label).length,
      }));
      return { ...u, count, target, pct, breakdown };
    });

    const designationRows = DESIGNATIONS.map((label) => {
      const count = registrations.filter((r) => r.category === label).length;
      return {
        label,
        count,
        pct: total > 0 ? Math.round((count / total) * 100) : 0,
      };
    });

    return {
      total,
      todayCount,
      yesterdayCount,
      totalTarget,
      assignedTotal,
      remainingTarget,
      unitRows,
      designationRows,
    };
  }, [registrations, targets, zoneTotalTarget, wardMap]);

  const handleSaveZoneTotal = async () => {
    const num = Math.max(0, parseInt(draftZoneTotal, 10) || 0);
    const { error } = await supabase
      .from('unit_targets')
      .update({ target: num, updated_at: new Date().toISOString() })
      .eq('unit', 'ZONE_TOTAL');
    if (error) {
      showToast(error.message || 'Failed to update zone target');
      return;
    }
    setZoneTotalTarget(num);
    setEditingZoneTotal(false);
    showToast(`Zone target set to ${num}`);
  };

  const handleSaveTarget = async (unitKey) => {
    const num = Math.max(0, parseInt(draftTarget, 10) || 0);
    const otherUnitsSum = Object.entries(targets)
      .filter(([k]) => k !== unitKey)
      .reduce((sum, [, val]) => sum + (Number(val) || 0), 0);
    const maxAllowed = Math.max(0, zoneTotalTarget - otherUnitsSum);

    if (num > maxAllowed) {
      showToast(
        `Maximum allowed is ${maxAllowed} (Zone target: ${zoneTotalTarget})`
      );
      return;
    }

    const { error } = await supabase
      .from('unit_targets')
      .update({ target: num, updated_at: new Date().toISOString() })
      .eq('unit', unitKey);

    if (error) {
      showToast(error.message || 'Failed to update target');
      return;
    }

    setTargets((prev) => ({ ...prev, [unitKey]: num }));
    setEditingUnit('');
    showToast(`Target updated to ${num}`);
  };

  const handleShareUnitReport = () => {
    const overallPct =
      stats.totalTarget > 0
        ? Math.round((stats.total / stats.totalTarget) * 100)
        : 0;
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const timeStr = now.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const unitLines = stats.unitRows
      .map(
        (u) => `• ${u.label}: *${u.count} / ${u.target} (${u.pct}%)*`
      )
      .join('\n');

    const text =
      `*ദി സൊല്യൂഷൻ — ഫാമിലി കോൺഫറൻസ്*\n` +
      `📊 *ഗുരുവായൂർ സോൺ — യൂണിറ്റ് രജിസ്ട്രേഷൻ റിപ്പോർട്ട്*\n` +
      `🕒 ${dateStr}, ${timeStr}\n\n` +
      `✅ ആകെ രജിസ്ട്രേഷൻ: *${stats.total} / ${stats.totalTarget} (${overallPct}%)*\n` +
      `📅 ഇന്ന്: *${stats.todayCount}*  |  ഇന്നലെ: *${stats.yesterdayCount}*\n\n` +
      `*യൂണിറ്റ് തിരിച്ചുള്ള കണക്ക്:*\n` +
      `${unitLines}\n\n` +
      `🔗 രജിസ്ട്രേഷൻ ലിങ്ക്:\n` +
      `https://familycon-gvr.vercel.app/`;

    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div className="space-y-6">
      {/* Top 4 Big KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#DDE5E2] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#526462]">Total Registrations</p>
            <Users className="h-4 w-4 text-[#0F4C4C]" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-[#1B2A29]">
            {stats.total}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DDE5E2] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#526462]">Today (ഇന്ന്)</p>
            <CalendarCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-emerald-700">
            {stats.todayCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DDE5E2] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#526462]">Yesterday (ഇന്നലെ)</p>
            <History className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-sky-700">
            {stats.yesterdayCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DDE5E2] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#526462]">Total Target</p>
            {isSuperAdmin && !editingZoneTotal ? (
              <button
                type="button"
                onClick={() => {
                  setDraftZoneTotal(String(zoneTotalTarget));
                  setEditingZoneTotal(true);
                }}
                aria-label="Edit zone total target"
                className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-[#DDE5E2] text-[#526462] hover:text-[#0F4C4C]"
              >
                <Pencil className="h-3 w-3" />
              </button>
            ) : (
              <Target className="h-4 w-4 text-[#C6922E]" />
            )}
          </div>
          {editingZoneTotal ? (
            <div className="mt-2 flex items-center gap-1">
              <input
                type="number"
                min="0"
                value={draftZoneTotal}
                onChange={(e) => setDraftZoneTotal(e.target.value)}
                className="w-20 rounded-lg border border-[#0F4C4C] px-2 py-1 text-sm font-bold outline-none"
              />
              <button
                type="button"
                onClick={handleSaveZoneTotal}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-[#0F4C4C] text-white"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setEditingZoneTotal(false)}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#DDE5E2] text-[#526462]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <p className="mt-2 font-display text-3xl font-bold text-[#0F4C4C]">
              {stats.totalTarget}
            </p>
          )}
        </div>
      </div>

      {/* Main 4-Unit Cluster Target Report */}
      <div className="rounded-2xl border border-[#DDE5E2] bg-white p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#1B2A29]">
              Unit Report
            </h2>
            <p className="text-xs text-[#526462]">
              Guruvayoor Zone — 4 units target & progress
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleShareUnitReport}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-emerald-700"
              title="Share Guruvayoor Zone Unit Report on WhatsApp"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp Report
            </button>
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-semibold ring-1 ring-inset ${
                stats.remainingTarget === 0
                  ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                  : 'bg-amber-50 text-amber-800 ring-amber-200'
              }`}
            >
              Assigned: {stats.assignedTotal} / {stats.totalTarget}
              {stats.remainingTarget !== 0
                ? ` (${stats.remainingTarget > 0 ? `${stats.remainingTarget} left` : `${Math.abs(stats.remainingTarget)} over`})`
                : ' ✓'}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          {stats.unitRows.map((u) => (
            <div key={u.key} className="rounded-xl bg-[#F8F9F5] p-3.5 sm:p-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#1B2A29]">{u.label}</span>

                {editingUnit === u.key ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min="0"
                      value={draftTarget}
                      onChange={(e) => setDraftTarget(e.target.value)}
                      className="w-20 rounded-lg border border-[#0F4C4C] bg-white px-2 py-1 text-xs font-semibold outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveTarget(u.key)}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-[#0F4C4C] text-white"
                      aria-label="Save target"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingUnit('')}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#DDE5E2] bg-white text-[#526462]"
                      aria-label="Cancel"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-[#0F4C4C]">
                      {u.count} / {u.target} ({u.pct}%)
                    </span>
                    {isSuperAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingUnit(u.key);
                          setDraftTarget(String(u.target));
                        }}
                        className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-[#DDE5E2] bg-white text-[#526462] hover:text-[#0F4C4C]"
                        aria-label={`Edit target for ${u.key}`}
                        title="Edit target"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#DDE5E2]">
                <div
                  className="h-full rounded-full bg-[#0F4C4C] transition-all duration-500"
                  style={{ width: `${Math.min(100, u.pct)}%` }}
                />
              </div>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {u.breakdown.map((b) => (
                  <span
                    key={b.shortLabel}
                    className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[10px] font-medium text-[#526462] ring-1 ring-inset ring-[#DDE5E2]"
                  >
                    {b.shortLabel}:{' '}
                    <strong className="font-bold text-[#0F4C4C]">{b.count}</strong>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Designation / Wing Breakdown Report */}
      <div className="rounded-2xl border border-[#DDE5E2] bg-white p-5 sm:p-6">
        <div className="mb-4">
          <h2 className="font-display text-lg font-semibold text-[#1B2A29]">
            Designation Report
          </h2>
          <p className="text-xs text-[#526462]">
            Wisdom, Youth, Students, Womens, Girls & Not a Member
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {stats.designationRows.map((row) => (
            <div
              key={row.label}
              className="rounded-xl border border-[#EEF2EF] bg-[#F8F9F5] p-3.5"
            >
              <p className="truncate text-[11px] font-medium text-[#526462]">
                {row.label}
              </p>
              <div className="mt-1.5 flex items-baseline justify-between gap-2">
                <p className="font-display text-2xl font-bold text-[#0F4C4C]">
                  {row.count}
                </p>
                <span className="text-[11px] font-semibold text-[#526462]">
                  {row.pct}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
