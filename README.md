# Automated News Digest Generator

A Node.js command-line tool that fetches top news headlines from 5 categories using the GNews API, deduplicates articles, and generates a clean HTML digest file.

## Design Patterns Implemented

- **Singleton** — `ConfigService` loads `config.json` once and provides global access
- **Builder** — `HTMLBuilder` constructs the HTML document step-by-step

---

## Setup

Install dependencies:

```bash
npm install
```

---

## Configuration

1. Copy the example config file:

```bash
cp config.json.example config.json
```

2. Get a free API key from [GNews](https://gnews.io) (free tier: 100 requests/day)

3. Edit `config.json` and replace `YOUR_GNEWS_API_KEY_HERE` with your actual key:

```json
{
  "apiKey": "your_actual_key_here",
  "categories": ["technology", "business", "science", "health", "sports"],
  "outputFile": "output/digest.html"
}
```

> ⚠️ `config.json` is gitignored. Never commit your API key.

---

## Running the Application

```bash
npm start
```

This will:
1. Load configuration
2. Fetch top headlines from 5 categories (GNews API)
3. Deduplicate articles across categories
4. Generate `output/digest.html`

Open `output/digest.html` in your browser to view the digest.

---

## Running Tests

```bash
npm test
```

Runs all Jest unit tests with coverage report. Tests use mocking — **no real network calls are made**.

### Test Coverage

| Test File | What it tests |
|---|---|
| `ConfigService.test.js` | Singleton pattern, config validation |
| `HTMLBuilder.test.js` | Builder pattern, HTML structure |
| `deduplication.test.js` | URL normalization, duplicate removal |
| `main.test.js` | Full pipeline with mocked API |

---

## Project Structure

```
news-digest-generator/
├── src/
│   ├── index.js           # Main entrypoint (orchestrator)
│   ├── ConfigService.js   # Singleton config loader
│   ├── apiClient.js       # GNews API client
│   ├── deduplication.js   # URL normalization + dedup logic
│   └── HTMLBuilder.js     # Builder pattern HTML generator
├── tests/
│   ├── ConfigService.test.js
│   ├── HTMLBuilder.test.js
│   ├── deduplication.test.js
│   └── main.test.js
├── output/                # Generated digest saved here
├── config.json            # Your config (gitignored)
├── config.json.example    # Template for config
├── package.json
└── README.md
```

---

## Architecture

```
User runs: npm start
       │
       ▼
  index.js (Orchestrator)
       │
       ├─── ConfigService.getInstance() [Singleton]
       │         └── reads config.json once
       │
       ├─── apiClient.fetchNewsForCategory() × 5
       │         └── GNews API (HTTP GET)
       │
       ├─── deduplicateArticles()
       │         └── URL normalization + Set tracking
       │
       └─── HTMLBuilder [Builder Pattern]
                 ├── addHeader()
                 ├── addSection() × 5
                 ├── addFooter()
                 └── build() → output/digest.html
```
