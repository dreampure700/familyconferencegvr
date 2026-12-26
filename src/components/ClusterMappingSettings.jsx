import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { ZONES } from '../constants/eventConfig';

const UNITS = ['VADAKKEKAD', 'PUNNAYOORKULAM', 'KOCHANNOOR', 'PILLAKKAD'];

export default function ClusterMappingSettings({ showToast }) {
  const [mappings, setMappings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterPanchayath, setFilterPanchayath] = useState('All');
  const [filterUnit, setFilterUnit] = useState('All');
  const [newPanchayath, setNewPanchayath] = useState('');
  const [newWard, setNewWard] = useState('');
  const [newUnit, setNewUnit] = useState('VADAKKEKAD');
  const [adding, setAdding] = useState(false);

  const fetchMappings = async () => {
    const { data } = await supabase
      .from('cluster_mappings')
      .select('*')
      .order('panchayath', { ascending: true })
      .order('ward', { ascending: true });
    setMappings(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchMappings();
  }, []);

  const panchayathOptions = useMemo(() => {
    const set = new Set([...ZONES, ...mappings.map((m) => m.panchayath)]);
    return Array.from(set).sort();
  }, [mappings]);

  const visibleMappings = useMemo(() => {
    if (filterPanchayath !== 'All') {
      return mappings.filter((m) => m.panchayath === filterPanchayath);
    }
    if (filterUnit !== 'All') {
      return mappings.filter((m) => m.unit_cluster === filterUnit);
    }
    return mappings;
  }, [mappings, filterPanchayath, filterUnit]);

  const handleUnitChange = async (id, unitCluster) => {
    const { error } = await supabase
      .from('cluster_mappings')
      .update({ unit_cluster: unitCluster })
      .eq('id', id);
    if (error) {
      showToast(error.message || 'Failed to update mapping');
      return;
    }
    setMappings((prev) =>
      prev.map((m) => (m.id === id ? { ...m, unit_cluster: unitCluster } : m))
    );
    showToast(`Mapped to ${unitCluster}`);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newPanchayath.trim()) {
      showToast('Enter or select a panchayath');
      return;
    }
    setAdding(true);
    const { data, error } = await supabase
      .from('cluster_mappings')
      .insert([
        {
          panchayath: newPanchayath.trim(),
          ward: newWard.trim() || 'All Wards',
          unit_cluster: newUnit,
        },
      ])
      .select()
      .single();
    setAdding(false);
    if (error) {
      showToast(error.message || 'Failed to add mapping');
      return;
    }
    if (data) setMappings((prev) => [...prev, data]);
    setNewWard('');
    showToast('Mapping added');
  };

  const handleDelete = async (id) => {
    const { error } = await supabase
      .from('cluster_mappings')
      .delete()
      .eq('id', id);
    if (error) {
      showToast(error.message || 'Failed to delete mapping');
      return;
    }
    setMappings((prev) => prev.filter((m) => m.id !== id));
    showToast('Mapping removed');
  };

  return (
    <div className="rounded-2xl border border-[#DDE5E2] bg-white p-4 sm:p-6">
      <div className="mb-4 flex flex-col gap-3">
        <div>
          <h3 className="font-display text-lg font-semibold text-[#1B2A29]">
            Panchayath & Ward → Unit Mapping
          </h3>
          <p className="text-xs text-[#526462]">
            Filter by either Panchayath or Unit (one at a time).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterPanchayath}
            onChange={(e) => {
              setFilterPanchayath(e.target.value);
              setFilterUnit('All');
            }}
            className="flex-1 min-w-[160px] rounded-xl border border-[#DDE5E2] bg-[#F8F9F5] px-3 py-2 text-xs font-semibold text-[#0F4C4C] outline-none focus:border-[#0F4C4C]"
          >
            <option value="All">All Panchayaths</option>
            {panchayathOptions.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            value={filterUnit}
            onChange={(e) => {
              setFilterUnit(e.target.value);
              setFilterPanchayath('All');
            }}
            className="flex-1 min-w-[140px] rounded-xl border border-[#DDE5E2] bg-[#F8F9F5] px-3 py-2 text-xs font-semibold text-[#0F4C4C] outline-none focus:border-[#0F4C4C]"
          >
            <option value="All">All Units</option>
            {UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>

          {(filterPanchayath !== 'All' || filterUnit !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setFilterPanchayath('All');
                setFilterUnit('All');
              }}
              className="cursor-pointer rounded-xl border border-[#DDE5E2] bg-white px-3 py-2 text-xs font-semibold text-[#526462] transition hover:bg-[#F8F9F5] hover:text-[#1B2A29]"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Add Panchayath / Ward Form */}
      <form
        onSubmit={handleAdd}
        className="mb-5 grid grid-cols-1 gap-2 rounded-xl bg-[#F8F9F5] p-3 sm:grid-cols-4"
      >
        <div>
          <input
            type="text"
            list="panchayath-options"
            value={newPanchayath}
            onChange={(e) => setNewPanchayath(e.target.value)}
            placeholder="Select or type Panchayath"
            className="w-full rounded-lg border border-[#DDE5E2] bg-white px-3 py-2 text-xs outline-none focus:border-[#0F4C4C]"
          />
          <datalist id="panchayath-options">
            {panchayathOptions.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
        </div>

        <input
          type="text"
          value={newWard}
          onChange={(e) => setNewWard(e.target.value)}
          placeholder="Ward (e.g. വാർഡ് 8 — സ്ഥലം)"
          className="rounded-lg border border-[#DDE5E2] bg-white px-3 py-2 text-xs outline-none focus:border-[#0F4C4C]"
        />

        <select
          value={newUnit}
          onChange={(e) => setNewUnit(e.target.value)}
          className="rounded-lg border border-[#DDE5E2] bg-white px-3 py-2 text-xs font-medium outline-none focus:border-[#0F4C4C]"
        >
          {UNITS.map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={adding}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0F4C4C] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#176B6B] disabled:opacity-60"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Mapping
        </button>
      </form>

      {/* Aligned Mapping Table */}
      {loading ? (
        <p className="py-6 text-center text-xs text-[#526462]">Loading mappings…</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#EEF2EF]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#DDE5E2] bg-[#F8F9F5] font-semibold text-[#526462]">
              <tr>
                <th className="px-3 py-2.5">Panchayath</th>
                <th className="px-3 py-2.5">Ward</th>
                <th className="px-3 py-2.5">Unit</th>
                <th className="px-2 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2EF]">
              {visibleMappings.map((m) => (
                <tr key={m.id} className="hover:bg-[#F8F9F5]/60">
                  <td className="px-3 py-2.5 font-semibold text-[#1B2A29]">
                    {m.panchayath}
                  </td>
                  <td className="px-3 py-2.5 text-[#526462]">{m.ward}</td>
                  <td className="px-3 py-2.5">
                    <select
                      value={m.unit_cluster}
                      onChange={(e) => handleUnitChange(m.id, e.target.value)}
                      className="rounded-lg border border-[#DDE5E2] bg-white px-2 py-1 text-xs font-semibold text-[#0F4C4C] outline-none focus:border-[#0F4C4C]"
                    >
                      {UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-2 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(m.id)}
                      aria-label="Delete mapping"
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-rose-600 transition hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
