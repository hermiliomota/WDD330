
import ExternalServices from './ExternalServices.mjs';
import {
  getLocalStorage,
  setLocalStorage,
  loadHeaderFooter,
  getParam,
  alertMessage,
  removeAllAlerts
} from './utils.mjs';

loadHeaderFooter();

const dataSource = new ExternalServices();
const productId = getParam('product');

async function displayProduct() {
  const productDetail = document.querySelector('.product-detail');

  if (!productId) {
    productDetail.textContent = 'No product selected.';
    return;
  }

  try {
    const product = await dataSource.findProductById(productId);

    if (!product) {
      productDetail.textContent = 'Product not found.';
      return;
    }

    document.querySelector('#productName').textContent =
      product.Name;

    document.querySelector('#productImage').src =
      product.Images.PrimaryLarge;

    document.querySelector('#productImage').alt =
      product.Name;

    document.querySelector('#productBrand').textContent =
      product.Brand.Name;

    document.querySelector('#productDescription').textContent =
      product.DescriptionHtmlSimple.replace(/<[^>]*>/g, '');

    document.querySelector('#productPrice').textContent =
      `$${product.FinalPrice.toFixed(2)}`;

    document.title = `Sleep Outside | ${product.Name}`;

    document.querySelector('#addToCart').addEventListener('click', () => {
      const savedCart = getLocalStorage('so-cart');

      const cart = Array.isArray(savedCart)
        ? savedCart
        : savedCart
         ? [savedCart]
         : [];

      cart.push(product);

      setLocalStorage('so-cart', cart);

      removeAllAlerts();

      const notification = alertMessage(
        'Product added to cart successfully!',
        false
      );

notification.classList.add('alert-success');
    });

  } catch (error) {
    const details =
      typeof error.message === 'string'
        ? error.message
        : JSON.stringify(error.message);

     productDetail.textContent =
      `Unable to load product: ${details}`;
  }
}

displayProduct();
