
import ExternalServices from './ExternalServices.mjs';
import ProductList from './ProductList.mjs';
import { loadHeaderFooter, getParam } from './utils.mjs';

loadHeaderFooter();

const categoryNames = {
  tents: 'Tents',
  backpacks: 'Backpacks',
  'sleeping-bags': 'Sleeping Bags',
  hammocks: 'Hammocks'
};

const requestedCategory = getParam('category');

const category = Object.hasOwn(categoryNames, requestedCategory)
  ? requestedCategory
  : 'tents';

const title = document.querySelector('#category-title');

title.textContent = `Top Products: ${categoryNames[category]}`;

document.title = `Sleep Outside | ${categoryNames[category]}`;

const dataSource = new ExternalServices();

const listElement = document.querySelector('.product-list');

const productList = new ProductList(
  category,
  dataSource,
  listElement
);

productList.init();

const sortSelect = document.querySelector('#sort-products');
const searchInput = document.querySelector('#search-products');
const clearSearch = document.querySelector('#clear-search');

if (sortSelect) {
  sortSelect.addEventListener('change', (event) => {
    productList.sortProducts(event.target.value);
  });
}

if (searchInput) {
  searchInput.addEventListener('input', (event) => {
    productList.searchProducts(event.target.value);
  });
}

if (clearSearch && searchInput) {
  clearSearch.addEventListener('click', () => {
    searchInput.value = '';
    productList.searchProducts('');
    searchInput.focus();
  });
}
