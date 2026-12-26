import { useEffect, useMemo, useState } from 'react';
import { Users, CalendarCheck, History, Target, Pencil, Check, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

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
  const [targets, setTargets] = useState({
    VADAKKEKAD: 100,
    PUNNAYOORKULAM: 100,
    KOCHANNOOR: 100,
    PILLAKKAD: 100,
  });
  const [editingUnit, setEditingUnit] = useState('');
  const [draftTarget, setDraftTarget] = useState('');

  useEffect(() => {
    const fetchTargets = async () => {
      const { data } = await supabase.from('unit_targets').select('*');
      if (data && data.length > 0) {
        const map = {};
        data.forEach((row) => {
          map[row.unit] = row.target;
        });
        setTargets((prev) => ({ ...prev, ...map }));
      }
    };
    fetchTargets();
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
    const totalTarget = Object.values(targets).reduce(
      (sum, val) => sum + (Number(val) || 0),
      0
    );

    const unitRows = UNIT_CLUSTERS.map((u) => {
      const count = registrations.filter(
        (r) => PANCHAYATH_TO_UNIT[r.zone] === u.key
      ).length;
      const target = Number(targets[u.key]) || 0;
      const pct = target > 0 ? Math.round((count / target) * 100) : 0;
      return { ...u, count, target, pct };
    });

    return { total, todayCount, yesterdayCount, totalTarget, unitRows };
  }, [registrations, targets]);

  const handleSaveTarget = async (unitKey) => {
    const num = Math.max(0, parseInt(draftTarget, 10) || 0);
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
            <Target className="h-4 w-4 text-[#C6922E]" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-[#0F4C4C]">
            {stats.totalTarget}
          </p>
        </div>
      </div>

      {/* Main 4-Unit Cluster Target Report */}
      <div className="rounded-2xl border border-[#DDE5E2] bg-white p-5 sm:p-6">
        <div className="mb-4">
          <h2 className="font-display text-lg font-semibold text-[#1B2A29]">
            Unit Cluster Report
          </h2>
          <p className="text-xs text-[#526462]">
            Guruvayoor Zone — 4 units target & progress
          </p>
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
            </div>
          ))}
        </div>
      </div>

      {/* Panchayath -> Unit Mapping Table */}
      <div className="rounded-2xl border border-[#DDE5E2] bg-white p-5 sm:p-6">
        <h3 className="font-display text-base font-semibold text-[#1B2A29]">
          Panchayath → Unit Mapping
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {Object.entries(PANCHAYATH_TO_UNIT).map(([panchayath, unitKey]) => (
            <div
              key={panchayath}
              className="flex items-center justify-between gap-2 rounded-xl border border-[#EEF2EF] bg-[#F8F9F5]/70 px-3 py-2 text-xs"
            >
              <span className="truncate text-[#1B2A29]">{panchayath}</span>
              <span className="shrink-0 rounded-md bg-[#0F4C4C]/10 px-2 py-0.5 font-semibold text-[#0F4C4C]">
                {unitKey}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
