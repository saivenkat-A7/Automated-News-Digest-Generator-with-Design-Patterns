/**
 * ConfigService — Singleton Pattern
 * Loads config.json once and provides global access to all settings.
 * Private constructor prevents direct instantiation.
 */

const fs = require('fs');
const path = require('path');

class ConfigService {
  constructor() {
    if (ConfigService._instance) {
      throw new Error('Use ConfigService.getInstance() instead of new ConfigService()');
    }
    this._loadConfig();
  }

  _loadConfig() {
    const configPath = path.join(process.cwd(), 'config.json');
    if (!fs.existsSync(configPath)) {
      throw new Error(`config.json not found at: ${configPath}. Copy config.json.example to config.json and add your API key.`);
    }
    const raw = fs.readFileSync(configPath, 'utf-8');
    const parsed = JSON.parse(raw);

    if (!parsed.apiKey || parsed.apiKey === 'YOUR_GNEWS_API_KEY_HERE') {
      throw new Error('Please set a valid apiKey in config.json');
    }
    if (!Array.isArray(parsed.categories) || parsed.categories.length !== 5) {
      throw new Error('config.json must have exactly 5 categories');
    }
    if (!parsed.outputFile) {
      throw new Error('config.json must have an outputFile field');
    }

    this._apiKey = parsed.apiKey;
    this._categories = parsed.categories;
    this._outputFile = parsed.outputFile;
  }

  static getInstance() {
    if (!ConfigService._instance) {
      ConfigService._instance = new ConfigService();
    }
    return ConfigService._instance;
  }

  // For testing — reset singleton between tests
  static _resetInstance() {
    ConfigService._instance = null;
  }

  getApiKey() {
    return this._apiKey;
  }

  getCategories() {
    return this._categories;
  }

  getOutputFile() {
    return this._outputFile;
  }
}

ConfigService._instance = null;

module.exports = ConfigService;
