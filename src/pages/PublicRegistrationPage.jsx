import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Loader2,
  Copy,
  Check,
  Download,
  Globe,
  X,
  UserPlus,
} from 'lucide-react';
import {
  EVENT_INFO,
  SEX_OPTIONS,
  DESIGNATIONS,
  PANCHAYATH_WARDS,
  ZONES,
} from '../constants/eventConfig';
import { createRegistration } from '../lib/registrations';
import { supabase } from '../lib/supabase';

const EVENT_TARGET_MS = new Date('2027-01-03T18:45:00+05:30').getTime();

const COPY = {
  ml: {
    org: 'വിസ്ഡം ഇസ്‌ലാമിക് ഓർഗനൈസേഷൻ ഗുരുവായൂർ',
    tagline: 'ഇസ്‌ലാം വഴി കാണിക്കുന്നു',
    title: 'ദി സൊല്യൂഷൻ — ഫാമിലി കോൺഫറൻസ്',
    date: '2027 ജനുവരി 3',
    time: 'വൈകിട്ട് 6.45 PM',
    venue: 'വടക്കേക്കാട്, നാലാം കല്ല്',
    speakersLabel: 'പങ്കെടുക്കുന്നവർ',
    speakers: ['ടി.കെ. അശ്റഫ്', 'ശിഹാബ് എടക്കര', 'ജാഫർ സലഫി'],
    registerBtn: 'ഇപ്പോൾ രജിസ്റ്റർ ചെയ്യുക',
    days: 'ദിവസം',
    hours: 'മണിക്കൂർ',
    minutes: 'മിനിറ്റ്',
    seconds: 'സെക്കൻഡ്',
    eventStarted: 'പരിപാടി ആരംഭിച്ചു — ഏവർക്കും സ്വാഗതം!',
    modalTitle: 'സീറ്റ് ഉറപ്പാക്കൂ',
    modalSubtitle: 'ഒരു മിനിറ്റിനുള്ളിൽ രജിസ്റ്റർ ചെയ്യാം',
    fullName: 'പൂർണ്ണമായ പേര്',
    fullNamePh: 'ഉദാ: മുഹമ്മദ് റഷീദ്',
    sex: 'ലിംഗം (Sex)',
    age: 'വയസ്സ്',
    agePh: 'ഉദാ: 32',
    phone: 'മൊബൈൽ നമ്പർ',
    phonePh: '10 അക്ക നമ്പർ',
    sameWa: 'മൊബൈൽ നമ്പർ തന്നെ',
    waNumber: 'വാട്സ്ആപ്പ് നമ്പർ',
    waPh: '10 അക്ക വാട്സ്ആപ്പ് നമ്പർ',
    designation: 'വിഭാഗം / Designation',
    panchayath: 'പഞ്ചായത്ത് / മുൻസിപ്പാലിറ്റി',
    ward: 'വാർഡ്',
    place: 'സ്ഥലം',
    optional: '(നിർബന്ധമില്ല)',
    placePh: 'ഉദാ: നാലാം കല്ല്, ജുമാ മസ്ജിദ് റോഡ്',
    notes: 'കുറിപ്പുകൾ',
    notesPh: 'കൂടെ വരുന്ന കുട്ടികളുടെ എണ്ണം അല്ലെങ്കിൽ മറ്റു നിർദ്ദേശങ്ങൾ',
    submit: 'രജിസ്ട്രേഷൻ പൂർത്തിയാക്കുക',
    submitting: 'രജിസ്റ്റർ ചെയ്യുന്നു…',
    errName: 'പൂർണ്ണമായ പേര് നൽകുക.',
    errPhone: '10 അക്ക മൊബൈൽ നമ്പർ നൽകുക.',
    errWa: '10 അക്ക വാട്സ്ആപ്പ് നമ്പർ നൽകുക.',
    errZone: 'പഞ്ചായത്ത് തിരഞ്ഞെടുക്കുക.',
    errUnit: 'വാർഡ് തിരഞ്ഞെടുക്കുക.',
    confirmed: 'രജിസ്ട്രേഷൻ പൂർത്തിയായി',
    thankYou: (name) => `നന്ദി, ${name}. പരിപാടിയിലേക്ക് താങ്കളെ സ്വാഗതം ചെയ്യുന്നു.`,
    regIdLabel: 'രജിസ്ട്രേഷൻ ഐഡി',
    copyId: 'പകർത്തുക',
    copied: 'പകർത്തി',
    saveTip: 'ഈ കാർഡിന്റെ സ്ക്രീൻഷോട്ട് സൂക്ഷിക്കുക. ഞങ്ങളുടെ വളണ്ടിയർമാർ ഉടൻ ബന്ധപ്പെടും.',
    registerAnother: 'മറ്റൊരാളെ രജിസ്റ്റർ ചെയ്യുക',
    closeBtn: 'അടയ്ക്കുക',
    langToggleTitle: 'Switch to English',
  },
  en: {
    org: 'Wisdom Islamic Organization Guruvayoor',
    tagline: 'Islam shows the way',
    title: 'The Solution — Family Conference',
    date: '3 January 2027',
    time: '6:45 PM',
    venue: 'Vadakkekkad, Nalam Kallu',
    speakersLabel: 'Speakers',
    speakers: ['T.K. Ashraf', 'Shihab Edakkara', 'Jafar Salafi'],
    registerBtn: 'Register now',
    days: 'Days',
    hours: 'Hours',
    minutes: 'Mins',
    seconds: 'Secs',
    eventStarted: 'The conference has begun — Welcome!',
    modalTitle: 'Reserve your seat',
    modalSubtitle: 'Register in less than a minute',
    fullName: 'Full name',
    fullNamePh: 'e.g. Muhammad Rashid',
    sex: 'Sex',
    age: 'Age',
    agePh: 'e.g. 32',
    phone: 'Mobile number',
    phonePh: '10-digit number',
    sameWa: 'Same as mobile',
    waNumber: 'WhatsApp number',
    waPh: '10-digit WhatsApp number',
    designation: 'Designation',
    panchayath: 'Panchayath / Municipality',
    ward: 'Ward',
    place: 'Place',
    optional: '(optional)',
    placePh: 'e.g. Nalam Kallu, Masjid Road',
    notes: 'Notes',
    notesPh: 'Number of children attending or any notes',
    submit: 'Complete registration',
    submitting: 'Submitting…',
    errName: 'Enter your full name.',
    errPhone: 'Enter a valid 10-digit mobile number.',
    errWa: 'Enter a valid 10-digit WhatsApp number.',
    errZone: 'Select your panchayath.',
    errUnit: 'Select your ward.',
    confirmed: 'Registration confirmed',
    thankYou: (name) => `Thank you, ${name}. We look forward to welcoming you.`,
    regIdLabel: 'Registration ID',
    copyId: 'Copy',
    copied: 'Copied',
    saveTip: 'Save a screenshot of this card. Our volunteer team will confirm shortly.',
    registerAnother: 'Register another person',
    closeBtn: 'Close',
    langToggleTitle: 'മലയാളത്തിലേക്ക് മാറ്റുക',
  },
};

