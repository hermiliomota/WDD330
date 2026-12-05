
import CheckoutProcess from './CheckoutProcess.mjs';

import {
  loadHeaderFooter,
  removeAllAlerts
} from './utils.mjs';

loadHeaderFooter();

const checkoutProcess = new CheckoutProcess(
  'so-cart',
  '#order-summary'
);

checkoutProcess.init();

const form = document.querySelector('#checkout-form');
const zip = document.querySelector('#zip');
const expiration = document.querySelector('#expiration');
const message = document.querySelector('#checkout-message');
const submitButton = form.querySelector('button[type="submit"]');

function validateExpiration() {
  expiration.setCustomValidity('');

  const match = expiration.value.match(
    /^(0[1-9]|1[0-2])\/([0-9]{2})$/
  );

  if (!match) {
    expiration.setCustomValidity(
      'Enter a valid expiration date in MM/YY format.'
    );

    return;
  }

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);

  const expirationDate = new Date(year, month, 1);
  const currentDate = new Date();

  if (expirationDate <= currentDate) {
    expiration.setCustomValidity(
      'Your credit card has expired.'
    );
  }
}

expiration.addEventListener('input', validateExpiration);

zip.addEventListener('change', () => {
  if (zip.checkValidity()) {
    checkoutProcess.calculateOrderTotal();
  }
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  validateExpiration();

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  removeAllAlerts();

  submitButton.disabled = true;
  message.textContent = 'Processing your order...';

  try {
    await checkoutProcess.checkout(form);
  } finally {
    message.textContent = '';
    submitButton.disabled = false;
  }
});
