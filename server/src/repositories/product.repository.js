const fs = require('fs').promises;
const path = require('path');

class ProductRepository {
  constructor() {
    this.filePath = path.join(__dirname, '../../../memory-bank/dummy-products.json');
  }

  async readFile() {
    const content = await fs.readFile(this.filePath, 'utf-8');
    const json = JSON.parse(content);
    return json.products || [];
  }

  async writeFile(products) {
    const payload = JSON.stringify({ products }, null, 2);
    await fs.writeFile(this.filePath, payload, 'utf-8');
  }

  async findAll() {
    return this.readFile();
  }

  async search(query) {
    const all = await this.readFile();
    if (!query) return all;
    const q = query.toLowerCase();
    return all.filter(p => p.title.toLowerCase().includes(q));
  }

  async add(productData) {
    const all = await this.readFile();
    const maxId = all.reduce((max, p) => (p.id > max ? p.id : max), 0);
    const newProduct = { id: maxId + 1, ...productData };
    const updated = [...all, newProduct];
    await this.writeFile(updated);
    return newProduct;
  }
}

module.exports = new ProductRepository();
