/**
 * tests/deduplication.test.js
 * Verifies URL normalization and deduplication logic with controlled datasets.
 */

const { normalizeUrl, deduplicateArticles } = require('../src/deduplication');

describe('normalizeUrl()', () => {

  test('removes https:// prefix', () => {
    expect(normalizeUrl('https://example.com')).toBe('example.com');
  });

  test('removes http:// prefix', () => {
    expect(normalizeUrl('http://example.com')).toBe('example.com');
  });

  test('removes www. prefix', () => {
    expect(normalizeUrl('https://www.example.com')).toBe('example.com');
  });

  test('removes trailing slash', () => {
    expect(normalizeUrl('https://example.com/')).toBe('example.com');
  });

  test('converts to lowercase', () => {
    expect(normalizeUrl('https://EXAMPLE.COM/Article')).toBe('example.com/article');
  });

  test('treats http://example.com and https://www.example.com/ as equal', () => {
    const a = normalizeUrl('http://example.com');
    const b = normalizeUrl('https://www.example.com/');
    expect(a).toBe(b);
  });

  test('returns empty string for null/undefined input', () => {
    expect(normalizeUrl(null)).toBe('');
    expect(normalizeUrl(undefined)).toBe('');
    expect(normalizeUrl('')).toBe('');
  });

});

describe('deduplicateArticles()', () => {

  test('returns same articles when no duplicates exist', () => {
    const articles = [
      { title: 'Article A', url: 'https://site1.com/a', source: 'S1', category: 'tech' },
      { title: 'Article B', url: 'https://site2.com/b', source: 'S2', category: 'tech' },
      { title: 'Article C', url: 'https://site3.com/c', source: 'S3', category: 'tech' }
    ];
    const result = deduplicateArticles(articles);
    expect(result).toHaveLength(3);
  });

  test('removes exact duplicate URLs', () => {
    const articles = [
      { title: 'Article A', url: 'https://example.com/story', source: 'S1', category: 'tech' },
      { title: 'Article A (dup)', url: 'https://example.com/story', source: 'S2', category: 'business' }
    ];
    const result = deduplicateArticles(articles);
    expect(result).toHaveLength(1);
  });

  test('removes http vs https duplicates', () => {
    const articles = [
      { title: 'Story', url: 'http://example.com/story', source: 'S1', category: 'tech' },
      { title: 'Story Dup', url: 'https://example.com/story', source: 'S2', category: 'science' }
    ];
    const result = deduplicateArticles(articles);
    expect(result).toHaveLength(1);
  });

  test('removes www vs non-www duplicates', () => {
    const articles = [
      { title: 'Article', url: 'https://www.example.com/news', source: 'S1', category: 'health' },
      { title: 'Article Dup', url: 'https://example.com/news', source: 'S2', category: 'sports' }
    ];
    const result = deduplicateArticles(articles);
    expect(result).toHaveLength(1);
  });

  test('removes trailing slash duplicates', () => {
    const articles = [
      { title: 'Article', url: 'https://example.com/news/', source: 'S1', category: 'health' },
      { title: 'Article Dup', url: 'https://example.com/news', source: 'S2', category: 'sports' }
    ];
    const result = deduplicateArticles(articles);
    expect(result).toHaveLength(1);
  });

  test('keeps the first occurrence of a duplicate', () => {
    const articles = [
      { title: 'Original', url: 'https://example.com/story', source: 'First', category: 'tech' },
      { title: 'Duplicate', url: 'https://www.example.com/story/', source: 'Second', category: 'business' }
    ];
    const result = deduplicateArticles(articles);
    expect(result[0].title).toBe('Original');
    expect(result[0].source).toBe('First');
  });

  test('handles mixed duplicates across 5 categories', () => {
    const articles = [
      { title: 'A', url: 'https://site.com/a', source: 'S', category: 'technology' },
      { title: 'B', url: 'https://site.com/b', source: 'S', category: 'business' },
      { title: 'A-dup', url: 'http://www.site.com/a/', source: 'S', category: 'science' },
      { title: 'C', url: 'https://site.com/c', source: 'S', category: 'health' },
      { title: 'B-dup', url: 'https://www.site.com/b', source: 'S', category: 'sports' }
    ];
    const result = deduplicateArticles(articles);
    expect(result).toHaveLength(3);
  });

  test('handles empty array', () => {
    expect(deduplicateArticles([])).toEqual([]);
  });

  test('handles articles with missing URLs', () => {
    const articles = [
      { title: 'No URL', url: '', source: 'S', category: 'tech' },
      { title: 'Has URL', url: 'https://example.com/story', source: 'S', category: 'tech' }
    ];
    const result = deduplicateArticles(articles);
    // Article with empty URL is skipped
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('Has URL');
  });

});
