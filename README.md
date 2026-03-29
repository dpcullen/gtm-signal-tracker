# GTM Signal Tracker

AI-powered go-to-market intelligence briefs for any company. Enter a company name and get a structured analysis covering business model, growth signals, pricing, competitive position, and strategic outlook.

Built with React, Tailwind CSS, and Claude AI with live web search.

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the app (development):**
   ```bash
   npm run dev
   ```
   This starts both the React frontend (port 5173) and the API server (port 3001).
   Open **http://localhost:5173** in your browser.

3. **Enter your Anthropic API key** by clicking "API Key" in the top-right corner of the app.
   - Get a key at https://console.anthropic.com/settings/keys
   - The key is stored only in browser memory — never saved to disk.

   Alternatively, set it as an environment variable:
   ```bash
   export ANTHROPIC_API_KEY=sk-ant-your-key-here
   npm run dev
   ```

## Production Build

```bash
npm run build
npm start
```

This builds the React app and serves everything from the Express server on port 3001.

## Cost

Each analysis uses Claude Sonnet with web search. Typical cost: ~$0.03–0.08 per query.
