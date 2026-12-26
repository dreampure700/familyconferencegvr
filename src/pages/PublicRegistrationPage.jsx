import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  HeartHandshake,
  UtensilsCrossed,
  CheckCircle2,
  AlertCircle,
  ArrowDown,
  ShieldCheck,
  Loader2,
  Copy,
  Check,
  Download,
} from 'lucide-react';
import {
  EVENT_INFO,
  SEX_OPTIONS,
  DESIGNATIONS,
  PANCHAYATH_WARDS,
  ZONES,
} from '../constants/eventConfig';
import { createRegistration } from '../lib/registrations';

const HERO_CONTAINER = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.08 },
  },
};

const HERO_ITEM = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

const HIGHLIGHTS = [
  {
    icon: Users,
    title: 'എല്ലാ തലമുറകൾക്കും അനുയോജ്യം',
    description:
      'മാതാപിതാക്കൾക്കും യുവാക്കൾക്കും മുതിർന്നവർക്കും ഒരുമിച്ച് പങ്കെടുക്കാവുന്ന പ്രഭാഷണങ്ങളും ചർച്ചകളും.',
  },
  {
    icon: HeartHandshake,
    title: 'കുടുംബ സംഗമം',
    description:
      'ഗുരുവായൂർ സോണിലെ എല്ലാ യൂണിറ്റുകളിൽ നിന്നുമുള്ള കുടുംബങ്ങളെ പരിചയപ്പെടാനും ഒരുമിച്ചുകൂടാനുമുള്ള അവസരം.',
  },
  {
    icon: UtensilsCrossed,
    title: 'സൗജന്യ ഭക്ഷണവും സൗകര്യങ്ങളും',
    description:
      'രജിസ്റ്റർ ചെയ്ത എല്ലാ അതിഥികൾക്കും ലഘുഭക്ഷണവും മികച്ച ഇരിപ്പിട സൗകര്യങ്ങളും ഒരുക്കിയിട്ടുണ്ട്.',
  },
];

const INITIAL_FORM = {
  fullName: '',
  sex: SEX_OPTIONS[0],
  phone: '',
  sameAsWhatsapp: true,
  whatsapp: '',
  category: DESIGNATIONS[0],
  zone: ZONES[0],
  unit: PANCHAYATH_WARDS[ZONES[0]][0],
  place: '',
  notes: '',
};

