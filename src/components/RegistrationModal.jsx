import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Phone,
  MessageCircle,
  Save,
  Trash2,
  Loader2,
} from 'lucide-react';
import { CALL_STATUSES, STATUS_STYLES } from '../constants/eventConfig';
import { formatTimestamp } from '../lib/registrations';

export default function RegistrationModal({
  registration,
  whatsappMessage,
  onClose,
  onSave,
  onDelete,
}) {
  const [status, setStatus] = useState('Pending');
  const [remarks, setRemarks] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (registration) {
      setStatus(registration.callStatus || 'Pending');
      setRemarks(registration.remarks || '');
    }
  }, [registration]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!registration) return;
    setSaving(true);
    try {
      await onSave(registration.id, status, remarks);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!registration) return;
    const confirmed = window.confirm(
      `Remove registration for ${registration.fullName} (${registration.registrationId})?`
    );
    if (!confirmed) return;
    setDeleting(true);
    try {
      await onDelete(registration.id);
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AnimatePresence>
      {registration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#1B2A29]/45 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-[#DDE5E2] bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-[#DDE5E2] bg-[#F8F9F5] px-6 py-5">
              <div>
                <p className="text-xs font-medium text-[#526462]">
                  {registration.registrationId}
                </p>
                <h2 className="font-display mt-0.5 text-xl font-semibold text-[#1B2A29]">
                  {registration.fullName}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close details"
                className="cursor-pointer rounded-full p-1.5 text-[#526462] transition hover:bg-white hover:text-[#1B2A29]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="max-h-[75vh] overflow-y-auto p-6">
              <div className="mb-5 flex flex-wrap gap-2">
                <a
                  href={`tel:+91${registration.phone}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0F4C4C] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#176B6B]"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Call +91 {registration.phone}
                </a>
                <a
                  href={`https://wa.me/91${registration.phone}?text=${encodeURIComponent(
                    whatsappMessage
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              </div>

              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-[#F8F9F5] p-3">
                  <dt className="text-xs text-[#526462]">Category</dt>
                  <dd className="mt-0.5 font-medium text-[#1B2A29]">{registration.category}</dd>
                </div>
                <div className="rounded-xl bg-[#F8F9F5] p-3">
                  <dt className="text-xs text-[#526462]">Zone</dt>
                  <dd className="mt-0.5 font-medium text-[#1B2A29]">{registration.zone}</dd>
                </div>
                <div className="rounded-xl bg-[#F8F9F5] p-3">
                  <dt className="text-xs text-[#526462]">Unit / Place</dt>
                  <dd className="mt-0.5 font-medium text-[#1B2A29]">{registration.unit}</dd>
                </div>
                <div className="rounded-xl bg-[#F8F9F5] p-3">
                  <dt className="text-xs text-[#526462]">Registered at</dt>
                  <dd className="mt-0.5 font-medium text-[#1B2A29]">
                    {formatTimestamp(registration.createdAt)}
                  </dd>
                </div>
              </dl>

              {registration.notes && (
                <div className="mt-4 rounded-xl border border-[#DDE5E2] bg-[#F8F9F5]/60 p-3.5">
                  <p className="text-xs font-medium text-[#526462]">Attendee notes</p>
                  <p className="mt-1 text-sm text-[#1B2A29]">{registration.notes}</p>
                </div>
              )}

              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="modal-status"
                    className="mb-1.5 block text-xs font-semibold text-[#1B2A29]"
                  >
                    Follow-up status
                  </label>
                  <select
                    id="modal-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className={`w-full rounded-xl border border-[#DDE5E2] px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#0F4C4C] focus:ring-2 focus:ring-[#0F4C4C]/15 ${
                      STATUS_STYLES[status] ? 'bg-white text-[#1B2A29]' : 'bg-white'
                    }`}
                  >
                    {CALL_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="modal-remarks"
                    className="mb-1.5 block text-xs font-semibold text-[#1B2A29]"
                  >
                    Follow-up remarks
                  </label>
                  <textarea
                    id="modal-remarks"
                    rows={3}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Add call notes, confirmation details, or next steps…"
                    className="w-full resize-none rounded-xl border border-[#DDE5E2] bg-[#F8F9F5]/60 px-3.5 py-2.5 text-sm text-[#1B2A29] outline-none transition focus:border-[#0F4C4C] focus:bg-white focus:ring-2 focus:ring-[#0F4C4C]/15"
                  />
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#DDE5E2] pt-4">
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60"
                >
                  {deleting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  Delete
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="cursor-pointer rounded-xl border border-[#DDE5E2] px-4 py-2 text-sm font-medium text-[#526462] transition hover:bg-[#F8F9F5]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0F4C4C] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#176B6B] disabled:opacity-65"
                  >
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    Save changes
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
