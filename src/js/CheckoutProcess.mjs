
import {
  getLocalStorage,
  setLocalStorage,
  alertMessage,
  removeAllAlerts
} from './utils.mjs';

import ExternalServices from './ExternalServices.mjs';

function formDataToJSON(formElement) {
  const formData = new FormData(formElement);

  return Object.fromEntries(formData.entries());
}

function packageItems(items) {
  return items.map((item) => ({
    id: item.Id,
    name: item.Name,
    price: item.FinalPrice,
    quantity: 1
  }));
}

function getErrorMessages(value) {
  if (typeof value === 'string') {
    return [value];
  }

  if (Array.isArray(value)) {
    return value.flatMap(getErrorMessages);
  }

  if (value && typeof value === 'object') {
    return Object.values(value).flatMap(getErrorMessages);
  }

  return [];
}

export default class CheckoutProcess {
  constructor(key, outputSelector) {
    this.key = key;
    this.outputSelector = outputSelector;
    this.list = [];
    this.itemTotal = 0;
    this.shipping = 0;
    this.tax = 0;
    this.orderTotal = 0;
    this.services = new ExternalServices();
  }

  init() {
    this.list = getLocalStorage(this.key) || [];
    this.calculateItemSubTotal();
  }

  calculateItemSubTotal() {
    this.itemTotal = this.list.reduce(
      (total, item) => total + item.FinalPrice,
      0
    );

    const subtotal = document.querySelector(
      `${this.outputSelector} #subtotal`
    );

    const itemCount = document.querySelector(
      `${this.outputSelector} #item-count`
    );

    subtotal.textContent = `$${this.itemTotal.toFixed(2)}`;
    itemCount.textContent = this.list.length;
  }

  calculateOrderTotal() {
    this.tax = Number(
      (this.itemTotal * 0.06).toFixed(2)
    );

    this.shipping =
      this.list.length > 0
        ? 10 + (this.list.length - 1) * 2
        : 0;

    this.orderTotal =
      this.itemTotal + this.tax + this.shipping;

    this.displayOrderTotals();
  }

  displayOrderTotals() {
    const tax = document.querySelector(
      `${this.outputSelector} #tax`
    );

    const shipping = document.querySelector(
      `${this.outputSelector} #shipping`
    );

    const orderTotal = document.querySelector(
      `${this.outputSelector} #order-total`
    );

    tax.textContent = `$${this.tax.toFixed(2)}`;
    shipping.textContent = `$${this.shipping.toFixed(2)}`;
    orderTotal.textContent = `$${this.orderTotal.toFixed(2)}`;
  }

  async checkout(form) {
    removeAllAlerts();

    try {
      this.list = getLocalStorage(this.key) || [];

      if (this.list.length === 0) {
        throw new Error('Your cart is empty.');
      }

      this.calculateItemSubTotal();
      this.calculateOrderTotal();

      const order = formDataToJSON(form);

      order.orderDate = new Date().toISOString();
      order.items = packageItems(this.list);
      order.orderTotal = this.orderTotal.toFixed(2);
      order.shipping = this.shipping;
      order.tax = this.tax.toFixed(2);

      await this.services.checkout(order);
    } catch (error) {
      if (error.name === 'servicesError') {
        const messages = getErrorMessages(error.message);

        if (messages.length > 0) {
          messages.forEach((message) => {
            alertMessage(message, false);
          });
        } else {
          alertMessage('Unable to process your order.', false);
        }
      } else if (error instanceof TypeError) {
        alertMessage(
          'Unable to connect to the server. Please try again.',
          false
        );
      } else {
        alertMessage(
          error.message || 'An unexpected error occurred.',
          false
        );
      }

      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });

      return false;
    }

    setLocalStorage(this.key, []);

    window.location.href = '/checkout/success.html';

    return true;
  }
}
