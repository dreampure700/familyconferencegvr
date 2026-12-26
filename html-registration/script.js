(function () {
  const STORAGE_KEY = 'gzfc26_registrations';

  const form = document.getElementById('registration-form');
  const formAlert = document.getElementById('form-alert');
  const confirmationCard = document.getElementById('confirmation-card');
  const phoneInput = document.getElementById('phone');
  const copyIdBtn = document.getElementById('copy-id-btn');
  const newRegBtn = document.getElementById('new-reg-btn');
  const savedCountEl = document.getElementById('saved-count');

  let currentRegId = '';

  function getSavedRegistrations() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveRegistrations(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // ignore storage quota errors
    }
  }

  function updateSavedCount() {
    const count = getSavedRegistrations().length;
    savedCountEl.textContent =
      count > 0 ? `${count} registration${count === 1 ? '' : 's'} saved in this browser` : '';
  }

  function generateRegistrationId(phoneDigits) {
    const suffix = phoneDigits.slice(-4);
    const rand = Math.random().toString(36).substring(2, 5).toUpperCase();
    return `GFC26-${suffix}${rand}`;
  }

  function setError(fieldName, message) {
    const el = document.querySelector(`[data-error-for="${fieldName}"]`);
    if (el) el.textContent = message;
  }

  function clearErrors() {
    document.querySelectorAll('.error').forEach((el) => {
      el.textContent = '';
    });
    formAlert.hidden = true;
    formAlert.textContent = '';
  }

  function showAlert(message) {
    formAlert.textContent = message;
    formAlert.hidden = false;
  }

  // Allow digits only in phone input
  phoneInput.addEventListener('input', () => {
    phoneInput.value = phoneInput.value.replace(/\D/g, '').slice(0, 10);
    setError('phone', '');
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearErrors();

    const fullName = form.fullName.value.trim();
    const phone = form.phone.value.replace(/\D/g, '');
    const category = form.category.value;
    const zone = form.zone.value;
    const unit = form.unit.value.trim();
    const notes = form.notes.value.trim();

    let isValid = true;

    if (fullName.length < 2) {
      setError('fullName', 'Enter your full name.');
      isValid = false;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      setError('phone', 'Enter a valid 10-digit mobile number.');
      isValid = false;
    }

    if (!unit) {
      setError('unit', 'Enter your unit or place.');
      isValid = false;
    }

    if (!isValid) return;

    const existing = getSavedRegistrations();
    if (existing.some((item) => item.phone === phone)) {
      showAlert(
        'This mobile number is already registered on this device. Please contact your zone coordinator to update details.'
      );
      return;
    }

    const record = {
      registrationId: generateRegistrationId(phone),
      fullName,
      phone,
      category,
      zone,
      unit,
      notes,
      callStatus: 'Pending',
      createdAt: new Date().toISOString(),
    };

    existing.unshift(record);
    saveRegistrations(existing);
    updateSavedCount();

    currentRegId = record.registrationId;
    document.getElementById('confirm-greeting').textContent =
      `Thank you, ${record.fullName}. We look forward to welcoming you.`;
    document.getElementById('confirm-id').textContent = record.registrationId;
    document.getElementById('confirm-phone').textContent = `+91 ${record.phone}`;
    document.getElementById('confirm-category').textContent = record.category;
    document.getElementById('confirm-zone').textContent = record.zone;
    document.getElementById('confirm-unit').textContent = record.unit;

    form.hidden = true;
    confirmationCard.hidden = false;
    form.reset();
  });

  copyIdBtn.addEventListener('click', async () => {
    if (!currentRegId) return;
    try {
      await navigator.clipboard.writeText(currentRegId);
      copyIdBtn.textContent = 'Copied!';
      setTimeout(() => {
        copyIdBtn.textContent = 'Copy ID';
      }, 2000);
    } catch {
      copyIdBtn.textContent = currentRegId;
    }
  });

  newRegBtn.addEventListener('click', () => {
    confirmationCard.hidden = true;
    form.hidden = false;
    clearErrors();
  });

  updateSavedCount();
})();
