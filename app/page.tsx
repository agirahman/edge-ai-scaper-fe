"use client";

import { useState } from "react";
import {
  Search,
  Terminal,
  Settings,
  Code2,
  ChevronRight,
  Monitor,
  Cpu,
  CheckCircle2,
  AlertCircle,
  Clock,
  ExternalLink,
  Code,
  FileText,
  Copy,
  Check
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Result Component
const ResultView = ({ data }: { data: any }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group">
      <div className="absolute top-4 right-4 flex gap-2">
        <button
          onClick={handleCopy}
          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-white/60 hover:text-white"
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
        </button>
      </div>
      <pre className="p-6 rounded-2xl bg-black/40 border border-white/5 overflow-x-auto text-sm font-mono text-blue-300/90 leading-relaxed">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
};

export default function ScraperDashboard() {
  const [url, setUrl] = useState("");
  const [manualContent, setManualContent] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"url" | "manual">("url");

  // Options
  const [options, setOptions] = useState({
    debug: false,
    only_filter: false,
    selectors: ""
  });

  const handleScrape = async () => {
    if (activeTab === "url" && !url) return;
    if (activeTab === "manual" && !manualContent) return;

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const payload: any = activeTab === "url"
        ? {
          url,
          debug: options.debug,
          only_filter: options.only_filter
        }
        : {
          manual_content: manualContent
        };

      if (options.selectors && activeTab === "url") {
        try {
          payload.selectors = JSON.parse(options.selectors);
        } catch {
          throw new Error("Invalid JSON in custom selectors");
        }
      }

      const response = await fetch("http://localhost:5001/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to process request");
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white p-4 md:p-8 selection:bg-primary/30">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
              Universal Scraper
            </h1>
            <p className="text-white/40 text-sm">Powered by LangChain & Playwright</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              API Connected
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Controls Panel */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/10 backdrop-blur-xl space-y-6">

              {/* Tabs */}
              <div className="flex p-1 rounded-2xl bg-black/40 border border-white/5">
                <button
                  onClick={() => setActiveTab("url")}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all",
                    activeTab === "url" ? "bg-white/10 text-white shadow-lg" : "text-white/40 hover:text-white/60"
                  )}
                >
                  <Search size={16} /> URL Scrape
                </button>
                <button
                  onClick={() => setActiveTab("manual")}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all",
                    activeTab === "manual" ? "bg-white/10 text-white shadow-lg" : "text-white/40 hover:text-white/60"
                  )}
                >
                  <Terminal size={16} /> Manual Input
                </button>
              </div>

              {activeTab === "url" ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-white/40 uppercase tracking-wider">Target URL</label>
                    <div className="relative">
                      <input
                        type="url"
                        placeholder="https://example.com/product"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        className="w-full h-12 pl-4 pr-12 rounded-2xl bg-black/40 border border-white/5 focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all placeholder:text-white/20"
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-white/5 pointer-events-none">
                        <Monitor size={16} className="text-white/20" />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => setOptions(prev => ({ ...prev, debug: !prev.debug }))}
                      className={cn(
                        "flex flex-col items-start gap-2 p-4 rounded-2xl border transition-all text-left",
                        options.debug ? "bg-blue-500/10 border-blue-500/40" : "bg-black/20 border-white/5 hover:border-white/10"
                      )}
                    >
                      <Settings size={18} className={options.debug ? "text-blue-400" : "text-white/20"} />
                      <div>
                        <p className="text-sm font-medium">Debug Mode</p>
                        <p className="text-[10px] text-white/40">Save local logs</p>
                      </div>
                    </button>
                    <button
                      onClick={() => setOptions(prev => ({ ...prev, only_filter: !prev.only_filter }))}
                      className={cn(
                        "flex flex-col items-start gap-2 p-4 rounded-2xl border transition-all text-left",
                        options.only_filter ? "bg-purple-500/10 border-purple-500/40" : "bg-black/20 border-white/5 hover:border-white/10"
                      )}
                    >
                      <Cpu size={18} className={options.only_filter ? "text-purple-400" : "text-white/20"} />
                      <div>
                        <p className="text-sm font-medium">Filter Only</p>
                        <p className="text-[10px] text-white/40">Skip AI analysis</p>
                      </div>
                    </button>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-white/40 uppercase tracking-wider flex items-center justify-between">
                      Custom Selectors (JSON)
                      <span className="text-[10px] lowercase normal-case">Optional</span>
                    </label>
                    <textarea
                      placeholder='{ "price": ".product-price" }'
                      value={options.selectors}
                      onChange={(e) => setOptions(prev => ({ ...prev, selectors: e.target.value }))}
                      className="w-full h-24 p-3 rounded-2xl bg-black/40 border border-white/5 focus:border-blue-500/50 outline-none transition-all font-mono text-xs placeholder:text-white/20 resize-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-white/40 uppercase tracking-wider">Content to Analyze</label>
                    <textarea
                      placeholder="Paste your text content here for AI classification..."
                      value={manualContent}
                      onChange={(e) => setManualContent(e.target.value)}
                      className="w-full h-72 p-4 rounded-2xl bg-black/40 border border-white/5 focus:border-purple-500/50 outline-none transition-all font-mono text-xs placeholder:text-white/20 resize-none"
                    />
                  </div>
                </div>
              )}

              <button
                onClick={handleScrape}
                disabled={isLoading}
                className="w-full h-14 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-2xl font-semibold shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 group"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    {activeTab === "url" ? <Code2 size={20} /> : <Terminal size={20} />}
                    {activeTab === "url" ? "Initialize Extraction" : "Run AI Analysis"}
                    <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>

            {/* Hint Box */}
            <div className="p-4 rounded-2xl bg-blue-500/5 border border-blue-500/10 flex gap-3">
              <AlertCircle size={18} className="text-blue-400 shrink-0" />
              <p className="text-xs text-blue-200/60 leading-relaxed">
                LangChain with Gemini will automatically classify your content into categories like Product, Article, or Listing.
              </p>
            </div>
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-7 space-y-6">
            <AnimatePresence mode="wait">
              {isLoading ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="h-full min-h-[500px] flex flex-col items-center justify-center p-12 rounded-3xl bg-white/[0.03] border border-white/5 border-dashed"
                >
                  <div className="relative w-20 h-20 mb-6">
                    <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full" />
                    <div className="absolute inset-0 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                  <h3 className="text-xl font-medium mb-2 text-center">Navigating the Web...</h3>
                  <p className="text-white/40 text-sm text-center max-w-xs">
                    Playwright is rendering the page and LangChain is preparing the extraction schema.
                  </p>
                </motion.div>
              ) : result ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  {/* Stats Bar */}
                  {!result.filtered_content && (
                    <div className="grid grid-cols-3 gap-4">
                      <div className="p-4 rounded-3xl bg-emerald-500/5 border border-emerald-500/10">
                        <p className="text-[10px] font-semibold text-emerald-400 uppercase tracking-widest mb-1">Type</p>
                        <p className="text-lg font-bold capitalize">{result.page_type.replace(/_/g, " ")}</p>
                      </div>
                      <div className="p-4 rounded-3xl bg-blue-500/5 border border-blue-500/10">
                        <p className="text-[10px] font-semibold text-blue-400 uppercase tracking-widest mb-1">Confidence</p>
                        <div className="flex items-end gap-2">
                          <p className="text-lg font-bold">{(result.confidence_score * 100).toFixed(0)}%</p>
                          <div className="flex-1 h-2 bg-blue-500/10 rounded-full mb-1.5 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${result.confidence_score * 100}%` }}
                              className="h-full bg-blue-500"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="p-4 rounded-3xl bg-purple-500/5 border border-purple-500/10">
                        <p className="text-[10px] font-semibold text-purple-400 uppercase tracking-widest mb-1">Duration</p>
                        <p className="text-lg font-bold">{result.meta.processing_time_seconds}s</p>
                      </div>
                    </div>
                  )}

                  {result.url !== "manual_input" && (
                    <div className="p-4 rounded-3xl bg-white/[0.03] border border-white/5 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-white/5">
                          <CheckCircle2 size={18} className="text-emerald-400" />
                        </div>
                        <div className="truncate max-w-[400px]">
                          <p className="text-xs text-white/40 mb-0.5">Scraped Origin</p>
                          <p className="text-sm font-medium truncate">{result.url}</p>
                        </div>
                      </div>
                      <a href={result.url} target="_blank" className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                        <ExternalLink size={16} />
                      </a>
                    </div>
                  )}

                  {/* Main Output */}
                  <div className="p-1 rounded-[32px] bg-gradient-to-b from-white/10 to-transparent">
                    <div className="rounded-[31px] bg-[#0a0a0a] overflow-hidden">
                      <div className="p-4 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Code size={16} className="text-blue-400" />
                          <span className="text-sm font-semibold tracking-wide">EXTRACTED_DATA.JSON</span>
                        </div>
                        {result.meta.content_filtering && (
                          <div className="flex items-center gap-4 text-[10px] text-white/40 uppercase tracking-tighter">
                            <span>{result.meta.content_filtering.original_size} chars</span>
                            <ChevronRight size={10} />
                            <span className="text-blue-400">{result.meta.content_filtering.filtered_size} chars</span>
                          </div>
                        )}
                      </div>

                      <ResultView data={result.filtered_content || result.data || result} />
                    </div>
                  </div>
                </motion.div>
              ) : error ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-8 rounded-3xl bg-red-500/10 border border-red-500/20 text-center space-y-4"
                >
                  <div className="mx-auto w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                    <AlertCircle size={24} className="text-red-400" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-lg font-semibold">Extraction Failed</h3>
                    <p className="text-red-300/60 text-sm max-w-sm mx-auto">{error}</p>
                  </div>
                  <button
                    onClick={handleScrape}
                    className="px-6 py-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-sm font-medium"
                  >
                    Retry Operation
                  </button>
                </motion.div>
              ) : (
                <div className="h-full min-h-[500px] flex flex-col items-center justify-center p-12 rounded-3xl bg-white/[0.01] border border-white/5 border-dashed group hover:bg-white/[0.02] transition-colors">
                  <div className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <FileText size={32} className="text-white/20" />
                  </div>
                  <h3 className="text-xl font-medium mb-2 text-center text-white/60">Awaiting Input</h3>
                  <p className="text-white/30 text-sm text-center max-w-xs">
                    Configure your extraction parameters and click the button to see the AI magic.
                  </p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer */}
        <footer className="pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/20 text-xs">© 2026 Universal AI Scraper Engine. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-white/20">
              <Clock size={14} />
              <span className="text-xs">Uptime: 99.9%</span>
            </div>
            <div className="flex items-center gap-2 text-white/20">
              <Code2 size={14} />
              <span className="text-xs">Next.js 16.1.6</span>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
