import { supabase } from './supabase';
import { EVENT_INFO } from '../constants/eventConfig';

const TABLE = 'registrations';

function mapRow(row) {
  return {
    id: row.id,
    registrationId: row.registration_id,
    fullName: row.full_name,
    sex: row.sex,
    age: row.age ?? '',
    phone: row.phone,
    whatsapp: row.whatsapp,
    category: row.designation,
    zone: row.panchayath,
    unit: row.ward,
    place: row.place || '',
    notes: row.notes || '',
    callStatus: row.call_status,
    remarks: row.remarks || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at || null,
  };
}

export function generateRegistrationId(phoneDigits) {
  const suffix = phoneDigits.slice(-4);
  const rand = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `${EVENT_INFO.registrationPrefix}-${suffix}${rand}`;
}

export async function createRegistration(formData) {
  const cleanPhone = String(formData.phone).replace(/\D/g, '');
  if (!/^[0-9]{10}$/.test(cleanPhone)) {
    throw new Error('10 അക്ക മൊബൈൽ നമ്പർ നൽകുക.');
  }

  const cleanWhatsapp = formData.sameAsWhatsapp
    ? cleanPhone
    : String(formData.whatsapp || '').replace(/\D/g, '');
  if (!/^[0-9]{10}$/.test(cleanWhatsapp)) {
    throw new Error('10 അക്ക വാട്സ്ആപ്പ് നമ്പർ നൽകുക.');
  }

  const registrationId = generateRegistrationId(cleanPhone);

  const row = {
    registration_id: registrationId,
    full_name: formData.fullName.trim(),
    sex: formData.sex || 'പുരുഷൻ (Male)',
    age: formData.age ? Number(formData.age) : null,
    phone: cleanPhone,
    whatsapp: cleanWhatsapp,
    designation: formData.category,
    panchayath: formData.zone,
    ward: formData.unit,
    place: (formData.place || '').trim(),
    notes: (formData.notes || '').trim(),
    call_status: 'Pending',
  };

  const { error } = await supabase.from(TABLE).insert([row]);

  if (error) {
    if (error.code === '23505') {
      const dupError = new Error(
        'ഈ മൊബൈൽ നമ്പർ ഇതിനകം രജിസ്റ്റർ ചെയ്തിട്ടുണ്ട്. വിവരങ്ങൾ മാറ്റാൻ സോൺ കോ-ഓർഡിനേറ്ററുമായി ബന്ധപ്പെടുക.'
      );
      dupError.code = 'duplicate-phone';
      throw dupError;
    }
    throw new Error(error.message || 'രജിസ്ട്രേഷൻ സേവ് ചെയ്യാൻ കഴിഞ്ഞില്ല.');
  }

  return {
    id: registrationId,
    registrationId,
    fullName: row.full_name,
    sex: row.sex,
    age: row.age ?? '',
    phone: row.phone,
    whatsapp: row.whatsapp,
    category: row.designation,
    zone: row.panchayath,
    unit: row.ward,
    place: row.place,
    notes: row.notes,
    callStatus: row.call_status,
  };
}

export function subscribeToRegistrations(onData, onError) {
  let cancelled = false;

  const fetchAll = async () => {
    const { data, error } = await supabase
      .from(TABLE)
      .select('*')
      .order('created_at', { ascending: false });

    if (cancelled) return;
    if (error) {
      if (onError) onError(error);
      return;
    }
    onData((data || []).map(mapRow));
  };

  fetchAll();

  const channel = supabase
    .channel('registrations-changes')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: TABLE },
      () => fetchAll()
    )
    .subscribe();

  return () => {
    cancelled = true;
    supabase.removeChannel(channel);
  };
}

export async function updateRegistrationStatus(docId, callStatus, remarks) {
  const updates = {
    call_status: callStatus,
    updated_at: new Date().toISOString(),
  };
  if (typeof remarks === 'string') {
    updates.remarks = remarks.trim();
  }

  const { error } = await supabase.from(TABLE).update(updates).eq('id', docId);
  if (error) throw new Error(error.message);
}

export async function deleteRegistration(docId) {
  const { error } = await supabase
    .from(TABLE)
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', docId);
  if (error) throw new Error(error.message);
}

export async function restoreRegistration(docId) {
  const { error } = await supabase
    .from(TABLE)
    .update({ deleted_at: null, updated_at: new Date().toISOString() })
    .eq('id', docId);
  if (error) throw new Error(error.message);
}

export async function permanentlyDeleteRegistration(docId) {
  const { error } = await supabase.from(TABLE).delete().eq('id', docId);
  if (error) throw new Error(error.message);
}

export function formatTimestamp(ts) {
  if (!ts) return 'Just now';
  try {
    const date = typeof ts?.toDate === 'function' ? ts.toDate() : new Date(ts);
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}
