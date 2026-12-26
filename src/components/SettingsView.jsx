import { useEffect, useState } from 'react';
import { RotateCcw, Trash2, Map, Users, PhoneCall } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { formatTimestamp } from '../lib/registrations';
import ClusterMappingSettings from './ClusterMappingSettings';

const SUB_TABS = [
  { id: 'trash', label: 'Trash', icon: Users },
  { id: 'campaign-trash', label: 'Campaign Trash', icon: PhoneCall },
  { id: 'mapping', label: 'Mapping', icon: Map },
];

export default function SettingsView({
  trashedRegistrations,
  onRestoreRegistration,
  onPermanentDeleteRegistration,
  showToast,
}) {
  const [subTab, setSubTab] = useState('trash');
  const [campaignTrash, setCampaignTrash] = useState([]);
  const [loadingCampaignTrash, setLoadingCampaignTrash] = useState(false);

  const fetchCampaignTrash = async () => {
    setLoadingCampaignTrash(true);
    const { data } = await supabase
      .from('campaign_contacts')
      .select('*')
      .not('deleted_at', 'is', null)
      .order('deleted_at', { ascending: false });
    setCampaignTrash(data || []);
    setLoadingCampaignTrash(false);
  };

  useEffect(() => {
    if (subTab === 'campaign-trash') {
      fetchCampaignTrash();
    }
  }, [subTab]);

  const handleRestoreCampaign = async (id) => {
    const { error } = await supabase
      .from('campaign_contacts')
      .update({ deleted_at: null })
      .eq('id', id);
    if (error) {
      showToast(error.message || 'Failed to restore');
      return;
    }
    setCampaignTrash((prev) => prev.filter((c) => c.id !== id));
    showToast('Restored to Campaign');
  };

  const handlePermanentDeleteCampaign = async (id, name) => {
    if (!window.confirm(`Permanently delete ${name}?`)) return;
    const { error } = await supabase
      .from('campaign_contacts')
      .delete()
      .eq('id', id);
    if (error) {
      showToast(error.message || 'Failed to delete');
      return;
    }
    setCampaignTrash((prev) => prev.filter((c) => c.id !== id));
    showToast('Permanently deleted');
  };

  return (
    <div className="space-y-5">
      {/* 3 Sub-Section Tabs */}
      <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[#DDE5E2] bg-white p-1.5">
        {SUB_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-semibold transition ${
                active
                  ? 'bg-[#0F4C4C] text-white'
                  : 'text-[#526462] hover:bg-[#F8F9F5] hover:text-[#0F4C4C]'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. TRASH (Registrations) */}
      {subTab === 'trash' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#1B2A29]">
              Registrations Trash
            </h2>
            <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
              {trashedRegistrations.length} item(s)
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
                    <p className="text-[11px] font-semibold text-rose-700">
                      {person.registrationId}
                    </p>
                    <h3 className="mt-0.5 truncate font-display text-lg font-semibold text-[#1B2A29]">
                      {person.fullName}
                    </h3>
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
                      onClick={() => onRestoreRegistration(person.id)}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0F4C4C] px-3 py-2 text-xs font-semibold text-white hover:bg-[#176B6B]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Restore
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onPermanentDeleteRegistration(person.id, person.fullName)
                      }
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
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

      {/* 2. MAPPING */}
      {subTab === 'mapping' && <ClusterMappingSettings showToast={showToast} />}

      {/* 3. CAMPAIGN TRASH */}
      {subTab === 'campaign-trash' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#1B2A29]">
              Campaign Trash
            </h2>
            <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
              {campaignTrash.length} item(s)
            </span>
          </div>

          {loadingCampaignTrash ? (
            <div className="rounded-2xl border border-[#DDE5E2] bg-white p-10 text-center text-xs text-[#526462]">
              Loading campaign trash…
            </div>
          ) : campaignTrash.length === 0 ? (
            <div className="rounded-2xl border border-[#DDE5E2] bg-white p-12 text-center text-sm text-[#526462]">
              Campaign trash is empty.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {campaignTrash.map((person) => (
                <div
                  key={person.id}
                  className="flex flex-col justify-between rounded-2xl border border-rose-200 bg-white p-5"
                >
                  <div>
                    <p className="text-[11px] font-semibold text-rose-700">
                      {person.wing} • {person.unit}
                    </p>
                    <h3 className="mt-0.5 truncate font-display text-lg font-semibold text-[#1B2A29]">
                      {person.name}
                    </h3>
                    <div className="mt-2 space-y-1 text-xs text-[#526462]">
                      <p>+91 {person.phone}</p>
                      <p>Deleted: {formatTimestamp(person.deleted_at)}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-[#EEF2EF] pt-3.5">
                    <button
                      type="button"
                      onClick={() => handleRestoreCampaign(person.id)}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0F4C4C] px-3 py-2 text-xs font-semibold text-white hover:bg-[#176B6B]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Restore
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handlePermanentDeleteCampaign(person.id, person.name)
                      }
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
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
    </div>
  );
}