const INITIAL_FORM = {
  fullName: '',
  sex: SEX_OPTIONS[0],
  age: '',
  phone: '',
  sameAsWhatsapp: true,
  whatsapp: '',
  category: DESIGNATIONS[0],
  zone: ZONES[0],
  unit: PANCHAYATH_WARDS[ZONES[0]][0],
  place: '',
  notes: '',
};

function getTimeLeft() {
  const diff = EVENT_TARGET_MS - Date.now();
  if (diff <= 0) {
    return { done: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  return {
    done: false,
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export default function PublicRegistrationPage() {
  const [lang, setLang] = useState('ml');
  const t = COPY[lang];

  const [isModalOpen, setIsModalOpen] = useState(true);
  const [timeLeft, setTimeLeft] = useState(getTimeLeft);

  const [form, setForm] = useState(INITIAL_FORM);
  const [liveWards, setLiveWards] = useState(PANCHAYATH_WARDS);
  const liveZones = Object.keys(liveWards);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchLiveMappings = async () => {
      const { data } = await supabase
        .from('cluster_mappings')
        .select('panchayath, ward, unit_cluster')
        .order('panchayath', { ascending: true })
        .order('ward', { ascending: true });
      if (data && data.length > 0) {
        const grouped = {};
        data.forEach((row) => {
          if (!grouped[row.panchayath]) grouped[row.panchayath] = [];
          if (!grouped[row.panchayath].includes(row.ward)) {
            grouped[row.panchayath].push(row.ward);
          }
        });
        setLiveWards(grouped);
      }
    };
    fetchLiveMappings();
  }, []);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [copiedId, setCopiedId] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      setForm((prev) => ({
        ...prev,
        [name]: checked,
        whatsapp: checked ? prev.phone : prev.whatsapp,
      }));
      return;
    }

    if (name === 'zone') {
      const firstWard = liveWards[value]?.[0] || '';
      setForm((prev) => ({ ...prev, zone: value, unit: firstWard }));
      if (errors.zone || errors.unit) {
        setErrors((prev) => ({ ...prev, zone: '', unit: '' }));
      }
      return;
    }

    const nextValue =
      name === 'phone' || name === 'whatsapp'
        ? value.replace(/\D/g, '').slice(0, 10)
        : name === 'age'
        ? value.replace(/\D/g, '').slice(0, 3)
        : value;
    setForm((prev) => ({ ...prev, [name]: nextValue }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submitError) setSubmitError('');
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      next.fullName = t.errName;
    }
    if (!/^[0-9]{10}$/.test(form.phone)) {
      next.phone = t.errPhone;
    }
    if (!form.sameAsWhatsapp && !/^[0-9]{10}$/.test(form.whatsapp)) {
      next.whatsapp = t.errWa;
    }
    if (!form.zone) {
      next.zone = t.errZone;
    }
    if (!form.unit) {
      next.unit = t.errUnit;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setSubmitError('');

    try {
      const saved = await createRegistration(form);
      setConfirmation(saved);
      setForm(INITIAL_FORM);
    } catch (err) {
      setSubmitError(
        err?.message || 'Unable to save your registration. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const copyRegistrationId = async () => {
    if (!confirmation?.registrationId) return;
    try {
      await navigator.clipboard.writeText(confirmation.registrationId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#0F4C4C] text-white">
      {/* Subtle floating atmospheric accents */}
      <div
        aria-hidden="true"
        className="animate-float-slow pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#C6922E]/22 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="animate-float-slower pointer-events-none absolute -bottom-16 -left-20 h-64 w-64 rounded-full bg-[#176B6B]/70 blur-3xl"
      />

      {/* Minimal Icon-Only Top Bar */}
      <nav className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3.5 sm:px-8">
        <img
          src="/wisdom-logo.png"
          alt="Wisdom Islamic Organization"
          className="h-8 w-auto object-contain sm:h-9"
        />

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLang((prev) => (prev === 'ml' ? 'en' : 'ml'))}
            aria-label={t.langToggleTitle}
            title={t.langToggleTitle}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-sm transition hover:bg-white/20"
          >
            <Globe className="h-4 w-4" />
          </button>

          {installPrompt && (
            <button
              type="button"
              onClick={handleInstallApp}
              aria-label="Install app"
              title="Install app"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#C6922E] text-[#1B2A29] transition hover:bg-[#D5A23E]"
            >
              <Download className="h-4 w-4" />
            </button>
          )}

          <Link
            to="/admin"
            aria-label="Admin panel"
            title="Admin panel"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-sm transition hover:bg-white/20"
          >
            <ShieldCheck className="h-4 w-4" />
          </Link>
        </div>
      </nav>

      {/* Single-Screen Program & Countdown View */}
      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-5 pb-6 text-center sm:px-8">
        {/* Handwritten Calligraphic Tagline */}
        <div className="mb-1 flex items-center gap-3">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#FFD43B]/80 sm:w-12" />
          <span
            className="text-xl tracking-wide text-[#FFE066] drop-shadow sm:text-2xl"
            style={{
              fontFamily: '"Chilanka", "Anek Malayalam", cursive',
            }}
          >
            {t.tagline}
          </span>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#FFD43B]/80 sm:w-12" />
        </div>

        {/* Poster Lockup: Red Family House + Stacked Title */}
        <div className="mt-4 inline-flex flex-col items-start text-left">
          <div className="mb-1.5 flex items-end justify-start gap-2 sm:gap-3">
            <span className="font-display text-4xl leading-none font-extrabold tracking-tight text-white drop-shadow sm:text-6xl">
              {lang === 'ml' ? 'ദി' : 'The'}
            </span>
            <svg
              viewBox="0 0 120 120"
              className="h-14 w-14 drop-shadow-md sm:h-20 sm:w-20"
              role="img"
              aria-label="Family Conference Logo"
            >
              {/* Red house base */}
              <path
                d="M16 56 L60 22 L104 56 L104 102 C104 107.5 99.5 112 94 112 L26 112 C20.5 112 16 107.5 16 102 Z"
                fill="#E11D48"
              />
              {/* Yellow speech bubble */}
              <path
                d="M54 12 C54 7.6 57.6 4 62 4 L98 4 C102.4 4 106 7.6 106 12 L106 34 C106 38.4 102.4 42 98 42 L74 42 L60 54 L62 42 L62 42 C57.6 42 54 38.4 54 34 Z"
                fill="#FFD43B"
              />
              {/* Left person */}
              <circle cx="38" cy="70" r="8" fill="#FFFFFF" />
              <path
                d="M25 102 C25 89 31 82 38 82 C45 82 51 89 51 102 Z"
                fill="#FFFFFF"
              />
              {/* Right person */}
              <circle cx="82" cy="70" r="8" fill="#FFFFFF" />
              <path
                d="M69 102 C69 89 75 82 82 82 C89 82 95 89 95 102 Z"
                fill="#FFFFFF"
              />
              {/* Center person (slightly taller) */}
              <circle cx="60" cy="60" r="10" fill="#FFFFFF" />
              <path
                d="M44 102 C44 85 51 74 60 74 C69 74 76 85 76 102 Z"
                fill="#FFFFFF"
                stroke="#E11D48"
                strokeWidth="2.5"
              />
            </svg>
          </div>
          <h1 className="font-display text-4xl leading-[1.08] font-extrabold tracking-tight text-white drop-shadow sm:text-6xl">
            {lang === 'ml' ? 'സൊല്യൂഷൻ' : 'Solution'}
          </h1>
          <p className="font-display mt-1 text-xl font-bold tracking-tight text-[#FFD43B] drop-shadow sm:text-3xl">
            {lang === 'ml' ? 'ഫാമിലി കോൺഫറൻസ്' : 'Family Conference'}
          </p>
        </div>

        <p className="mt-2 text-xs text-white/75 sm:text-sm">{t.org}</p>

        {/* Live Countdown Timer */}
        <div className="mt-5 w-full max-w-md sm:mt-7">
          {timeLeft.done ? (
            <p className="rounded-2xl border border-[#C6922E]/40 bg-[#C6922E]/15 px-4 py-3 text-sm font-semibold text-[#F6ECD6]">
              {t.eventStarted}
            </p>
          ) : (
            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {[
                { label: t.days, value: timeLeft.days },
                { label: t.hours, value: timeLeft.hours },
                { label: t.minutes, value: timeLeft.minutes },
                { label: t.seconds, value: timeLeft.seconds },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-2xl border border-white/15 bg-white/10 px-2 py-2.5 backdrop-blur-sm sm:py-3.5"
                >
                  <p className="font-display text-2xl font-bold tabular-nums text-[#F6ECD6] sm:text-3xl">
                    {String(unit.value).padStart(2, '0')}
                  </p>
                  <p className="mt-0.5 text-[10px] font-medium text-white/75 sm:text-xs">
                    {unit.label}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Event Meta */}
        <div className="mt-5 grid w-full max-w-lg grid-cols-3 gap-2 rounded-2xl border border-white/15 bg-black/15 px-3 py-3 text-center backdrop-blur-sm sm:mt-6 sm:px-5 sm:py-4">
          <div className="flex flex-col items-center gap-1">
            <Calendar className="h-4 w-4 text-[#E5B85B]" />
            <p className="text-[11px] font-medium text-white sm:text-xs">{t.date}</p>
          </div>
          <div className="flex flex-col items-center gap-1 border-x border-white/15 px-1">
            <Clock className="h-4 w-4 text-[#E5B85B]" />
            <p className="text-[11px] font-medium text-white sm:text-xs">{t.time}</p>
          </div>
          <div className="flex flex-col items-center gap-1">
            <MapPin className="h-4 w-4 text-[#E5B85B]" />
            <p className="text-[11px] font-medium text-white sm:text-xs">{t.venue}</p>
          </div>
        </div>

        {/* Speakers */}
        <p className="mt-4 text-xs text-white/80 sm:text-sm">
          <span className="text-[#F6ECD6]">{t.speakersLabel}:</span>{' '}
          {t.speakers.join(' • ')}
        </p>

        {/* Primary CTA to reopen Registration Popup */}
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#C6922E] px-7 py-3.5 text-sm font-bold text-[#1B2A29] shadow-lg shadow-black/25 transition hover:bg-[#D5A23E] active:scale-[0.98]"
        >
          <UserPlus className="h-4 w-4" />
          {t.registerBtn}
        </button>

        <p className="mt-4 text-[11px] text-white/60">{EVENT_INFO.welcome}</p>
      </main>

      {/* POPUP REGISTRATION MODAL */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-[#0A2626]/70 backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-white text-[#1B2A29] shadow-2xl"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-[#DDE5E2] bg-[#0F4C4C] px-5 py-3.5 text-white">
                <div>
                  <h2 className="font-display text-lg font-semibold leading-tight">
                    {confirmation ? t.confirmed : t.modalTitle}
                  </h2>
                  <p className="text-[11px] text-white/75">
                    {confirmation ? t.regIdLabel : t.modalSubtitle}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setLang((prev) => (prev === 'ml' ? 'en' : 'ml'))}
                    aria-label={t.langToggleTitle}
                    title={t.langToggleTitle}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
                  >
                    <Globe className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    aria-label={t.closeBtn}
                    title={t.closeBtn}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-5">
                {confirmation ? (
                  <div className="space-y-4">
                    <div className="flex flex-col items-center text-center">
                      <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                        <CheckCircle2 className="h-7 w-7" />
                      </div>
                      <p className="text-sm text-[#526462]">
                        {t.thankYou(confirmation.fullName)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-[#C6922E]/70 bg-[#F6ECD6]/45 p-4">
                      <div>
                        <p className="text-[11px] font-medium text-[#526462]">
                          {t.regIdLabel}
                        </p>
                        <p className="text-xl font-bold tracking-wider text-[#0F4C4C]">
                          {confirmation.registrationId}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={copyRegistrationId}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#0F4C4C]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F4C4C] hover:bg-[#F8F9F5]"
                      >
                        {copiedId ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            {t.copied}
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            {t.copyId}
                          </>
                        )}
                      </button>
                    </div>

                    <dl className="grid grid-cols-2 gap-2.5 text-xs">
                      <div className="rounded-xl bg-[#F8F9F5] p-3">
                        <dt className="text-[#526462]">{t.phone}</dt>
                        <dd className="mt-0.5 font-semibold">+91 {confirmation.phone}</dd>
                      </div>
                      <div className="rounded-xl bg-[#F8F9F5] p-3">
                        <dt className="text-[#526462]">{t.designation}</dt>
                        <dd className="mt-0.5 font-semibold">{confirmation.category}</dd>
                      </div>
                      <div className="rounded-xl bg-[#F8F9F5] p-3">
                        <dt className="text-[#526462]">{t.panchayath}</dt>
                        <dd className="mt-0.5 font-semibold">{confirmation.zone}</dd>
                      </div>
                      <div className="rounded-xl bg-[#F8F9F5] p-3">
                        <dt className="text-[#526462]">{t.ward}</dt>
                        <dd className="mt-0.5 font-semibold">{confirmation.unit}</dd>
                      </div>
                    </dl>

                    <p className="text-center text-xs text-[#526462]">{t.saveTip}</p>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmation(null)}
                        className="flex-1 cursor-pointer rounded-xl border border-[#DDE5E2] bg-white px-4 py-2.5 text-xs font-semibold text-[#1B2A29] hover:bg-[#F8F9F5]"
                      >
                        {t.registerAnother}
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsModalOpen(false)}
                        className="flex-1 cursor-pointer rounded-xl bg-[#0F4C4C] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#176B6B]"
                      >
                        {t.closeBtn}
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
                    {submitError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    {/* Full Name */}
                    <div>
                      <label htmlFor="fullName" className="mb-1 block text-xs font-semibold">
                        {t.fullName} <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="fullName"
                        name="fullName"
                        type="text"
                        value={form.fullName}
                        onChange={handleChange}
                        placeholder={t.fullNamePh}
                        className={`w-full rounded-xl border bg-[#F8F9F5]/60 px-3.5 py-2.5 text-sm outline-none focus:bg-white focus:ring-2 ${
                          errors.fullName
                            ? 'border-rose-400 focus:ring-rose-200'
                            : 'border-[#DDE5E2] focus:border-[#0F4C4C] focus:ring-[#0F4C4C]/15'
                        }`}
                      />
                      {errors.fullName && (
                        <p className="mt-1 text-[11px] text-rose-600">{errors.fullName}</p>
                      )}
                    </div>

                    {/* Age (left) & Sex (right) */}
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label htmlFor="age" className="mb-1 block text-xs font-semibold">
                          {t.age}
                        </label>
                        <input
                          id="age"
                          name="age"
                          type="tel"
                          inputMode="numeric"
                          value={form.age}
                          onChange={handleChange}
                          placeholder={t.agePh}
                          className="w-full rounded-xl border border-[#DDE5E2] bg-[#F8F9F5]/60 px-3 py-2.5 text-sm outline-none focus:border-[#0F4C4C] focus:bg-white focus:ring-2 focus:ring-[#0F4C4C]/15"
                        />
                      </div>

                      <div className="col-span-2">
                        <span className="mb-1 block text-xs font-semibold">
                          {t.sex} <span className="text-rose-600">*</span>
                        </span>
                        <div className="grid grid-cols-2 gap-1.5">
                          {SEX_OPTIONS.map((option) => (
                            <label
                              key={option}
                              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-[11px] font-medium transition sm:text-xs ${
                                form.sex === option
                                  ? 'border-[#0F4C4C] bg-[#0F4C4C]/8 text-[#0F4C4C]'
                                  : 'border-[#DDE5E2] bg-[#F8F9F5]/60 text-[#526462]'
                              }`}
                            >
                              <input
                                type="radio"
                                name="sex"
                                value={option}
                                checked={form.sex === option}
                                onChange={handleChange}
                                className="accent-[#0F4C4C]"
                              />
                              {option.split(' ')[0]}
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Mobile Number */}
                    <div>
                      <label htmlFor="phone" className="mb-1 block text-xs font-semibold">
                        {t.phone} <span className="text-rose-600">*</span>
                      </label>
                      <div className="flex">
                        <span className="inline-flex items-center rounded-l-xl border border-r-0 border-[#DDE5E2] bg-[#F1F4F0] px-2.5 text-xs font-semibold text-[#526462]">
                          +91
                        </span>
                        <input
                          id="phone"
                          name="phone"
                          type="tel"
                          inputMode="numeric"
                          value={form.phone}
                          onChange={handleChange}
                          placeholder={t.phonePh}
                          className={`w-full rounded-r-xl border bg-[#F8F9F5]/60 px-3 py-2.5 text-sm outline-none focus:bg-white focus:ring-2 ${
                            errors.phone
                              ? 'border-rose-400 focus:ring-rose-200'
                              : 'border-[#DDE5E2] focus:border-[#0F4C4C] focus:ring-[#0F4C4C]/15'
                          }`}
                        />
                      </div>
                      {errors.phone && (
                        <p className="mt-1 text-[11px] text-rose-600">{errors.phone}</p>
                      )}
                    </div>

                    {/* WhatsApp Number right below Mobile with side tick */}
                    <div>
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <label htmlFor="whatsapp" className="text-xs font-semibold">
                          {t.waNumber} <span className="text-rose-600">*</span>
                        </label>
                        <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-[#0F4C4C]">
                          <input
                            type="checkbox"
                            name="sameAsWhatsapp"
                            checked={form.sameAsWhatsapp}
                            onChange={handleChange}
                            className="h-3.5 w-3.5 rounded accent-[#0F4C4C]"
                          />
                          {t.sameWa}
                        </label>
                      </div>
                      <div className="flex">
                        <span className="inline-flex items-center rounded-l-xl border border-r-0 border-[#DDE5E2] bg-[#F1F4F0] px-2.5 text-xs font-semibold text-[#526462]">
                          +91
                        </span>
                        <input
                          id="whatsapp"
                          name="whatsapp"
                          type="tel"
                          inputMode="numeric"
                          disabled={form.sameAsWhatsapp}
                          value={form.sameAsWhatsapp ? form.phone : form.whatsapp}
                          onChange={handleChange}
                          placeholder={t.waPh}
                          className={`w-full rounded-r-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 disabled:bg-[#EEF2EF] disabled:text-[#526462] ${
                            errors.whatsapp
                              ? 'border-rose-400 bg-white focus:ring-rose-200'
                              : 'border-[#DDE5E2] bg-[#F8F9F5]/60 focus:border-[#0F4C4C] focus:bg-white focus:ring-[#0F4C4C]/15'
                          }`}
                        />
                      </div>
                      {errors.whatsapp && !form.sameAsWhatsapp && (
                        <p className="mt-1 text-[11px] text-rose-600">{errors.whatsapp}</p>
                      )}
                    </div>

                    {/* Designation */}
                    <div>
                      <label htmlFor="category" className="mb-1 block text-xs font-semibold">
                        {t.designation} <span className="text-rose-600">*</span>
                      </label>
                      <select
                        id="category"
                        name="category"
                        value={form.category}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-[#DDE5E2] bg-[#F8F9F5]/60 px-3 py-2.5 text-xs outline-none focus:border-[#0F4C4C] focus:bg-white focus:ring-2 focus:ring-[#0F4C4C]/15"
                      >
                        {DESIGNATIONS.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Panchayath & Ward */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="zone" className="mb-1 block text-xs font-semibold">
                          {t.panchayath} <span className="text-rose-600">*</span>
                        </label>
                        <select
                          id="zone"
                          name="zone"
                          value={form.zone}
                          onChange={handleChange}
                          className="w-full rounded-xl border border-[#DDE5E2] bg-[#F8F9F5]/60 px-3 py-2.5 text-xs outline-none focus:border-[#0F4C4C] focus:bg-white focus:ring-2 focus:ring-[#0F4C4C]/15"
                        >
                          {liveZones.map((z) => (
                            <option key={z} value={z}>
                              {z}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="unit" className="mb-1 block text-xs font-semibold">
                          {t.ward} <span className="text-rose-600">*</span>
                        </label>
                        <select
                          id="unit"
                          name="unit"
                          value={form.unit}
                          onChange={handleChange}
                          className="w-full rounded-xl border border-[#DDE5E2] bg-[#F8F9F5]/60 px-3 py-2.5 text-xs outline-none focus:border-[#0F4C4C] focus:bg-white focus:ring-2 focus:ring-[#0F4C4C]/15"
                        >
                          {(liveWards[form.zone] || []).map((ward) => (
                            <option key={ward} value={ward}>
                              {ward}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Place */}
                    <div>
                      <label htmlFor="place" className="mb-1 block text-xs font-semibold">
                        {t.place} <span className="font-normal text-[#526462]">{t.optional}</span>
                      </label>
                      <input
                        id="place"
                        name="place"
                        type="text"
                        value={form.place}
                        onChange={handleChange}
                        placeholder={t.placePh}
                        className="w-full rounded-xl border border-[#DDE5E2] bg-[#F8F9F5]/60 px-3.5 py-2.5 text-sm outline-none focus:border-[#0F4C4C] focus:bg-white focus:ring-2 focus:ring-[#0F4C4C]/15"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F4C4C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#176B6B] disabled:opacity-65"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          {t.submitting}
                        </>
                      ) : (
                        t.submit
                      )}
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
