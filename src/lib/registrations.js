import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { EVENT_INFO } from '../constants/eventConfig';

const COLLECTION_NAME = 'registrations';

export function generateRegistrationId(phoneDigits) {
  const suffix = phoneDigits.slice(-4);
  const rand = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `${EVENT_INFO.registrationPrefix}-${suffix}${rand}`;
}

/**
 * Create a new registration document using the sanitized 10-digit phone number
 * as the document ID. With strict Firestore rules (public create-only, no update),
 * attempting to register the same phone number twice returns `permission-denied`,
 * preventing duplicates without exposing attendee data to public reads.
 */
export async function createRegistration(formData) {
  const cleanPhone = String(formData.phone).replace(/\D/g, '');
  if (!/^[0-9]{10}$/.test(cleanPhone)) {
    throw new Error('Please enter a valid 10-digit mobile number.');
  }

  const registrationId = generateRegistrationId(cleanPhone);
  const docRef = doc(db, COLLECTION_NAME, cleanPhone);

  const payload = {
    registrationId,
    fullName: formData.fullName.trim(),
    phone: cleanPhone,
    category: formData.category,
    zone: formData.zone,
    unit: formData.unit.trim(),
    callStatus: 'Pending',
    notes: (formData.notes || '').trim(),
    remarks: '',
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(docRef, payload);
    return { id: cleanPhone, ...payload };
  } catch (error) {
    if (error?.code === 'permission-denied') {
      const dupError = new Error(
        'This mobile number is already registered. Please contact the zone coordinator if you need to update your details.'
      );
      dupError.code = 'duplicate-phone';
      throw dupError;
    }
    throw error;
  }
}

export function subscribeToRegistrations(onData, onError) {
  const q = query(collection(db, COLLECTION_NAME), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function updateRegistrationStatus(docId, callStatus, remarks) {
  const docRef = doc(db, COLLECTION_NAME, docId);
  const updates = {
    callStatus,
    updatedAt: serverTimestamp(),
  };
  if (typeof remarks === 'string') {
    updates.remarks = remarks.trim();
  }
  await updateDoc(docRef, updates);
}

export async function deleteRegistration(docId) {
  const docRef = doc(db, COLLECTION_NAME, docId);
  await deleteDoc(docRef);
}

export function formatTimestamp(ts) {
  if (!ts) return 'Just now';
  try {
    const date = typeof ts.toDate === 'function' ? ts.toDate() : new Date(ts);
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
