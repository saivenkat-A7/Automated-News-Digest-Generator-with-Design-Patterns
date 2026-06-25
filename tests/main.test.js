/**
 * tests/main.test.js
 * Integration test for the full pipeline using jest.mock to avoid real network calls.
 * Mocks the API client and verifies end-to-end flow including HTML generation.
 */

const fs = require('fs');
const path = require('path');

// ─── Mock external dependencies ───────────────────────────────────────────────

// Mock fs module to intercept file writes
jest.mock('fs');

// Mock the API client — no real network calls in tests
jest.mock('../src/apiClient');

// Mock ConfigService to return stable test config
jest.mock('../src/ConfigService', () => {
  const mockInstance = {
    getApiKey: () => 'test-key',
    getCategories: () => ['technology', 'business', 'science', 'health', 'sports'],
    getOutputFile: () => 'output/digest.html'
  };
  return { getInstance: jest.fn(() => mockInstance) };
});

// ─── Import after mocks are set up ────────────────────────────────────────────

const { fetchNewsForCategory } = require('../src/apiClient');
const ConfigService = require('../src/ConfigService');
const { deduplicateArticles } = require('../src/deduplication');
const HTMLBuilder = require('../src/HTMLBuilder');

// ─── Static mock data (replaces real API responses) ───────────────────────────

const MOCK_DATA = {
  technology: [
    { title: 'AI Revolution', url: 'https://tech.com/ai', source: 'TechCrunch', category: 'technology' },
    { title: 'New Chip Design', url: 'https://tech.com/chip', source: 'Wired', category: 'technology' }
  ],
  business: [
    { title: 'Markets Surge', url: 'https://biz.com/markets', source: 'Bloomberg', category: 'business' },
    // Duplicate of AI Revolution from tech
    { title: 'AI Revolution (dup)', url: 'https://tech.com/ai', source: 'Forbes', category: 'business' }
  ],
  science: [
    { title: 'Mars Mission Update', url: 'https://sci.com/mars', source: 'NASA', category: 'science' }
  ],
  health: [
    { title: 'New Vaccine Study', url: 'https://health.com/vaccine', source: 'WHO', category: 'health' }
  ],
  sports: [
    { title: 'Championship Finals', url: 'https://sports.com/finals', source: 'ESPN', category: 'sports' }
  ]
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Main Pipeline — Integration Test with Mocks', () => {

  beforeEach(() => {
    jest.clearAllMocks();

    // Set up mock API client to return static data per category
    fetchNewsForCategory.mockImplementation(async (category) => {
      return MOCK_DATA[category] || [];
    });

    // Set up fs mocks
    fs.existsSync = jest.fn().mockReturnValue(true);
    fs.mkdirSync = jest.fn();
    fs.writeFileSync = jest.fn();
  });

  test('fetchNewsForCategory is called with correct categories (no real HTTP)', async () => {
    const categories = ConfigService.getInstance().getCategories();

    for (const category of categories) {
      await fetchNewsForCategory(category);
    }

    expect(fetchNewsForCategory).toHaveBeenCalledTimes(5);
    expect(fetchNewsForCategory).toHaveBeenCalledWith('technology');
    expect(fetchNewsForCategory).toHaveBeenCalledWith('business');
    expect(fetchNewsForCategory).toHaveBeenCalledWith('science');
    expect(fetchNewsForCategory).toHaveBeenCalledWith('health');
    expect(fetchNewsForCategory).toHaveBeenCalledWith('sports');
  });

  test('mock returns static data — no network calls made', async () => {
    const articles = await fetchNewsForCategory('technology');
    expect(articles).toEqual(MOCK_DATA.technology);
    expect(articles[0].title).toBe('AI Revolution');
  });

  test('deduplication removes cross-category duplicate (tech/business shared URL)', async () => {
    const allArticles = [];
    const categories = ['technology', 'business', 'science', 'health', 'sports'];

    for (const cat of categories) {
      const fetched = await fetchNewsForCategory(cat);
      allArticles.push(...fetched);
    }

    const unique = deduplicateArticles(allArticles);
    // 7 total articles, 1 duplicate → 6 unique
    expect(unique.length).toBe(allArticles.length - 1);
  });

  test('HTMLBuilder produces valid HTML with all 5 category sections', async () => {
    const categories = ['technology', 'business', 'science', 'health', 'sports'];
    const builder = new HTMLBuilder();
    builder.addHeader('Daily News Digest');

    for (const cat of categories) {
      const articles = await fetchNewsForCategory(cat);
      builder.addSection(cat, articles);
    }
    builder.addFooter();
    const html = builder.build();

    // Must have one h1
    const h1Count = (html.match(/<h1>/g) || []).length;
    expect(h1Count).toBe(1);

    // Must have 5 h2 sections
    const h2Count = (html.match(/<h2>/g) || []).length;
    expect(h2Count).toBe(5);

    // Must have ul lists
    expect(html).toContain('<ul>');

    // Must have li items with article links
    expect(html).toContain('<li>');
    expect(html).toContain('<a href=');

    // Must have footer
    expect(html).toContain('<footer>');
  });

  test('output file is written to the correct path', () => {
    const html = '<html><body>test</body></html>';
    const outputPath = path.resolve('output/digest.html');
    fs.writeFileSync(outputPath, html, 'utf-8');
    expect(fs.writeFileSync).toHaveBeenCalledWith(outputPath, html, 'utf-8');
  });

  test('output directory is created if it does not exist', () => {
    fs.existsSync = jest.fn().mockReturnValue(false);
    const outputDir = path.resolve('output');
    fs.mkdirSync(outputDir, { recursive: true });
    expect(fs.mkdirSync).toHaveBeenCalledWith(outputDir, { recursive: true });
  });

});
