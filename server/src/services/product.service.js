const productRepository = require('../repositories/product.repository');

class ProductService {
  async getAllProducts() {
    return productRepository.findAll();
  }

  async searchProducts(query) {
    return productRepository.search(query);
  }

  async addProduct(data) {
    return productRepository.add(data);
  }
}

module.exports = new ProductService();
