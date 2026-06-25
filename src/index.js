/**
 * index.js — Main Application Entrypoint
 * Orchestrates the full pipeline:
 *   1. Load config (Singleton)
 *   2. Fetch news for each category (API Client)
 *   3. Deduplicate articles (Deduplication)
 *   4. Build HTML output (Builder Pattern)
 *   5. Write to output file
 */

const fs = require('fs');
const path = require('path');
const ConfigService = require('./ConfigService');
const { fetchNewsForCategory } = require('./apiClient');
const { deduplicateArticles } = require('./deduplication');
const HTMLBuilder = require('./HTMLBuilder');

async function main() {
  console.log('========================================');
  console.log('   Automated News Digest Generator');
  console.log('========================================\n');

  // Step 1: Load config via Singleton
  console.log('[1/5] Loading configuration...');
  let config;
  try {
    config = ConfigService.getInstance();
  } catch (err) {
    console.error(`\n❌ Config Error: ${err.message}\n`);
    process.exit(1);
  }
  const categories = config.getCategories();
  const outputFile = config.getOutputFile();
  console.log(`  ✓ Categories: ${categories.join(', ')}`);
  console.log(`  ✓ Output: ${outputFile}\n`);

  // Step 2: Fetch articles for all categories
  console.log('[2/5] Fetching news articles...');
  const allArticles = [];
  const categoryMap = {};

  for (const category of categories) {
    const articles = await fetchNewsForCategory(category);
    categoryMap[category] = articles;
    allArticles.push(...articles);
    console.log(`  ✓ ${category}: ${articles.length} articles fetched`);
  }
  console.log(`\n  Total fetched: ${allArticles.length} articles\n`);

  // Step 3: Deduplicate across all categories
  console.log('[3/5] Deduplicating articles...');
  const uniqueArticles = deduplicateArticles(allArticles);
  const removed = allArticles.length - uniqueArticles.length;
  console.log(`  ✓ ${removed} duplicate(s) removed`);
  console.log(`  ✓ ${uniqueArticles.length} unique articles remaining\n`);

  // Re-organize unique articles back into their categories
  const uniqueUrlSet = new Set(uniqueArticles.map(a => a.url));
  const uniqueCategoryMap = {};
  for (const category of categories) {
    uniqueCategoryMap[category] = (categoryMap[category] || []).filter(
      a => uniqueUrlSet.has(a.url)
    );
  }

  // Step 4: Build HTML using Builder Pattern
  console.log('[4/5] Building HTML digest...');
  const builder = new HTMLBuilder();
  builder.addHeader('Daily News Digest');

  for (const category of categories) {
    builder.addSection(category, uniqueCategoryMap[category]);
  }

  builder.addFooter();
  const htmlContent = builder.build();
  console.log('  ✓ HTML document constructed\n');

  // Step 5: Write output file
  console.log('[5/5] Writing output file...');
  const outputDir = path.dirname(path.resolve(outputFile));
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  fs.writeFileSync(path.resolve(outputFile), htmlContent, 'utf-8');
  console.log(`  ✓ Digest saved to: ${outputFile}\n`);

  console.log('========================================');
  console.log('   ✅ Process Complete!');
  console.log(`   📄 Open ${outputFile} in your browser`);
  console.log('========================================\n');
}

main().catch(err => {
  console.error('\n❌ Unexpected error:', err.message);
  process.exit(1);
});
