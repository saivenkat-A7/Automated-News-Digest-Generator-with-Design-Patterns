/**
 * HTMLBuilder — Builder Pattern
 * Constructs the HTML digest document step-by-step.
 * Separates HTML construction from application logic.
 *
 * Usage:
 *   const builder = new HTMLBuilder();
 *   builder.addHeader('Daily News Digest');
 *   builder.addSection('Technology', articles);
 *   builder.addFooter();
 *   const html = builder.build();
 */

class HTMLBuilder {
  constructor() {
    this._parts = [];
    this._parts.push(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Daily News Digest</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #f5f5f5;
      color: #222;
      padding: 2rem;
    }
    header {
      background: #1a1a2e;
      color: #fff;
      padding: 2rem;
      border-radius: 10px;
      margin-bottom: 2rem;
      text-align: center;
    }
    header h1 { font-size: 2rem; letter-spacing: 1px; }
    header p { margin-top: 0.5rem; color: #aaa; font-size: 0.9rem; }
    .category-section {
      background: #fff;
      border-radius: 10px;
      padding: 1.5rem;
      margin-bottom: 1.5rem;
      border-left: 5px solid #4a90e2;
      box-shadow: 0 2px 6px rgba(0,0,0,0.06);
    }
    .category-section h2 {
      font-size: 1.2rem;
      text-transform: capitalize;
      color: #1a1a2e;
      margin-bottom: 1rem;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .category-section h2::before {
      content: '';
      display: inline-block;
      width: 10px;
      height: 10px;
      background: #4a90e2;
      border-radius: 50%;
    }
    ul { list-style: none; }
    li {
      padding: 0.6rem 0;
      border-bottom: 1px solid #f0f0f0;
    }
    li:last-child { border-bottom: none; }
    li a {
      color: #2c3e50;
      text-decoration: none;
      font-size: 0.95rem;
      line-height: 1.4;
      display: block;
    }
    li a:hover { color: #4a90e2; text-decoration: underline; }
    .source {
      font-size: 0.75rem;
      color: #888;
      margin-top: 2px;
    }
    footer {
      text-align: center;
      padding: 1.5rem;
      color: #888;
      font-size: 0.85rem;
      border-top: 1px solid #ddd;
      margin-top: 2rem;
    }
    .no-articles {
      color: #aaa;
      font-style: italic;
      font-size: 0.9rem;
    }
  </style>
</head>
<body>`);
  }

  /**
   * Add the main title header.
   * @param {string} title
   * @returns {HTMLBuilder} this (chainable)
   */
  addHeader(title) {
    const now = new Date().toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
    this._parts.push(`
  <header>
    <h1>${this._escape(title)}</h1>
    <p>Generated on ${now}</p>
  </header>`);
    return this;
  }

  /**
   * Add a news category section with its articles.
   * @param {string} category
   * @param {Array<{title, url, source}>} articles
   * @returns {HTMLBuilder} this (chainable)
   */
  addSection(category, articles) {
    const label = category.charAt(0).toUpperCase() + category.slice(1);
    let items = '';

    if (!articles || articles.length === 0) {
      items = `<p class="no-articles">No articles found for this category.</p>`;
    } else {
      const listItems = articles.map(a => `
      <li>
        <a href="${this._escape(a.url)}" target="_blank" rel="noopener noreferrer">
          ${this._escape(a.title)}
        </a>
        <div class="source">${this._escape(a.source)}</div>
      </li>`).join('');
      items = `<ul>${listItems}\n    </ul>`;
    }

    this._parts.push(`
  <section class="category-section">
    <h2>${this._escape(label)}</h2>
    ${items}
  </section>`);
    return this;
  }

  /**
   * Add the closing footer.
   * @returns {HTMLBuilder} this (chainable)
   */
  addFooter() {
    const year = new Date().getFullYear();
    this._parts.push(`
  <footer>
    <p>Daily News Digest &mdash; Auto-generated &copy; ${year}</p>
    <p>Powered by GNews API &bull; Built with Node.js</p>
  </footer>
</body>
</html>`);
    return this;
  }

  /**
   * Build and return the final HTML string.
   * @returns {string}
   */
  build() {
    return this._parts.join('\n');
  }

  /**
   * Escape HTML special characters to prevent injection.
   * @param {string} str
   * @returns {string}
   */
  _escape(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}

module.exports = HTMLBuilder;
