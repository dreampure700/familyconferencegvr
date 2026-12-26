import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

const UNITS = ['VADAKKEKAD', 'PUNNAYOORKULAM', 'KOCHANNOOR', 'PILLAKKAD'];

export default function ClusterMappingSettings({ showToast }) {
  const [mappings, setMappings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newPanchayath, setNewPanchayath] = useState('');
  const [newWard, setNewWard] = useState('');
  const [newUnit, setNewUnit] = useState('VADAKKEKAD');
  const [adding, setAdding] = useState(false);

  const fetchMappings = async () => {
    const { data } = await supabase
      .from('cluster_mappings')
      .select('*')
      .order('unit_cluster', { ascending: true })
      .order('panchayath', { ascending: true });
    setMappings(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchMappings();
  }, []);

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
      showToast('Enter a panchayath name');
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
    setNewPanchayath('');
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
    <div className="rounded-2xl border border-[#DDE5E2] bg-white p-5 sm:p-6">
      <div className="mb-4">
        <h3 className="font-display text-lg font-semibold text-[#1B2A29]">
          Panchayath & Ward → Unit Mapping
        </h3>
        <p className="text-xs text-[#526462]">
          Assign each panchayath/ward to one of the 4 Guruvayoor Zone unit clusters.
        </p>
      </div>

      {/* Add New Mapping Form */}
      <form
        onSubmit={handleAdd}
        className="mb-5 grid grid-cols-1 gap-2 rounded-xl bg-[#F8F9F5] p-3 sm:grid-cols-4"
      >
        <input
          type="text"
          value={newPanchayath}
          onChange={(e) => setNewPanchayath(e.target.value)}
          placeholder="New Panchayath name"
          className="rounded-lg border border-[#DDE5E2] bg-white px-3 py-2 text-xs outline-none focus:border-[#0F4C4C]"
        />
        <input
          type="text"
          value={newWard}
          onChange={(e) => setNewWard(e.target.value)}
          placeholder="Ward (default: All Wards)"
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

      {/* Mapping Rows */}
      {loading ? (
        <p className="py-6 text-center text-xs text-[#526462]">Loading mappings…</p>
      ) : (
        <div className="space-y-2">
          {mappings.map((m) => (
            <div
              key={m.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EEF2EF] px-3 py-2.5 text-xs"
            >
              <div className="min-w-0">
                <p className="font-semibold text-[#1B2A29]">{m.panchayath}</p>
                <p className="text-[11px] text-[#526462]">{m.ward}</p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={m.unit_cluster}
                  onChange={(e) => handleUnitChange(m.id, e.target.value)}
                  className="rounded-lg border border-[#DDE5E2] bg-[#F8F9F5] px-2.5 py-1.5 text-xs font-semibold text-[#0F4C4C] outline-none focus:border-[#0F4C4C]"
                >
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => handleDelete(m.id)}
                  aria-label="Delete mapping"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-rose-600 transition hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
