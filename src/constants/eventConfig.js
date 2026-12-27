export const APP_VERSION = '5.5';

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

export const SEX_OPTIONS = ['പുരുഷൻ (Male)', 'സ്ത്രീ (Female)'];

export const DESIGNATIONS = [
  'അംഗമല്ല (Not a Member)',
  'വിസ്‌ഡം ഓർഗനൈസേഷൻ (Wisdom Organisation)',
  'യൂത്ത് (Youth)',
  'സ്റ്റുഡന്റ്സ് (Students)',
  'വിമൻസ് (Womens)',
  'ഗേൾസ് (Girls)',
];

export const PANCHAYATH_WARDS = {
  'വടക്കേക്കാട് (Vadakkekkad)': [
    'വാർഡ് 1 — നാലാം കല്ല്',
    'വാർഡ് 2 — വടക്കേക്കാട് ടൗൺ',
    'വാർഡ് 3 — കുമാരനെല്ലൂർ',
    'വാർഡ് 4 — കാഞ്ഞിരമുക്ക്',
    'വാർഡ് 5 — ആലിങ്കൽ',
    'വാർഡ് 6 — ഞമനേങ്ങാട്',
    'വാർഡ് 7 — ചമക്കാല',
  ],
  'ഗുരുവായൂർ മുൻസിപ്പാലിറ്റി (Guruvayoor)': [
    'വാർഡ് 1 — ഈസ്റ്റ് നട',
    'വാർഡ് 2 — വെസ്റ്റ് നട',
    'വാർഡ് 3 — ചൂൽപ്പുറം',
    'വാർഡ് 4 — തൈക്കാട്',
    'വാർഡ് 5 — മമ്മിയൂർ',
    'വാർഡ് 6 — കോട്ടപ്പടി',
  ],
  'ചാവക്കാട് മുൻസിപ്പാലിറ്റി (Chavakkad)': [
    'വാർഡ് 1 — ചാവക്കാട് ടൗൺ',
    'വാർഡ് 2 — മണത്തല',
    'വാർഡ് 3 — പാലുവായ്',
    'വാർഡ് 4 — ബ്ലാങ്ങാട്',
    'വാർഡ് 5 — തിരുവത്ര',
  ],
  'പുന്നയൂർക്കുളം (Punnayurkulam)': [
    'വാർഡ് 1 — അണ്ടത്തോട്',
    'വാർഡ് 2 — ആൽത്തറ',
    'വാർഡ് 3 — കടിക്കാട്',
    'വാർഡ് 4 — ചമ്മന്നൂർ',
    'വാർഡ് 5 — പുന്നയൂർക്കുളം',
  ],
  'പുന്നയൂർ (Punnayur)': [
    'വാർഡ് 1 — എടക്കഴിയൂർ',
    'വാർഡ് 2 — അവിയൂർ',
    'വാർഡ് 3 — പഞ്ചവടി',
    'വാർഡ് 4 — നാലാം കല്ല് വെസ്റ്റ്',
  ],
  'ഒരുമനയൂർ (Orumanayur)': [
    'വാർഡ് 1 — ഒരുമനയൂർ ടൗൺ',
    'വാർഡ് 2 — മൂന്നാം കല്ല്',
    'വാർഡ് 3 — തങ്ങൾപ്പടി',
    'വാർഡ് 4 — കോഴിക്കുളങ്ങര',
  ],
  'കടപ്പുറം (Kadappuram)': [
    'വാർഡ് 1 — തൊട്ടാപ്പ്',
    'വാർഡ് 2 — അഞ്ചങ്ങാടി',
    'വാർഡ് 3 — മുനക്കകടവ്',
    'വാർഡ് 4 — കടപ്പുറം',
  ],
  'പാവറട്ടി (Pavaratty)': [
    'വാർഡ് 1 — പാവറട്ടി ടൗൺ',
    'വാർഡ് 2 — വെൺമേനാട്',
    'വാർഡ് 3 — എളവള്ളി',
    'വാർഡ് 4 — പൂവത്തൂർ',
  ],
};

export const ZONES = Object.keys(PANCHAYATH_WARDS);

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
  `വിസ്‌ഡം ഇസ്‌ലാമിക് ഓർഗനൈസേഷൻ ഗുരുവായൂർ സോൺ സംഘടിപ്പിക്കുന്ന *ദി സൊല്യൂഷൻ — ഫാമിലി കോൺഫറൻസിലേക്ക്* ({zone}) താങ്കളുടെ രജിസ്ട്രേഷൻ ലഭിച്ചു.\n\n` +
  `📅 തീയതി: 2027 ജനുവരി 3\n` +
  `⏰ സമയം: വൈകിട്ട് 6.45 PM\n` +
  `📍 സ്ഥലം: വടക്കേക്കാട്, നാലാം കല്ല്\n\n` +
  `പങ്കെടുക്കുന്നത് ദയവായി ഉറപ്പുവരുത്തുക. — ഏവർക്കും സ്വാഗതം —`;
