
import { renderListWithTemplate } from './utils.mjs';

function productCardTemplate(product) {
  return `
    <li class="product-card">
      <a href="/product_pages/index.html?product=${encodeURIComponent(product.Id)}">
        <img
          src="${product.Images.PrimaryMedium}"
          alt="${product.Name}"
        />
        <h3 class="card__brand">${product.Brand.Name}</h3>
        <h2 class="card__name">${product.NameWithoutBrand}</h2>
        <p class="product-card__price">
          $${product.FinalPrice.toFixed(2)}
        </p>
      </a>
    </li>
  `;
}

export default class ProductList {
  constructor(category, dataSource, listElement) {
    this.category = category;
    this.dataSource = dataSource;
    this.listElement = listElement;
    this.products = [];
    this.searchTerm = '';
    this.sortOrder = 'default';
    this.countElement = document.querySelector('#product-count');
    this.isLoaded = false;
  }

  async init() {
    this.listElement.innerHTML = '<li>Loading products...</li>';

    try {
      this.products = await this.dataSource.getData(this.category);
      this.isLoaded = true;
      this.updateList();
    } catch (error) {
      this.listElement.textContent =
        `Unable to load products: ${error.message}`;

      if (this.countElement) {
        this.countElement.textContent = '';
      }
    }
  }

  searchProducts(searchTerm) {
    this.searchTerm = searchTerm.trim().toLowerCase();
    this.updateList();
  }

  sortProducts(order) {
    this.sortOrder = order;
    this.updateList();
  }

  updateList() {
    if (!this.isLoaded) {
      return;
    }

    const filteredProducts = this.products.filter((product) => {
      const name = product.Name || '';
      const nameWithoutBrand = product.NameWithoutBrand || '';
      const brand = product.Brand?.Name || '';

      const searchableText =
        `${name} ${nameWithoutBrand} ${brand}`.toLowerCase();

      return searchableText.includes(this.searchTerm);
    });

    if (this.sortOrder === 'price-low') {
      filteredProducts.sort((a, b) => a.FinalPrice - b.FinalPrice);
    } else if (this.sortOrder === 'price-high') {
      filteredProducts.sort((a, b) => b.FinalPrice - a.FinalPrice);
    }

    this.renderList(filteredProducts);
    this.updateProductCount(filteredProducts.length);
  }

  updateProductCount(count) {
    if (this.countElement) {
      this.countElement.textContent =
        `Showing ${count} of ${this.products.length} products`;
    }
  }

  renderList(list) {
    if (list.length === 0) {
      this.listElement.innerHTML = `
        <li class="no-products">
          <h3>No products found</h3>
          <p>Try a different search term or clear your search.</p>
        </li>
      `;
      return;
    }

    renderListWithTemplate(
      productCardTemplate,
      this.listElement,
      list,
      'afterbegin',
      true
    );
  }
}
