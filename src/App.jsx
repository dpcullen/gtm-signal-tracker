import { useState } from 'react'

const SECTION_ICONS = {
  'Business Model & GTM Motion': '🎯',
  'Growth Signals': '📈',
  'Pricing & Packaging Signals': '💰',
  'Competitive Position': '⚔️',
  'Strategic Outlook': '🔭',
}

const SECTION_ORDER = [
  'Business Model & GTM Motion',
  'Growth Signals',
  'Pricing & Packaging Signals',
  'Competitive Position',
  'Strategic Outlook',
]

function parseBrief(text) {
  const sections = {}
  const parts = text.split(/^## /m).filter(Boolean)

  for (const part of parts) {
    const newlineIdx = part.indexOf('\n')
    if (newlineIdx === -1) continue
    const title = part.slice(0, newlineIdx).trim()
    const content = part.slice(newlineIdx + 1).trim()

    // Match to known sections
    const matched = SECTION_ORDER.find(s =>
      title.toLowerCase().includes(s.toLowerCase().slice(0, 15))
    )
    if (matched) {
      sections[matched] = content
    }
  }

  return sections
}

function BriefCard({ title, content }) {
  return (
    <div className="bg-dark-700 border border-dark-500 rounded-xl p-6 hover:border-gold-600/40 transition-colors duration-300">
      <div className="flex items-center gap-3 mb-4">
        <span className="text-2xl">{SECTION_ICONS[title]}</span>
        <h3 className="text-gold-500 font-semibold text-lg">{title}</h3>
      </div>
      <div className="text-gray-300 leading-relaxed text-sm whitespace-pre-wrap">
        {content}
      </div>
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <div className="grid gap-5 mt-8">
      {SECTION_ORDER.map((title) => (
        <div key={title} className="bg-dark-700 border border-dark-500 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-2xl">{SECTION_ICONS[title]}</span>
            <h3 className="text-gold-500/50 font-semibold text-lg">{title}</h3>
          </div>
          <div className="space-y-3">
            <div className="shimmer h-4 rounded w-full"></div>
            <div className="shimmer h-4 rounded w-5/6"></div>
            <div className="shimmer h-4 rounded w-4/6"></div>
          </div>
        </div>
      ))}
      <p className="text-center text-gray-500 text-sm mt-2">
        Searching the web and analyzing GTM signals... This typically takes 15-30 seconds.
      </p>
    </div>
  )
}

export default function App() {
  const [company, setCompany] = useState('')
  const [apiKey, setApiKey] = useState('')
  const [showApiKey, setShowApiKey] = useState(false)
  const [sections, setSections] = useState(null)
  const [rawBrief, setRawBrief] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [analyzedCompany, setAnalyzedCompany] = useState('')

  const handleAnalyze = async (e) => {
    e.preventDefault()
    if (!company.trim()) return

    setLoading(true)
    setError('')
    setSections(null)
    setRawBrief('')
    setAnalyzedCompany(company.trim())

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ company: company.trim(), apiKey: apiKey || undefined }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Something went wrong. Please try again.')
        return
      }

      setRawBrief(data.brief)
      const parsed = parseBrief(data.brief)

      if (Object.keys(parsed).length === 0) {
        // If parsing failed, show raw text in first section
        setSections({ 'Business Model & GTM Motion': data.brief })
      } else {
        setSections(parsed)
      }
    } catch (err) {
      setError('Failed to connect to the server. Make sure the server is running.')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async () => {
    const plainText = SECTION_ORDER
      .filter(s => sections?.[s])
      .map(s => `${s}\n${'─'.repeat(s.length)}\n${sections[s]}`)
      .join('\n\n')

    const header = `GTM Intelligence Brief: ${analyzedCompany}\nGenerated: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}\n${'═'.repeat(50)}\n\n`

    await navigator.clipboard.writeText(header + plainText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="min-h-screen bg-dark-900">
      {/* Header */}
      <header className="border-b border-dark-500 bg-dark-800/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gold-600 rounded-lg flex items-center justify-center text-black font-bold text-sm">
              G
            </div>
            <div>
              <h1 className="text-white font-bold text-lg leading-tight">GTM Signal Tracker</h1>
              <p className="text-gray-500 text-xs">Go-to-market intelligence, powered by AI</p>
            </div>
          </div>
          <button
            onClick={() => setShowApiKey(!showApiKey)}
            className="text-gray-500 hover:text-gray-300 text-xs border border-dark-500 rounded-lg px-3 py-1.5 hover:border-gray-600 transition-colors"
          >
            {showApiKey ? 'Hide' : 'API Key'}
          </button>
        </div>
        {showApiKey && (
          <div className="max-w-4xl mx-auto px-6 pb-4">
            <div className="flex items-center gap-3">
              <input
                type="password"
                placeholder="sk-ant-... (your Anthropic API key)"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="flex-1 bg-dark-700 border border-dark-500 rounded-lg px-4 py-2 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-gold-600/50"
              />
              <span className="text-gray-600 text-xs">Stored in memory only</span>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Search Form */}
        <form onSubmit={handleAnalyze} className="relative">
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Enter a company name (e.g., Figma, Datadog, Notion)..."
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              disabled={loading}
              className="flex-1 bg-dark-700 border border-dark-500 rounded-xl px-5 py-4 text-white placeholder-gray-600 focus:outline-none focus:border-gold-600/60 focus:ring-1 focus:ring-gold-600/20 text-base disabled:opacity-50 transition-colors"
            />
            <button
              type="submit"
              disabled={loading || !company.trim()}
              className="bg-gold-600 hover:bg-gold-500 disabled:bg-dark-600 disabled:text-gray-600 text-black font-semibold px-8 py-4 rounded-xl transition-colors text-base"
            >
              {loading ? 'Analyzing...' : 'Analyze'}
            </button>
          </div>
        </form>

        {/* Error State */}
        {error && (
          <div className="mt-6 bg-red-900/20 border border-red-800/40 rounded-xl p-4 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading && <LoadingSkeleton />}

        {/* Results */}
        {sections && !loading && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-white font-semibold text-xl">
                <span className="text-gold-500">{analyzedCompany}</span> — GTM Brief
              </h2>
              <button
                onClick={handleCopy}
                className="flex items-center gap-2 text-sm text-gray-400 hover:text-gold-500 border border-dark-500 hover:border-gold-600/40 rounded-lg px-4 py-2 transition-colors"
              >
                {copied ? (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Copied!
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Copy Brief
                  </>
                )}
              </button>
            </div>

            <div className="grid gap-5">
              {SECTION_ORDER.map((title) =>
                sections[title] ? (
                  <BriefCard key={title} title={title} content={sections[title]} />
                ) : null
              )}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!sections && !loading && !error && (
          <div className="text-center mt-24">
            <div className="text-5xl mb-4">📡</div>
            <h2 className="text-gray-400 text-xl font-medium mb-2">Enter a company to get started</h2>
            <p className="text-gray-600 text-sm max-w-md mx-auto">
              Get an AI-powered GTM intelligence brief with business model analysis,
              growth signals, pricing intel, competitive positioning, and strategic outlook.
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-dark-500 mt-16">
        <div className="max-w-4xl mx-auto px-6 py-4 text-center text-gray-600 text-xs">
          GTM Signal Tracker — Powered by Claude AI with live web search
        </div>
      </footer>
    </div>
  )
}
