import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// Serve built React app in production
app.use(express.static(join(__dirname, 'dist')));

const SYSTEM_PROMPT = `You are a senior GTM strategist with McKinsey and enterprise tech background. Produce a concise, analytical GTM intelligence brief. Be specific — use named data points, not generalizations. Take positions. Avoid hedging. Write like a smart operator, not a consultant deck. Max 800 words total across all sections.

Structure your response with EXACTLY these section headers (use ## markdown headers):

## Business Model & GTM Motion
Identify whether they use PLG, sales-led, channel, or hybrid motions. Be specific about how they acquire and expand customers.

## Growth Signals
Cover funding, headcount changes, expansion moves, and momentum indicators from the last 6 months. Use specific numbers and dates.

## Pricing & Packaging Signals
Any public pricing changes, packaging shifts, tier restructuring, or monetization patterns. If limited public info, note what the packaging structure suggests about their strategy.

## Competitive Position
Name 1-2 key competitors. How is this company differentiating? Where are they winning or losing?

## Strategic Outlook
One paragraph on what the GTM trajectory suggests about where this company is headed in the next 12-18 months.`;

app.post('/api/analyze', async (req, res) => {
  const { company, apiKey } = req.body;

  if (!company) {
    return res.status(400).json({ error: 'Company name is required' });
  }

  const key = apiKey || process.env.ANTHROPIC_API_KEY;
  if (!key) {
    return res.status(400).json({ error: 'Anthropic API key is required. Enter it in the app or set ANTHROPIC_API_KEY environment variable.' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4096,
        system: SYSTEM_PROMPT,
        tools: [{ type: 'web_search_20250305' }],
        messages: [
          {
            role: 'user',
            content: `Produce a GTM intelligence brief for: ${company}. Search the web for the most current information about this company's go-to-market strategy, recent funding, growth signals, pricing, and competitive position. Be thorough in your research.`
          }
        ]
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const message = errorData?.error?.message || `API returned ${response.status}`;
      return res.status(response.status).json({ error: message });
    }

    const data = await response.json();

    // Extract text from the response content blocks
    let text = '';
    if (data.content) {
      for (const block of data.content) {
        if (block.type === 'text') {
          text += block.text;
        }
      }
    }

    // If stop_reason is tool_use, we need to continue the conversation
    // The web search tool is server-side, so results should be inline
    // But just in case, handle multi-turn
    if (data.stop_reason === 'tool_use' || !text) {
      // Continue conversation with the tool results already provided by the API
      // For server-side tools like web_search, this shouldn't happen,
      // but handle gracefully
      return res.json({ brief: text || 'Analysis completed but no text was generated. Please try again.' });
    }

    res.json({ brief: text });
  } catch (err) {
    console.error('API Error:', err);
    res.status(500).json({ error: 'Failed to connect to Anthropic API. Check your internet connection and API key.' });
  }
});

// SPA fallback for production
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, 'dist', 'index.html'));
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`GTM Signal Tracker server running on http://localhost:${PORT}`);
});
