const form = document.querySelector('[data-quote]');
const service = form.elements.namedItem('servicio');
const town = form.elements.namedItem('municipio');
const detail = form.elements.namedItem('detalle');
const result = document.querySelector('[data-quote-result]');
const edit = result.querySelector('[data-quote-edit]');
const requested = new URLSearchParams(location.search).get('servicio');

if (requested && Array.from(service.options).some(option => option.value === requested)) {
  service.value = requested;
}

for (const field of [town, detail]) {
  field.addEventListener('input', () => field.setCustomValidity(''));
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const place = town.value.trim();
  const work = detail.value.trim();
  town.setCustomValidity(place ? '' : 'Indica el municipio del trabajo.');
  detail.setCustomValidity(work.length >= 10 ? '' : 'Describe brevemente qué necesitas resolver.');
  if (!form.reportValidity()) return;

  result.querySelector('[data-summary-service]').textContent = service.selectedOptions[0].textContent;
  result.querySelector('[data-summary-town]').textContent = place;
  result.querySelector('[data-summary-detail]').textContent = work;
  form.hidden = true;
  result.hidden = false;
  result.focus();
});

edit.addEventListener('click', () => {
  result.hidden = true;
  form.hidden = false;
  service.focus();
});

form.hidden = false;
