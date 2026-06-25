/**
 * tests/ConfigService.test.js
 * Verifies the Singleton pattern: getInstance() always returns the same instance.
 */

const mockConfig = {
  apiKey: 'test-api-key-12345',
  categories: ['technology', 'business', 'science', 'health', 'sports'],
  outputFile: 'output/digest.html'
};

// Mock fs BEFORE requiring ConfigService
jest.mock('fs', () => ({
  existsSync: jest.fn().mockReturnValue(true),
  readFileSync: jest.fn().mockReturnValue(JSON.stringify(mockConfig))
}));

const fs = require('fs');

beforeEach(() => {
  jest.resetModules();
  // Re-apply defaults after resetModules
  const fsMock = require('fs');
  fsMock.existsSync = jest.fn().mockReturnValue(true);
  fsMock.readFileSync = jest.fn().mockReturnValue(JSON.stringify(mockConfig));
});

describe('ConfigService — Singleton Pattern', () => {

  test('getInstance() always returns the exact same instance', () => {
    const ConfigService = require('../src/ConfigService');
    const instance1 = ConfigService.getInstance();
    const instance2 = ConfigService.getInstance();
    // Core Singleton assertion — strict reference equality
    expect(instance1).toBe(instance2);
  });

  test('constructor throws if called directly after instance exists', () => {
    const ConfigService = require('../src/ConfigService');
    ConfigService.getInstance(); // set _instance
    expect(() => new ConfigService()).toThrow();
  });

  test('getApiKey() returns the API key from config', () => {
    const ConfigService = require('../src/ConfigService');
    const instance = ConfigService.getInstance();
    expect(instance.getApiKey()).toBe('test-api-key-12345');
  });

  test('getCategories() returns exactly 5 categories', () => {
    const ConfigService = require('../src/ConfigService');
    const instance = ConfigService.getInstance();
    const cats = instance.getCategories();
    expect(cats).toHaveLength(5);
    expect(cats).toContain('technology');
    expect(cats).toContain('sports');
  });

  test('getOutputFile() returns the output file path', () => {
    const ConfigService = require('../src/ConfigService');
    const instance = ConfigService.getInstance();
    expect(instance.getOutputFile()).toBe('output/digest.html');
  });

  test('throws error when categories array does not have exactly 5 items', () => {
    const fsMock = require('fs');
    fsMock.existsSync = jest.fn().mockReturnValue(true);
    fsMock.readFileSync = jest.fn().mockReturnValue(JSON.stringify({
      ...mockConfig,
      categories: ['technology', 'business']
    }));
    const ConfigService = require('../src/ConfigService');
    expect(() => ConfigService.getInstance()).toThrow('exactly 5 categories');
  });

  test('throws error when apiKey is placeholder', () => {
    const fsMock = require('fs');
    fsMock.existsSync = jest.fn().mockReturnValue(true);
    fsMock.readFileSync = jest.fn().mockReturnValue(JSON.stringify({
      ...mockConfig,
      apiKey: 'YOUR_GNEWS_API_KEY_HERE'
    }));
    const ConfigService = require('../src/ConfigService');
    expect(() => ConfigService.getInstance()).toThrow('valid apiKey');
  });

});
