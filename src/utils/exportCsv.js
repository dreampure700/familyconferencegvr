import { formatTimestamp } from '../lib/registrations';

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportRegistrationsToCsv(registrations, filenamePrefix = 'registrations') {
  const headers = [
    'Registration ID',
    'Full Name',
    'Mobile Number',
    'Category',
    'Zone',
    'Unit / Place',
    'Call Status',
    'Notes',
    'Follow-up Remarks',
    'Registered At',
  ];

  const rows = registrations.map((r) => [
    r.registrationId,
    r.fullName,
    r.phone,
    r.category,
    r.zone,
    r.unit,
    r.callStatus,
    r.notes || '',
    r.remarks || '',
    formatTimestamp(r.createdAt),
  ]);

  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  const blob = new Blob([`\uFEFF${csvContent}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `${filenamePrefix}-${dateStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