export default function PublicRegistrationPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [copiedId, setCopiedId] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);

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
      const firstWard = PANCHAYATH_WARDS[value]?.[0] || '';
      setForm((prev) => ({ ...prev, zone: value, unit: firstWard }));
      if (errors.zone || errors.unit) {
        setErrors((prev) => ({ ...prev, zone: '', unit: '' }));
      }
      return;
    }

    const nextValue =
      name === 'phone' || name === 'whatsapp'
        ? value.replace(/\D/g, '').slice(0, 10)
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
      next.fullName = 'പൂർണ്ണമായ പേര് നൽകുക.';
    }
    if (!/^[0-9]{10}$/.test(form.phone)) {
      next.phone = '10 അക്ക മൊബൈൽ നമ്പർ നൽകുക.';
    }
    if (!form.sameAsWhatsapp && !/^[0-9]{10}$/.test(form.whatsapp)) {
      next.whatsapp = '10 അക്ക വാട്സ്ആപ്പ് നമ്പർ നൽകുക.';
    }
    if (!form.zone) {
      next.zone = 'പഞ്ചായത്ത് തിരഞ്ഞെടുക്കുക.';
    }
    if (!form.unit) {
      next.unit = 'വാർഡ് തിരഞ്ഞെടുക്കുക.';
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

  const scrollToForm = () => {
    const el = document.getElementById('register');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const copyRegistrationId = async () => {
    if (!confirmation?.registrationId) return;
    try {
      await navigator.clipboard.writeText(confirmation.registrationId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // ignore clipboard errors on unsupported contexts
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9F5] text-[#1B2A29]">
      {/* Hero Section */}
      <header className="relative overflow-hidden bg-[#0F4C4C] text-white">
        {/* Subtle floating atmospheric accents */}
        <div
          aria-hidden="true"
          className="animate-float-slow pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#C6922E]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="animate-float-slower pointer-events-none absolute bottom-0 -left-20 h-72 w-72 rounded-full bg-[#176B6B]/60 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.06),transparent_45%)]"
        />

        {/* Minimal Top Nav */}
        <nav className="relative z-10 mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 items-center rounded-xl bg-white px-2.5 py-1 shadow-sm">
              <img
                src="/wisdom-logo.png"
                alt="Wisdom Islamic Organization"
                className="h-7 w-auto object-contain"
              />
            </div>
            <span className="hidden text-xs font-medium tracking-wide text-white/90 sm:inline">
              ഗുരുവായൂർ സോൺ
            </span>
          </div>
          <div className="flex items-center gap-2">
            {installPrompt && (
              <button
                type="button"
                onClick={handleInstallApp}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#C6922E] px-3 py-1.5 text-xs font-semibold text-[#1B2A29] transition hover:bg-[#D5A23E]"
              >
                <Download className="h-3.5 w-3.5" />
                ആപ്പ് ഇൻസ്റ്റാൾ ചെയ്യുക
              </button>
            )}
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6922E]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              അഡ്മിൻ
            </Link>
          </div>
        </nav>

        {/* Hero Copy */}
        <motion.div
          variants={HERO_CONTAINER}
          initial="hidden"
          animate="visible"
          className="relative z-10 mx-auto max-w-6xl px-5 pt-8 pb-20 sm:px-8 sm:pt-14 sm:pb-28"
        >
          <motion.div variants={HERO_ITEM} className="mb-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C6922E]/40 bg-[#C6922E]/15 px-3.5 py-1 text-xs font-medium text-[#F6ECD6]">
              വിസ്ഡം ഇസ്‌ലാമിക് ഓർഗനൈസേഷൻ • {EVENT_INFO.year}
            </span>
          </motion.div>

          <motion.h1
            variants={HERO_ITEM}
            className="font-display max-w-3xl text-4xl leading-[1.08] font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            {EVENT_INFO.title}
          </motion.h1>

          <motion.p
            variants={HERO_ITEM}
            className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg"
          >
            {EVENT_INFO.tagline}
          </motion.p>

          {/* Event Details Strip */}
          <motion.div
            variants={HERO_ITEM}
            className="mt-9 grid max-w-3xl grid-cols-1 gap-4 border-t border-white/15 pt-7 sm:grid-cols-3"
          >
            <div className="flex items-start gap-3">
              <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-[#E5B85B]" />
              <div>
                <p className="text-xs text-white/65">തീയതി</p>
                <p className="text-sm font-medium text-white">{EVENT_INFO.dateLabel}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#E5B85B]" />
              <div>
                <p className="text-xs text-white/65">സമയം</p>
                <p className="text-sm font-medium text-white">{EVENT_INFO.timeLabel}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#E5B85B]" />
              <div>
                <p className="text-xs text-white/65">സ്ഥലം</p>
                <p className="text-sm font-medium text-white">{EVENT_INFO.venueName}</p>
              </div>
            </div>
          </motion.div>

          <motion.div variants={HERO_ITEM} className="mt-10 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={scrollToForm}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#C6922E] px-6 py-3.5 text-sm font-semibold text-[#1B2A29] shadow-lg shadow-black/20 transition hover:bg-[#D5A23E] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F4C4C]"
            >
              ഇപ്പോൾ രജിസ്റ്റർ ചെയ്യുക
              <ArrowDown className="h-4 w-4" />
            </button>
            <p className="text-xs text-white/75">
              പങ്കെടുക്കുന്നവർ: {EVENT_INFO.speakers.join(' • ')}
            </p>
          </motion.div>
        </motion.div>
      </header>

      {/* Highlights Section */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="max-w-xl">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1B2A29] sm:text-3xl">
            പ്രധാന ആകർഷണങ്ങൾ
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#526462] sm:text-base">
            ഗുരുവായൂർ സോണിലെ എല്ലാ കുടുംബങ്ങൾക്കും ഏവർക്കും സ്വാഗതം.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {HIGHLIGHTS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="rounded-2xl border border-[#DDE5E2] bg-white p-6"
              >
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F4C4C]/8 text-[#0F4C4C]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-semibold text-[#1B2A29]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#526462]">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Registration Form Section */}
      <section id="register" className="border-t border-[#DDE5E2] bg-white/60 py-16 sm:py-24">
        <div className="mx-auto max-w-2xl px-5 sm:px-8">
          <div className="mb-8 text-center">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#1B2A29] sm:text-4xl">
              സീറ്റ് ഉറപ്പാക്കൂ
            </h2>
            <p className="mt-2.5 text-sm text-[#526462] sm:text-base">
              ഒരു മിനിറ്റിനുള്ളിൽ രജിസ്റ്റർ ചെയ്യാം. ഉടൻ തന്നെ രജിസ്ട്രേഷൻ ഐഡി ലഭിക്കും.
            </p>
          </div>

          <AnimatePresence mode="wait">
            {confirmation ? (
              <motion.div
                key="confirmation"
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden rounded-3xl border border-[#0F4C4C]/20 bg-white shadow-xl shadow-[#0F4C4C]/8"
              >
                <div className="bg-[#0F4C4C] px-6 py-7 text-center text-white sm:px-8">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#C6922E]/25 text-[#F6ECD6]">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h3 className="font-display text-2xl font-semibold">
                    രജിസ്ട്രേഷൻ പൂർത്തിയായി
                  </h3>
                  <p className="mt-1.5 text-sm text-white/80">
                    നന്ദി, {confirmation.fullName}. പരിപാടിയിലേക്ക് താങ്കളെ സ്വാഗതം ചെയ്യുന്നു.
                  </p>
                </div>

                <div className="p-6 sm:p-8">
                  <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-dashed border-[#C6922E]/60 bg-[#F6ECD6]/45 p-5 sm:flex-row">
                    <div className="text-center sm:text-left">
                      <p className="text-xs font-medium text-[#526462]">രജിസ്ട്രേഷൻ ഐഡി</p>
                      <p className="mt-0.5 text-2xl font-bold tracking-wider text-[#0F4C4C]">
                        {confirmation.registrationId}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={copyRegistrationId}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#0F4C4C]/20 bg-white px-4 py-2 text-xs font-semibold text-[#0F4C4C] transition hover:bg-[#F8F9F5]"
                    >
                      {copiedId ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          പകർത്തി
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          ഐഡി പകർത്തുക
                        </>
                      )}
                    </button>
                  </div>

                  <dl className="mt-6 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                    <div className="rounded-xl bg-[#F8F9F5] p-3.5">
                      <dt className="text-xs text-[#526462]">മൊബൈൽ / വാട്സ്ആപ്പ്</dt>
                      <dd className="mt-0.5 font-medium text-[#1B2A29]">+91 {confirmation.phone}</dd>
                    </div>
                    <div className="rounded-xl bg-[#F8F9F5] p-3.5">
                      <dt className="text-xs text-[#526462]">വിഭാഗം</dt>
                      <dd className="mt-0.5 font-medium text-[#1B2A29]">{confirmation.category}</dd>
                    </div>
                    <div className="rounded-xl bg-[#F8F9F5] p-3.5">
                      <dt className="text-xs text-[#526462]">സോൺ</dt>
                      <dd className="mt-0.5 font-medium text-[#1B2A29]">{confirmation.zone}</dd>
                    </div>
                    <div className="rounded-xl bg-[#F8F9F5] p-3.5">
                      <dt className="text-xs text-[#526462]">യൂണിറ്റ് / സ്ഥലം</dt>
                      <dd className="mt-0.5 font-medium text-[#1B2A29]">{confirmation.unit}</dd>
                    </div>
                  </dl>

                  <p className="mt-5 text-center text-xs text-[#526462]">
                    ഈ കാർഡിന്റെ സ്ക്രീൻഷോട്ട് സൂക്ഷിക്കുക. ഞങ്ങളുടെ വളണ്ടിയർമാർ ഉടൻ തന്നെ വിളിച്ചോ വാട്സ്ആപ്പിലൂടെയോ ഉറപ്പുവരുത്തും.
                  </p>

                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setConfirmation(null)}
                      className="cursor-pointer rounded-full border border-[#DDE5E2] bg-white px-5 py-2.5 text-sm font-medium text-[#1B2A29] transition hover:border-[#0F4C4C]/40 hover:text-[#0F4C4C]"
                    >
                      മറ്റൊരാളെ രജിസ്റ്റർ ചെയ്യുക
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleSubmit}
                noValidate
                className="rounded-3xl border border-[#DDE5E2] bg-white p-6 shadow-sm sm:p-9"
              >
                {submitError && (
                  <div
                    role="alert"
                    className="mb-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {/* Full Name */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="fullName"
                      className="mb-1.5 block text-sm font-medium text-[#1B2A29]"
                    >
                      പൂർണ്ണമായ പേര് <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      value={form.fullName}
                      onChange={handleChange}
                      placeholder="ഉദാ: മുഹമ്മദ് റഷീദ്"
                      autoComplete="name"
                      className={`w-full rounded-xl border bg-[#F8F9F5]/60 px-4 py-3 text-sm text-[#1B2A29] outline-none transition placeholder:text-[#8A9B96] focus:bg-white focus:ring-2 ${
                        errors.fullName
                          ? 'border-rose-400 focus:ring-rose-200'
                          : 'border-[#DDE5E2] focus:border-[#0F4C4C] focus:ring-[#0F4C4C]/15'
                      }`}
                    />
                    {errors.fullName && (
                      <p className="mt-1.5 text-xs text-rose-600">{errors.fullName}</p>
                    )}
                  </div>

                  {/* Sex: Male / Female */}
                  <div className="sm:col-span-2">
                    <span className="mb-1.5 block text-sm font-medium text-[#1B2A29]">
                      ലിംഗം (Sex) <span className="text-rose-600">*</span>
                    </span>
                    <div className="grid grid-cols-2 gap-3">
                      {SEX_OPTIONS.map((option) => (
                        <label
                          key={option}
                          className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition ${
                            form.sex === option
                              ? 'border-[#0F4C4C] bg-[#0F4C4C]/8 text-[#0F4C4C]'
                              : 'border-[#DDE5E2] bg-[#F8F9F5]/60 text-[#526462] hover:border-[#0F4C4C]/40'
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
                          {option}
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Mobile Number */}
                  <div>
                    <label
                      htmlFor="phone"
                      className="mb-1.5 block text-sm font-medium text-[#1B2A29]"
                    >
                      മൊബൈൽ നമ്പർ <span className="text-rose-600">*</span>
                    </label>
                    <div className="flex">
                      <span className="inline-flex items-center rounded-l-xl border border-r-0 border-[#DDE5E2] bg-[#F1F4F0] px-3 text-sm font-medium text-[#526462]">
                        +91
                      </span>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        inputMode="numeric"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="10 അക്ക നമ്പർ"
                        autoComplete="tel-national"
                        className={`w-full rounded-r-xl border bg-[#F8F9F5]/60 px-3.5 py-3 text-sm text-[#1B2A29] outline-none transition placeholder:text-[#8A9B96] focus:bg-white focus:ring-2 ${
                          errors.phone
                            ? 'border-rose-400 focus:ring-rose-200'
                            : 'border-[#DDE5E2] focus:border-[#0F4C4C] focus:ring-[#0F4C4C]/15'
                        }`}
                      />
                    </div>
                    {errors.phone && (
                      <p className="mt-1.5 text-xs text-rose-600">{errors.phone}</p>
                    )}

                    <label className="mt-2.5 flex cursor-pointer items-center gap-2 text-xs text-[#526462]">
                      <input
                        type="checkbox"
                        name="sameAsWhatsapp"
                        checked={form.sameAsWhatsapp}
                        onChange={handleChange}
                        className="h-4 w-4 rounded border-[#DDE5E2] accent-[#0F4C4C]"
                      />
                      ഇത് തന്നെയാണ് വാട്സ്ആപ്പ് നമ്പർ
                    </label>
                  </div>

                  {/* Designation */}
                  <div>
                    <label
                      htmlFor="category"
                      className="mb-1.5 block text-sm font-medium text-[#1B2A29]"
                    >
                      വിഭാഗം / Designation <span className="text-rose-600">*</span>
                    </label>
                    <select
                      id="category"
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-[#DDE5E2] bg-[#F8F9F5]/60 px-4 py-3 text-sm text-[#1B2A29] outline-none transition focus:border-[#0F4C4C] focus:bg-white focus:ring-2 focus:ring-[#0F4C4C]/15"
                    >
                      {DESIGNATIONS.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Separate WhatsApp Number if unchecked */}
                  {!form.sameAsWhatsapp && (
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="whatsapp"
                        className="mb-1.5 block text-sm font-medium text-[#1B2A29]"
                      >
                        വാട്സ്ആപ്പ് നമ്പർ <span className="text-rose-600">*</span>
                      </label>
                      <div className="flex">
                        <span className="inline-flex items-center rounded-l-xl border border-r-0 border-[#DDE5E2] bg-[#F1F4F0] px-3 text-sm font-medium text-[#526462]">
                          +91
                        </span>
                        <input
                          id="whatsapp"
                          name="whatsapp"
                          type="tel"
                          inputMode="numeric"
                          value={form.whatsapp}
                          onChange={handleChange}
                          placeholder="10 അക്ക വാട്സ്ആപ്പ് നമ്പർ"
                          className={`w-full rounded-r-xl border bg-[#F8F9F5]/60 px-3.5 py-3 text-sm text-[#1B2A29] outline-none transition placeholder:text-[#8A9B96] focus:bg-white focus:ring-2 ${
                            errors.whatsapp
                              ? 'border-rose-400 focus:ring-rose-200'
                              : 'border-[#DDE5E2] focus:border-[#0F4C4C] focus:ring-[#0F4C4C]/15'
                          }`}
                        />
                      </div>
                      {errors.whatsapp && (
                        <p className="mt-1.5 text-xs text-rose-600">{errors.whatsapp}</p>
                      )}
                    </div>
                  )}

                  {/* Panchayath */}
                  <div>
                    <label
                      htmlFor="zone"
                      className="mb-1.5 block text-sm font-medium text-[#1B2A29]"
                    >
                      പഞ്ചായത്ത് / മുൻസിപ്പാലിറ്റി <span className="text-rose-600">*</span>
                    </label>
                    <select
                      id="zone"
                      name="zone"
                      value={form.zone}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-[#DDE5E2] bg-[#F8F9F5]/60 px-4 py-3 text-sm text-[#1B2A29] outline-none transition focus:border-[#0F4C4C] focus:bg-white focus:ring-2 focus:ring-[#0F4C4C]/15"
                    >
                      {ZONES.map((z) => (
                        <option key={z} value={z}>
                          {z}
                        </option>
                      ))}
                    </select>
                    {errors.zone && (
                      <p className="mt-1.5 text-xs text-rose-600">{errors.zone}</p>
                    )}
                  </div>

                  {/* Ward & Place */}
                  <div>
                    <label
                      htmlFor="unit"
                      className="mb-1.5 block text-sm font-medium text-[#1B2A29]"
                    >
                      വാർഡ് & സ്ഥലം <span className="text-rose-600">*</span>
                    </label>
                    <select
                      id="unit"
                      name="unit"
                      value={form.unit}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-[#DDE5E2] bg-[#F8F9F5]/60 px-4 py-3 text-sm text-[#1B2A29] outline-none transition focus:border-[#0F4C4C] focus:bg-white focus:ring-2 focus:ring-[#0F4C4C]/15"
                    >
                      {(PANCHAYATH_WARDS[form.zone] || []).map((ward) => (
                        <option key={ward} value={ward}>
                          {ward}
                        </option>
                      ))}
                    </select>
                    {errors.unit && (
                      <p className="mt-1.5 text-xs text-rose-600">{errors.unit}</p>
                    )}
                  </div>

                  {/* Type Place (optional) */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="place"
                      className="mb-1.5 block text-sm font-medium text-[#1B2A29]"
                    >
                      സ്ഥലം / ലാൻഡ്‌മാർക്ക് (Place){' '}
                      <span className="font-normal text-[#526462]">(നിർബന്ധമില്ല)</span>
                    </label>
                    <input
                      id="place"
                      name="place"
                      type="text"
                      value={form.place}
                      onChange={handleChange}
                      placeholder="ഉദാ: നാലാം കല്ല്, ജുമാ മസ്ജിദ് റോഡ്"
                      className="w-full rounded-xl border border-[#DDE5E2] bg-[#F8F9F5]/60 px-4 py-3 text-sm text-[#1B2A29] outline-none transition placeholder:text-[#8A9B96] focus:border-[#0F4C4C] focus:bg-white focus:ring-2 focus:ring-[#0F4C4C]/15"
                    />
                  </div>

                  {/* Notes */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="notes"
                      className="mb-1.5 block text-sm font-medium text-[#1B2A29]"
                    >
                      കുറിപ്പുകൾ <span className="font-normal text-[#526462]">(നിർബന്ധമില്ല)</span>
                    </label>
                    <textarea
                      id="notes"
                      name="notes"
                      rows={3}
                      value={form.notes}
                      onChange={handleChange}
                      placeholder="കൂടെ വരുന്ന കുട്ടികളുടെ എണ്ണം അല്ലെങ്കിൽ മറ്റു നിർദ്ദേശങ്ങൾ"
                      className="w-full resize-none rounded-xl border border-[#DDE5E2] bg-[#F8F9F5]/60 px-4 py-3 text-sm text-[#1B2A29] outline-none transition placeholder:text-[#8A9B96] focus:border-[#0F4C4C] focus:bg-white focus:ring-2 focus:ring-[#0F4C4C]/15"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-7 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F4C4C] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#176B6B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C4C] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-65"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      രജിസ്റ്റർ ചെയ്യുന്നു…
                    </>
                  ) : (
                    'രജിസ്ട്രേഷൻ പൂർത്തിയാക്കുക'
                  )}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#DDE5E2] bg-[#F8F9F5] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 text-xs text-[#526462] sm:flex-row sm:px-8">
          <p>
            © {EVENT_INFO.year} {EVENT_INFO.title}. All rights reserved.
          </p>
          <Link to="/admin" className="hover:text-[#0F4C4C] hover:underline">
            കോ-ഓർഡിനേറ്റർ ലോഗിൻ
          </Link>
        </div>
      </footer>
    </div>
  );
}
