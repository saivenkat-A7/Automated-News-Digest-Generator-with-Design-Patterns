/**
 * tests/HTMLBuilder.test.js
 * Verifies the Builder pattern: incremental construction of HTML document.
 */

const HTMLBuilder = require('../src/HTMLBuilder');

describe('HTMLBuilder — Builder Pattern', () => {

  test('build() returns a non-empty HTML string', () => {
    const builder = new HTMLBuilder();
    const html = builder.build();
    expect(typeof html).toBe('string');
    expect(html.length).toBeGreaterThan(0);
  });

  test('addHeader() adds an <h1> tag with the given title', () => {
    const builder = new HTMLBuilder();
    builder.addHeader('Daily News Digest');
    const html = builder.build();
    expect(html).toContain('<h1>');
    expect(html).toContain('Daily News Digest');
  });

  test('addSection() adds an <h2> tag with the category name', () => {
    const builder = new HTMLBuilder();
    builder.addSection('technology', []);
    const html = builder.build();
    expect(html).toContain('<h2>');
    expect(html).toContain('Technology');
  });

  test('addSection() adds a <ul> with <li> and <a> tags for each article', () => {
    const articles = [
      { title: 'AI Breakthrough', url: 'https://example.com/ai', source: 'TechNews' },
      { title: 'New Chip Launch', url: 'https://example.com/chip', source: 'ChipDaily' }
    ];
    const builder = new HTMLBuilder();
    builder.addSection('technology', articles);
    const html = builder.build();

    expect(html).toContain('<ul>');
    expect(html).toContain('<li>');
    expect(html).toContain('<a href=');
    expect(html).toContain('AI Breakthrough');
    expect(html).toContain('New Chip Launch');
    expect(html).toContain('https://example.com/ai');
    expect(html).toContain('https://example.com/chip');
  });

  test('addSection() shows no-articles message when articles array is empty', () => {
    const builder = new HTMLBuilder();
    builder.addSection('sports', []);
    const html = builder.build();
    expect(html).toContain('No articles found');
  });

  test('addFooter() adds a <footer> tag and closes html/body', () => {
    const builder = new HTMLBuilder();
    builder.addFooter();
    const html = builder.build();
    expect(html).toContain('<footer>');
    expect(html).toContain('</body>');
    expect(html).toContain('</html>');
  });

  test('full builder chain produces well-formed HTML', () => {
    const articles = [
      { title: 'Market Rally', url: 'https://biz.com/rally', source: 'BizWeek' }
    ];
    const builder = new HTMLBuilder();
    builder
      .addHeader('Daily News Digest')
      .addSection('business', articles)
      .addSection('technology', [])
      .addFooter();

    const html = builder.build();

    expect(html).toContain('<!DOCTYPE html>');
    expect(html).toContain('<h1>');
    expect(html).toContain('<h2>');
    expect(html).toContain('<ul>');
    expect(html).toContain('<li>');
    expect(html).toContain('<a href=');
    expect(html).toContain('<footer>');
    expect(html).toContain('</html>');
  });

  test('_escape() sanitizes HTML special characters', () => {
    const articles = [
      { title: '<script>alert("xss")</script>', url: 'https://safe.com', source: 'Safe' }
    ];
    const builder = new HTMLBuilder();
    builder.addSection('technology', articles);
    const html = builder.build();

    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });

  test('builder methods are chainable', () => {
    const builder = new HTMLBuilder();
    const result = builder
      .addHeader('Test')
      .addSection('health', [])
      .addFooter();
    expect(result).toBeInstanceOf(HTMLBuilder);
  });

});
