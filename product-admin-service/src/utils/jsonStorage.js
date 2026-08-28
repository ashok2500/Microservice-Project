const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

class JsonStorage {
  constructor(fileName) {
    this.filePath = path.join(__dirname, '..', '..', 'data', fileName);
  }

  async ensureFile() {
    try {
      const dir = path.dirname(this.filePath);
      await fs.mkdir(dir, { recursive: true });
      await fs.access(this.filePath);
    } catch {
      await fs.writeFile(this.filePath, JSON.stringify([], null, 2), 'utf8');
    }
  }

  async getAll() {
    await this.ensureFile();
    try {
      const data = await fs.readFile(this.filePath, 'utf8');
      return JSON.parse(data || '[]');
    } catch (err) {
      console.error(`Error reading ${this.filePath}:`, err);
      return [];
    }
  }

  async saveAll(items) {
    await this.ensureFile();
    await fs.writeFile(this.filePath, JSON.stringify(items, null, 2), 'utf8');
    return items;
  }

  async find(predicate) {
    const items = await this.getAll();
    return items.filter(predicate);
  }

  async findOne(predicate) {
    const items = await this.getAll();
    return items.find(predicate) || null;
  }

  async getById(id) {
    const items = await this.getAll();
    return items.find(item => String(item.id) === String(id)) || null;
  }

  async create(item) {
    const items = await this.getAll();
    const newItem = {
      id: item.id || `prod_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      ...item,
      createdAt: item.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    items.push(newItem);
    await this.saveAll(items);
    return newItem;
  }

  async update(id, updates) {
    const items = await this.getAll();
    const index = items.findIndex(item => String(item.id) === String(id));
    if (index === -1) return null;

    items[index] = {
      ...items[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    await this.saveAll(items);
    return items[index];
  }

  async delete(id) {
    const items = await this.getAll();
    const index = items.findIndex(item => String(item.id) === String(id));
    if (index === -1) return false;

    items.splice(index, 1);
    await this.saveAll(items);
    return true;
  }
}

module.exports = JsonStorage;
