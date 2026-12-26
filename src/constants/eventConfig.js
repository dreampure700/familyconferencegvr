export const EVENT_INFO = {
  organization: 'WISDOM ISLAMIC ORGANIZATION',
  organizers: 'വിസ്‌ഡം ഇസ്‌ലാമിക് ഓർഗനൈസേഷൻ, ഗുരുവായൂർ സോൺ',
  title: 'ദി സൊല്യൂഷൻ — ഫാമിലി കോൺഫറൻസ്',
  year: '2027',
  tagline: 'ഇസ്‌ലാം വഴി കാണിക്കുന്നു',
  welcome: '— ഏവർക്കും സ്വാഗതം —',
  dateLabel: '2027 ജനുവരി 3',
  timeLabel: 'വൈകിട്ട് 6.45 PM',
  venueName: 'വടക്കേക്കാട്, നാലാം കല്ല്',
  venueAddress: 'വിസ്‌ഡം ഇസ്‌ലാമിക് ഓർഗനൈസേഷൻ, ഗുരുവായൂർ സോൺ',
  speakers: ['ടി.കെ. അശ്റഫ്', 'ശിഹാബ് എടക്കര', 'ജാഫർ സലഫി'],
  registrationPrefix: 'GFC27',
};

export const ZONES = [
  'ഗുരുവായൂർ',
  'ചാവക്കാട്',
  'കുന്നംകുളം',
  'പുന്നയൂർക്കുളം',
  'ഒരുമനയൂർ',
  'പാവറട്ടി',
  'മുല്ലശ്ശേരി',
  'കടവല്ലൂർ',
];

export const CATEGORIES = [
  'കുടുംബം (ദമ്പതികൾ)',
  'പുരുഷൻ',
  'സ്ത്രീ',
  'യുവജനങ്ങൾ (18–25)',
  'വിദ്യാർത്ഥികൾ',
  'മുതിർന്ന പൗരന്മാർ',
];

export const CALL_STATUSES = [
  'Pending',
  'Called - Confirmed',
  'WhatsApp Sent',
  'Not Reachable',
  'Cancelled',
];

export const STATUS_STYLES = {
  Pending: 'bg-amber-50 text-amber-800 ring-amber-200',
  'Called - Confirmed': 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  'WhatsApp Sent': 'bg-sky-50 text-sky-800 ring-sky-200',
  'Not Reachable': 'bg-orange-50 text-orange-800 ring-orange-200',
  Cancelled: 'bg-rose-50 text-rose-800 ring-rose-200',
};

export const DEFAULT_WHATSAPP_TEMPLATE =
  `അസ്സലാമു അലൈക്കും {name},\n\n` +
  `വിസ്ഡം ഇസ്‌ലാമിക് ഓർഗനൈസേഷൻ ഗുരുവായൂർ സോൺ സംഘടിപ്പിക്കുന്ന *ദി സൊല്യൂഷൻ ഫാമിലി കോൺഫറൻസിലേക്ക്* ({zone} സോൺ) താങ്കളുടെ രജിസ്ട്രേഷൻ ലഭിച്ചു.\n\n` +
  `📅 തീയതി: 2027 ജനുവരി 3\n` +
  `⏰ സമയം: വൈകുന്നേരം 6:45 PM\n` +
  `📍 സ്ഥലം: വടക്കേക്കാട് നാലാം കല്ല്\n\n` +
  `പങ്കെടുക്കുന്നത് ദയവായി ഉറപ്പുവരുത്തുക. ഏവർക്കും സ്വാഗതം!`;
