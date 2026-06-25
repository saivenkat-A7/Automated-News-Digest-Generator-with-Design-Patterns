/**
 * Deduplication Logic
 * Normalizes article URLs and removes duplicates using a Set.
 * Treats http://example.com and https://www.example.com/ as identical.
 */

/**
 * Normalize a URL to a canonical form for comparison.
 * @param {string} url
 * @returns {string} normalized URL
 */
function normalizeUrl(url) {
  if (!url || typeof url !== 'string') return '';
  return url
    .toLowerCase()
    .replace(/^https?:\/\//, '')   // remove http:// or https://
    .replace(/^www\./, '')          // remove www.
    .replace(/\/$/, '');            // remove trailing slash
}

/**
 * Remove duplicate articles based on normalized URL.
 * @param {Array<{title: string, url: string, source: string, category: string}>} articles
 * @returns {Array} unique articles only
 */
function deduplicateArticles(articles) {
  const seen = new Set();
  const unique = [];

  for (const article of articles) {
    const normalized = normalizeUrl(article.url);
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      unique.push(article);
    }
  }

  return unique;
}

module.exports = { normalizeUrl, deduplicateArticles };
