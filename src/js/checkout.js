
import CheckoutProcess from './CheckoutProcess.mjs';
import { loadHeaderFooter } from './utils.mjs';

loadHeaderFooter();

const checkoutProcess = new CheckoutProcess(
  'so-cart',
  '#order-summary'
);

checkoutProcess.init();

const form = document.querySelector('#checkout-form');
const zip = document.querySelector('#zip');
const message = document.querySelector('#checkout-message');
const submitButton = form.querySelector('button[type="submit"]');

zip.addEventListener('change', () => {
  if (zip.value.trim() !== '') {
    checkoutProcess.calculateOrderTotal();
  }
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (!form.reportValidity()) {
    return;
  }

  submitButton.disabled = true;
  message.textContent = 'Processing your order...';
  message.style.color = '#333';

  try {
    await checkoutProcess.checkout(form);

    message.textContent =
      'Order submitted successfully!';

    message.style.color = 'green';
  } catch (error) {
    message.textContent =
      `Checkout failed: ${error.message}`;

    message.style.color = 'red';
  } finally {
    submitButton.disabled = false;
  }
});
