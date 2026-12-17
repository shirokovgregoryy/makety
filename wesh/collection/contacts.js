// Preview only. The fields have no submission names and never leave this page.
(() => {
  const byId = id => document.getElementById(id);
  const form = byId('letter');
  const letter = form.closest('.contacts-letter');
  const address = byId('reply-address');
  const question = byId('question');
  const consent = byId('reply-consent');
  const preview = byId('letter-preview');

  function showError(field, message) {
    byId(field.getAttribute('aria-describedby')).textContent = message;
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }

  for (const field of [address, question]) {
    field.addEventListener('input', () => {
      consent.checked = false;
      showError(field, '');
    });
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const email = address.value.trim();
    const message = question.value.trim();
    let error = '';
    if (!email) error = 'Укажите почту для ответа.';
    else if (!address.validity.valid || !email.split('@')[1]?.includes('.')) {
      error = 'Проверьте адрес почты. Например, name@example.com.';
    }
    showError(address, error);
    showError(question, message ? '' : 'Введите сообщение.');
    if (error || !message) {
      (error ? address : question).focus();
      return;
    }

    byId('reply-text').textContent = email;
    byId('question-text').textContent = message;
    byId('reply-permission').textContent = consent.checked
      ? 'Согласие на ответ отмечено только в этом примере. Письмо не отправлено.'
      : 'Без согласия на ответ. Письмо не отправлено.';
    form.hidden = true;
    preview.hidden = false;
    preview.querySelector('h3').focus();
    if (letter.offsetHeight < window.innerHeight - 90) letter.scrollIntoView({ block: 'nearest' });
  });

  function edit(clear) {
    if (clear) form.reset();
    byId('reply-text').textContent = '';
    byId('question-text').textContent = '';
    byId('reply-permission').textContent = '';
    preview.hidden = true;
    form.hidden = false;
    (clear ? address : question).focus();
  }
  byId('letter-edit').addEventListener('click', () => edit(false));
  byId('letter-clear').addEventListener('click', () => edit(true));
  letter.hidden = false;
})();
