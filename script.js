document.addEventListener('DOMContentLoaded', () => {
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const themeLabel = document.getElementById('themeLabel');
  const themeIcon = themeToggle.querySelector('.theme-icon');

  const form = document.getElementById('kindergartenForm');
  const childDobInput = document.getElementById('childDob');
  const agePreview = document.getElementById('agePreview');
  const ageGroupSelect = document.getElementById('ageGroup');
  const startDateInput = document.getElementById('startDate');
  const parentPhoneInput = document.getElementById('parentPhone');

  const hasPrivilegeCheck = document.getElementById('hasPrivilege');
  const privilegeField = document.getElementById('privilegeField');

  const progressFill = document.getElementById('progressFill');
  const progressPercent = document.getElementById('progressPercent');

  const resetBtn = document.getElementById('resetBtn');
  const successModal = document.getElementById('successModal');
  const closeModalX = document.getElementById('closeModalX');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const ticketNumberEl = document.getElementById('ticketNumber');
  const copyTicketBtn = document.getElementById('copyTicketBtn');
  const summaryContent = document.getElementById('summaryContent');

  // -----------------------------------------
  // 1. Theme Switcher (Jirai Dark <-> Pastel Cute)
  // -----------------------------------------
  themeToggle.addEventListener('click', () => {
    const current = htmlEl.getAttribute('data-theme');
    const next = current === 'dark' ? 'pastel' : 'dark';
    htmlEl.setAttribute('data-theme', next);

    if (next === 'pastel') {
      themeIcon.textContent = '🎀';
      themeLabel.textContent = 'Pastel Cute';
    } else {
      themeIcon.textContent = '🖤';
      themeLabel.textContent = 'Jirai Dark';
    }
  });

  // -----------------------------------------
  // 2. Date Constraints & Age / Group Auto-Helper
  // -----------------------------------------
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  childDobInput.max = todayStr;
  startDateInput.min = todayStr;

  // Default desired start date: September 1 of current or next year
  const defaultStart = new Date(today.getFullYear(), 8, 1);
  if (defaultStart < today) {
    defaultStart.setFullYear(today.getFullYear() + 1);
  }
  startDateInput.value = defaultStart.toISOString().split('T')[0];

  childDobInput.addEventListener('change', () => {
    const dobVal = childDobInput.value;
    if (!dobVal) {
      agePreview.textContent = 'Вкажіть дату для підбору групи';
      updateProgress();
      return;
    }

    const dob = new Date(dobVal);
    let years = today.getFullYear() - dob.getFullYear();
    let months = today.getMonth() - dob.getMonth();
    if (today.getDate() < dob.getDate()) {
      months--;
    }
    if (months < 0) {
      years--;
      months += 12;
    }

    const totalYearsFloat = years + months / 12;

    if (totalYearsFloat < 1.5) {
      agePreview.textContent = `Вік: ${years} р. ${months} міс. • Прийом із 1.5 років ♡`;
    } else if (totalYearsFloat > 7) {
      agePreview.textContent = `Вік: ${years} р. ${months} міс. • Старше дошкільного віку`;
    } else {
      agePreview.textContent = `Вік: ${years} р. ${months} міс. • Підібрано групу авто-магією ✨`;
      if (totalYearsFloat < 3) {
        ageGroupSelect.selectedIndex = 1;
      } else if (totalYearsFloat < 4) {
        ageGroupSelect.selectedIndex = 2;
      } else if (totalYearsFloat < 5) {
        ageGroupSelect.selectedIndex = 3;
      } else {
        ageGroupSelect.selectedIndex = 4;
      }
    }

    clearFieldError('childDob');
    clearFieldError('ageGroup');
    updateProgress();
  });

  // -----------------------------------------
  // 3. Phone Formatting (+380)
  // -----------------------------------------
  parentPhoneInput.addEventListener('input', (e) => {
    let digits = e.target.value.replace(/\D/g, '');
    if (digits.startsWith('380')) {
      digits = digits.slice(3);
    } else if (digits.startsWith('0')) {
      digits = digits.slice(1);
    }
    digits = digits.slice(0, 9);

    let formatted = '+380';
    if (digits.length > 0) formatted += ' (' + digits.slice(0, 2);
    if (digits.length >= 2) formatted += ') ';
    if (digits.length > 2) formatted += digits.slice(2, 5);
    if (digits.length > 5) formatted += '-' + digits.slice(5, 7);
    if (digits.length > 7) formatted += '-' + digits.slice(7, 9);

    e.target.value = digits.length === 0 ? '' : formatted;
    updateProgress();
  });

  // -----------------------------------------
  // 4. Conditional Privilege Field
  // -----------------------------------------
  hasPrivilegeCheck.addEventListener('change', () => {
    privilegeField.hidden = !hasPrivilegeCheck.checked;
  });

  // -----------------------------------------
  // 5. Live Progress Bar Calculation
  // -----------------------------------------
  const requiredFields = [
    () => document.getElementById('childFullName').value.trim().length >= 5,
    () => Boolean(childDobInput.value),
    () => Boolean(form.querySelector('input[name="childGender"]:checked')),
    () => document.getElementById('birthCert').value.trim().length >= 4,
    () => Boolean(ageGroupSelect.value),
    () => Boolean(startDateInput.value),
    () => document.getElementById('parentName').value.trim().length >= 5,
    () => parentPhoneInput.value.replace(/\D/g, '').length === 12,
    () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(document.getElementById('parentEmail').value.trim()),
    () => document.getElementById('address').value.trim().length >= 5,
    () => document.getElementById('consentCheck').checked
  ];

  function updateProgress() {
    const completed = requiredFields.filter(fn => fn()).length;
    const pct = Math.round((completed / requiredFields.length) * 100);
    progressFill.style.width = `${pct}%`;
    progressPercent.textContent = `${pct}%`;
  }

  form.addEventListener('input', updateProgress);
  form.addEventListener('change', updateProgress);
  updateProgress();

  // -----------------------------------------
  // 6. Validation Helpers
  // -----------------------------------------
  function setFieldError(id, message) {
    const errEl = document.getElementById(`err-${id}`);
    if (errEl) {
      errEl.textContent = message;
      const group = errEl.closest('.form-group');
      if (group) group.classList.add('has-error');
    }
  }

  function clearFieldError(id) {
    const errEl = document.getElementById(`err-${id}`);
    if (errEl) {
      errEl.textContent = '';
      const group = errEl.closest('.form-group');
      if (group) group.classList.remove('has-error');
    }
  }

  function validateForm() {
    let isValid = true;
    const ids = [
      'childFullName', 'childDob', 'childGender', 'birthCert',
      'ageGroup', 'startDate', 'parentName', 'parentPhone',
      'parentEmail', 'address', 'consentCheck'
    ];
    ids.forEach(clearFieldError);

    const childName = document.getElementById('childFullName').value.trim();
    if (childName.length < 5) {
      setFieldError('childFullName', '♡ Будь ласка, введіть повне ПІБ дитини');
      isValid = false;
    }

    if (!childDobInput.value) {
      setFieldError('childDob', '♡ Оберіть дату народження дитини');
      isValid = false;
    }

    if (!form.querySelector('input[name="childGender"]:checked')) {
      setFieldError('childGender', '♡ Оберіть стать дитини');
      isValid = false;
    }

    if (document.getElementById('birthCert').value.trim().length < 4) {
      setFieldError('birthCert', '♡ Вкажіть серію та номер свідоцтва');
      isValid = false;
    }

    if (!ageGroupSelect.value) {
      setFieldError('ageGroup', '♡ Оберіть вікову групу');
      isValid = false;
    }

    if (!startDateInput.value) {
      setFieldError('startDate', '♡ Вкажіть бажану дату зарахування');
      isValid = false;
    }

    if (document.getElementById('parentName').value.trim().length < 5) {
      setFieldError('parentName', '♡ Введіть ПІБ одного з батьків або опікуна');
      isValid = false;
    }

    if (parentPhoneInput.value.replace(/\D/g, '').length !== 12) {
      setFieldError('parentPhone', '♡ Введіть коректний український номер (+380...)');
      isValid = false;
    }

    const emailVal = document.getElementById('parentEmail').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      setFieldError('parentEmail', '♡ Введіть коректну адресу електронної пошти');
      isValid = false;
    }

    if (document.getElementById('address').value.trim().length < 5) {
      setFieldError('address', '♡ Вкажіть адресу проживання');
      isValid = false;
    }

    if (!document.getElementById('consentCheck').checked) {
      setFieldError('consentCheck', '♡ Необхідно підтвердити згоду на обробку даних');
      isValid = false;
    }

    return isValid;
  }

  // -----------------------------------------
  // 7. Form Submit & Ticket Modal
  // -----------------------------------------
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!validateForm()) {
      const firstError = form.querySelector('.has-error');
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    // Generate unique queue code
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const ticketCode = `KU-2026-${randomDigits}`;
    ticketNumberEl.textContent = ticketCode;

    const genderVal = form.querySelector('input[name="childGender"]:checked').value;
    const scheduleVal = form.querySelector('input[name="scheduleType"]:checked').value;
    const medNotes = document.getElementById('medicalNotes').value.trim() || 'Особливостей немає';
    const privText = hasPrivilegeCheck.checked
      ? (document.getElementById('privilegeDetails').value.trim() || 'Наявна (підтверджується документально)')
      : 'Немає';

    const rows = [
      ['Дитина:', `${document.getElementById('childFullName').value.trim()} (${genderVal})`],
      ['Дата народження:', childDobInput.value],
      ['Група:', ageGroupSelect.value],
      ['Графік:', scheduleVal],
      ['Бажана дата вступу:', startDateInput.value],
      ['Представник:', document.getElementById('parentName').value.trim()],
      ['Телефон:', parentPhoneInput.value],
      ['Пільги:', privText],
      ['Примітки:', medNotes]
    ];

    summaryContent.innerHTML = rows.map(([k, v]) => `
      <div class="summary-row">
        <span class="summary-key">${k}</span>
        <span class="summary-val">${escapeHtml(v)}</span>
      </div>
    `).join('');

    successModal.hidden = false;
  });

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // Copy Ticket Button
  copyTicketBtn.addEventListener('click', () => {
    navigator.clipboard?.writeText(ticketNumberEl.textContent);
    const prev = copyTicketBtn.textContent;
    copyTicketBtn.textContent = '✓ Скопійовано!';
    setTimeout(() => {
      copyTicketBtn.textContent = prev;
    }, 1800);
  });

  // Close Modal
  function closeModal() {
    successModal.hidden = true;
  }
  closeModalX.addEventListener('click', closeModal);
  closeModalBtn.addEventListener('click', closeModal);
  successModal.addEventListener('click', (e) => {
    if (e.target === successModal) closeModal();
  });

  // Reset Form
  resetBtn.addEventListener('click', () => {
    form.reset();
    privilegeField.hidden = true;
    agePreview.textContent = 'Вкажіть дату для підбору групи';
    startDateInput.value = defaultStart.toISOString().split('T')[0];
    document.querySelectorAll('.error-msg').forEach(el => el.textContent = '');
    document.querySelectorAll('.has-error').forEach(el => el.classList.remove('has-error'));
    updateProgress();
  });

  // -----------------------------------------
  // 8. Cute Click Sparkles (♡ / ୨୧ / ✦)
  // -----------------------------------------
  const sparkleContainer = document.getElementById('clickSparkles');
  const symbols = ['♡', '୨୧', '✦', '♱', '🎀'];

  document.addEventListener('click', (e) => {
    const span = document.createElement('span');
    span.className = 'sparkle-particle';
    span.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    span.style.left = `${e.clientX}px`;
    span.style.top = `${e.clientY}px`;
    sparkleContainer.appendChild(span);
    setTimeout(() => span.remove(), 850);
  });
});
