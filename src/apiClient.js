/**
 * ApiClient
 * Responsible for all HTTP communication with the GNews API.
 * Returns articles in a consistent normalized format.
 */

const axios = require('axios');
const ConfigService = require('./ConfigService');

const GNEWS_BASE_URL = 'https://gnews.io/api/v4/top-headlines';

/**
 * Fetch top news articles for a given category.
 * @param {string} category - e.g. "technology", "sports"
 * @returns {Promise<Array<{title: string, url: string, source: string, category: string}>>}
 */
async function fetchNewsForCategory(category) {
  const apiKey = ConfigService.getInstance().getApiKey();

  try {
    console.log(`  [API] Fetching "${category}" news...`);

    const response = await axios.get(GNEWS_BASE_URL, {
      params: {
        category,
        lang: 'en',
        max: 10,
        apikey: apiKey
      },
      timeout: 10000
    });

    const articles = response.data.articles || [];

    // Normalize to consistent format
    return articles.map(article => ({
      title: article.title || 'No Title',
      url: article.url || '',
      source: article.source?.name || 'Unknown Source',
      category
    }));
  } catch (error) {
    if (error.response) {
      console.error(`  [API ERROR] ${category}: HTTP ${error.response.status} - ${error.response.data?.errors?.[0] || error.response.statusText}`);
    } else if (error.code === 'ECONNABORTED') {
      console.error(`  [API ERROR] ${category}: Request timed out`);
    } else {
      console.error(`  [API ERROR] ${category}: ${error.message}`);
    }
    return [];
  }
}

module.exports = { fetchNewsForCategory };
