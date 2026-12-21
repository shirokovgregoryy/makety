// The preview checks the form locally. Neither addresses nor permissions are stored.
(() => {
  if (typeof validEmail!=='function') return;
  const form = document.getElementById('letters-form');
  const email = document.getElementById('letters-email');
  const button = form.querySelector('button');
  const result = document.getElementById('letters-result');
  const options = document.createElement('div');
  options.className = 'letters-options';
  options.hidden = true;
  options.innerHTML = `
    <label class="permission">
      <input type="checkbox" id="letters-data" required autocomplete="off" aria-describedby="letters-error">
      <span>Даю согласие на <a href="consent.html#email" target="_blank" rel="noopener">обработку адреса для рассылки<span class="sr-label"> (откроется в новой вкладке)</span></a></span>
    </label>
    <label class="permission">
      <input type="checkbox" id="letters-ads" required autocomplete="off" aria-describedby="letters-error">
      <span>Хочу получать <a href="mailing.html" target="_blank" rel="noopener">рекламные письма от «ВЕЩИ»<span class="sr-label"> (откроется в новой вкладке)</span></a></span>
    </label>
    <p id="letters-error" role="alert"></p>`;
  button.before(options);
  const data = document.getElementById('letters-data');
  const ads = document.getElementById('letters-ads');
  const error = document.getElementById('letters-error');

  email.setAttribute('aria-describedby','letters-info letters-error');
  function clearError() {
    if (email.hasAttribute('aria-invalid')) return;
    error.textContent = '';
    for (const input of [data, ads]) input.removeAttribute('aria-invalid');
  }
  function showChoices() {
    options.hidden = false;
    result.textContent = '';
  }
  email.addEventListener('focus', showChoices);
  email.addEventListener('input', () => {
    showChoices();
    email.removeAttribute('aria-invalid');
    data.checked = ads.checked = false;
    clearError();
  });
  options.addEventListener('change', clearError);
  form.addEventListener('submit', event => {
    event.preventDefault();
    showChoices();
    if (!validEmail(email)) {
      email.focus();
      email.setAttribute('aria-invalid','true');
      error.textContent = 'Укажите почту в формате name@example.com.';
      return;
    }
    if (!data.checked || !ads.checked) {
      const missing = !data.checked ? data : ads;
      error.textContent = !data.checked
        ? 'Для подписки разрешите обработку адреса.'
        : 'Для подписки подтвердите получение рекламных писем.';
      missing.setAttribute('aria-invalid', 'true');
      missing.focus();
      return;
    }
    form.reset();
    clearError();
    options.hidden = true;
    result.textContent = 'Форма проверена. В демоверсии подписка не оформляется.';
  });
  form.noValidate = true;
  button.disabled = false;
  if (email.value || document.activeElement === email) showChoices();
})();
