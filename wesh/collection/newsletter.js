const lettersForm = document.getElementById('letters-form');
lettersForm.querySelector('button').disabled = false;
lettersForm.addEventListener('submit', event => {
  event.preventDefault();
  lettersForm.reset();
  document.getElementById('letters-result').textContent = 'Форма проверена. Подписка откроется вместе с магазином.';
});
lettersForm.addEventListener('input', () => {
  document.getElementById('letters-result').textContent = '';
});

