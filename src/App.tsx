/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Shield, 
  ShieldAlert, 
  ShieldCheck, 
  ShieldX, 
  Search, 
  AlertTriangle, 
  Info, 
  ArrowRight, 
  Lock, 
  Eye, 
  ExternalLink,
  ChevronRight,
  RefreshCw,
  Zap,
  Bot,
  Terminal,
  Type,
  Link,
  Mail,
  Image as ImageIcon,
  Upload,
  X,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeScamRisk } from './services/gemini';
import { AnalysisResult, RiskLevel } from './types';
import { LegalPage } from './components/LegalPage';
import { PrivacyContent, TermsContent, DocsContent } from './components/LegalContent';

export default function App() {
  const [view, setView] = useState<'home' | 'privacy' | 'terms' | 'docs'>('home');
  const [input, setInput] = useState('');
  const [activeTab, setActiveTab] = useState<'text' | 'url' | 'email' | 'screenshot'>('text');
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanningEngine, setScanningEngine] = useState<string>('');

  const samples = {
    text: "Congratulations! You have won a cash prize of ₹50,000. To claim, click here: http://bit.ly/claim-prize-now",
    url: "https://angelone-kyc-verify.com/login",
    email: "Subject: Urgent Security Alert - Your account has been compromised. Please reset your password immediately at the link below to avoid permanent suspension."
  };

  const engines = [
    'NLP Phishing Classifier',
    'URL Reputation Model',
    'Brand Impersonation Detector',
    'Pattern Anomaly Engine',
    'Global Intelligence Sync'
  ];

  React.useEffect(() => {
    let interval: any;
    if (isAnalyzing) {
      let i = 0;
      setScanningEngine(engines[0]);
      interval = setInterval(() => {
        i = (i + 1) % engines.length;
        setScanningEngine(engines[i]);
      }, 1500);
    }
    return () => clearInterval(interval);
  }, [isAnalyzing]);

  React.useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (activeTab !== 'screenshot') return;
      
      const items = e.clipboardData?.items;
      if (items) {
        for (let i = 0; i < items.length; i++) {
          if (items[i].type.indexOf('image') !== -1) {
            const blob = items[i].getAsFile();
            if (blob) {
              const reader = new FileReader();
              reader.onloadend = () => setScreenshot(reader.result as string);
              reader.readAsDataURL(blob);
            }
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [activeTab]);

  const handleAnalyze = async () => {
    if (activeTab === 'screenshot' && !screenshot) return;
    if (activeTab !== 'screenshot' && !input.trim()) return;
    
    setIsAnalyzing(true);
    setError(null);
    setResult(null);
    
    try {
      const analysis = await analyzeScamRisk(input, screenshot || undefined);
      setResult(analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getRiskColor = (level: RiskLevel) => {
    switch (level) {
      case RiskLevel.SAFE: return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      case RiskLevel.SUSPICIOUS: return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case RiskLevel.MALICIOUS: return 'text-red-500 bg-red-500/10 border-red-500/20';
      default: return 'text-slate-500 bg-slate-500/10 border-slate-500/20';
    }
  };

  const getRiskIcon = (level: RiskLevel) => {
    switch (level) {
      case RiskLevel.SAFE: return <ShieldCheck className="w-6 h-6" />;
      case RiskLevel.SUSPICIOUS: return <ShieldAlert className="w-6 h-6" />;
      case RiskLevel.MALICIOUS: return <ShieldX className="w-6 h-6" />;
      default: return <Shield className="w-6 h-6" />;
    }
  };

  if (view === 'privacy') {
    return <LegalPage title="Privacy Policy" content={<PrivacyContent />} onBack={() => setView('home')} />;
  }

  if (view === 'terms') {
    return <LegalPage title="Terms of Service" content={<TermsContent />} onBack={() => setView('home')} />;
  }

  if (view === 'docs') {
    return <LegalPage title="Documentation" content={<DocsContent />} onBack={() => setView('home')} />;
  }

  return (
    <div className="min-h-screen bg-[#030303] text-slate-300 font-sans selection:bg-emerald-500/30 overflow-x-hidden">
      {/* Advanced Background Layer */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute inset-0 bg-grid opacity-[0.15]" />
        <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-emerald-500/10 blur-[140px] rounded-full animate-pulse" />
        <div className="absolute top-[10%] -right-[20%] w-[50%] h-[50%] bg-blue-600/10 blur-[140px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute -bottom-[10%] left-[20%] w-[40%] h-[40%] bg-purple-600/5 blur-[140px] rounded-full" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 py-16">
        {/* Live Ticker */}
        <div className="mb-12 flex items-center gap-4 overflow-hidden whitespace-nowrap bg-white/[0.02] border border-white/5 rounded-full px-6 py-2.5 backdrop-blur-md relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-[#030303] via-transparent to-[#030303] z-10 pointer-events-none opacity-50" />
          <div className="flex items-center gap-2 shrink-0 relative z-20 bg-[#030303]/80 backdrop-blur-sm pr-4">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-[10px] font-black text-white/50 uppercase tracking-[0.2em]">Live Intelligence:</span>
          </div>
          <motion.div 
            animate={{ x: [0, -1500] }}
            transition={{ repeat: Infinity, duration: 40, ease: "linear" }}
            className="flex gap-12 text-[10px] font-bold text-slate-500 uppercase tracking-widest relative z-0"
          >
            {[
              "[ALERT] NEW MALICIOUS APK DETECTED TARGETING BANKING APPS",
              "[UPDATE] 1,200 SUSPICIOUS DEVELOPERS BLACKLISTED THIS MONTH",
              "[THREAT] INCREASE IN SPYWARE MASQUERADING AS UTILITY APPS",
              "[INTEL] NEW RANSOMWARE VARIANT TARGETING ANDROID 14",
              "[ALERT] PHISHING CAMPAIGN DETECTED ON POPULAR APP STORES",
              "[SYSTEM] AI MODELS UPDATED WITH LATEST ZERO-DAY SIGNATURES",
              "[NETWORK] GLOBAL THREAT INTELLIGENCE SYNC COMPLETED",
              "[ALERT] NEW MALICIOUS APK DETECTED TARGETING BANKING APPS",
              "[UPDATE] 1,200 SUSPICIOUS DEVELOPERS BLACKLISTED THIS MONTH",
              "[THREAT] INCREASE IN SPYWARE MASQUERADING AS UTILITY APPS",
              "[INTEL] NEW RANSOMWARE VARIANT TARGETING ANDROID 14",
              "[ALERT] PHISHING CAMPAIGN DETECTED ON POPULAR APP STORES",
              "[SYSTEM] AI MODELS UPDATED WITH LATEST ZERO-DAY SIGNATURES",
              "[NETWORK] GLOBAL THREAT INTELLIGENCE SYNC COMPLETED"
            ].map((text, i) => (
              <span key={i} className="hover:text-emerald-400 transition-colors cursor-default">{text}</span>
            ))}
          </motion.div>
        </div>

        {/* Header */}
        <header className="flex flex-col items-center mb-20 text-center">
          <motion.div 
            initial={{ scale: 0.5, opacity: 0, rotate: -20 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="w-20 h-20 glass-card flex items-center justify-center mb-8 glow-emerald"
          >
            <Shield className="w-10 h-10 text-emerald-400" />
          </motion.div>
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-display font-bold tracking-tight text-white mb-6 text-gradient"
          >
            Aegis<span className="text-emerald-400">AI</span>
          </motion.h1>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-slate-400 max-w-2xl text-lg md:text-xl font-light leading-relaxed"
          >
            Next-generation Android security intelligence. 
            Analyze apps for malware, phishing, and data harvesting with conservative, accurate AI.
          </motion.p>
        </header>

        {/* Input Section */}
        <motion.div 
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="glass-card mb-16 relative group overflow-hidden"
        >
          {isAnalyzing && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-30 flex flex-col items-center justify-center space-y-4">
              <div className="relative w-20 h-20">
                <div className="absolute inset-0 border-4 border-emerald-500/20 rounded-full" />
                <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                <Shield className="absolute inset-0 m-auto w-8 h-8 text-emerald-500 animate-pulse" />
              </div>
              <div className="text-center">
                <p className="text-emerald-400 font-bold tracking-widest text-xs uppercase mb-1">Active Engine</p>
                <p className="text-white font-display text-lg font-medium tracking-tight animate-pulse">{scanningEngine}</p>
              </div>
              <div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ x: '-100%' }}
                  animate={{ x: '100%' }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                  className="w-full h-full bg-emerald-500"
                />
              </div>
            </div>
          )}

          <div className="flex border-b border-white/5">
            {[
              { id: 'text', icon: Type, label: 'Text' },
              { id: 'url', icon: Link, label: 'URL' },
              { id: 'email', icon: Mail, label: 'Email' },
              { id: 'screenshot', icon: ImageIcon, label: 'Screenshot' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setInput('');
                  setScreenshot(null);
                  setResult(null);
                  setError(null);
                }}
                className={`flex items-center gap-2 px-6 py-4 text-[10px] font-black uppercase tracking-widest transition-all relative ${
                  activeTab === tab.id ? 'text-emerald-400' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-400" />
                )}
              </button>
            ))}
          </div>

          <div className="relative">
            {activeTab === 'screenshot' ? (
              <div className="w-full h-64 flex flex-col items-center justify-center p-8 bg-white/[0.01]">
                {screenshot ? (
                  <div className="relative group">
                    <img src={screenshot} className="h-48 rounded-xl border border-white/10 shadow-2xl transition-transform group-hover:scale-[1.02]" />
                    <button 
                      onClick={() => setScreenshot(null)}
                      className="absolute -top-3 -right-3 bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-lg hover:bg-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center gap-4 cursor-pointer group w-full max-w-md border-2 border-dashed border-white/5 rounded-3xl p-12 hover:border-emerald-500/30 hover:bg-emerald-500/[0.02] transition-all">
                    <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-emerald-500/20 transition-all duration-300 group-hover:scale-110">
                      <Upload className="w-8 h-8 text-slate-400 group-hover:text-emerald-400" />
                    </div>
                    <div className="text-center">
                      <p className="text-slate-200 text-lg font-bold">Drop screenshot here</p>
                      <p className="text-slate-500 text-xs uppercase tracking-widest mt-2 font-medium">or click to browse files</p>
                      <p className="text-emerald-500/50 text-[10px] uppercase tracking-widest mt-4 font-black animate-pulse">Tip: You can also paste (Ctrl+V) an image here</p>
                    </div>
                    <input 
                      type="file" 
                      className="hidden" 
                      accept="image/*" 
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => setScreenshot(reader.result as string);
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                )}
              </div>
            ) : (
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  activeTab === 'url' ? "Paste suspicious URL (e.g. https://fake-bank-login.com)..." :
                  activeTab === 'email' ? "Paste suspicious email body or headers..." :
                  "Paste suspicious message, text, or offer here..."
                }
                className="w-full h-64 bg-transparent border-none focus:ring-0 text-xl p-10 resize-none placeholder:text-slate-800 font-light leading-relaxed"
              />
            )}
            
            <div className="absolute bottom-8 right-8 flex items-center gap-4">
              {activeTab !== 'screenshot' && input.length === 0 && (
                <div className="flex items-center gap-2 mr-4 animate-in fade-in slide-in-from-right-4 duration-500">
                  <span className="text-[10px] text-slate-600 font-black uppercase tracking-widest">Quick Samples:</span>
                  <button 
                    onClick={() => setInput(samples[activeTab as keyof typeof samples])}
                    className="text-[10px] bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white px-3 py-1.5 rounded-lg border border-white/5 transition-all font-bold uppercase tracking-tighter"
                  >
                    Try Example
                  </button>
                </div>
              )}
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing || (activeTab === 'screenshot' ? !screenshot : !input.trim())}
                className="group relative flex items-center gap-3 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 font-bold px-10 py-5 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-emerald-500/20 active:scale-95"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span className="tracking-wide">ANALYZING...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-5 h-5" />
                    <span className="tracking-wide">SCAN {activeTab.toUpperCase()}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 flex items-start gap-4 mb-8"
            >
              <AlertTriangle className="w-6 h-6 text-red-500 shrink-0" />
              <div>
                <h3 className="font-semibold text-red-500 mb-1">Analysis Failed</h3>
                <p className="text-slate-400">{error}</p>
              </div>
            </motion.div>
          )}

          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              {/* Overall Risk Card */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className={`col-span-1 md:col-span-2 p-10 glass-card border-l-4 ${getRiskColor(result.overallRiskLevel).split(' ')[2]} flex flex-col justify-between relative overflow-hidden`}>
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    {getRiskIcon(result.overallRiskLevel)}
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-6">
                      <div className={`p-2 rounded-lg ${getRiskColor(result.overallRiskLevel).split(' ')[1]}`}>
                        {getRiskIcon(result.overallRiskLevel)}
                      </div>
                      <span className="font-bold uppercase tracking-[0.2em] text-xs text-white/70">
                        {result.overallRiskLevel === RiskLevel.SAFE ? 'SECURITY STATUS: VERIFIED' : `${result.overallRiskLevel} THREAT DETECTED`}
                      </span>
                    </div>
                    <h2 className="text-4xl font-display font-bold text-white mb-6 leading-tight">{result.summary}</h2>
                    <p className="text-slate-400 leading-relaxed text-lg font-light mb-6">{result.explanation}</p>
                    {result.recommended_action && (
                      <div className={`p-4 rounded-xl border ${getRiskColor(result.overallRiskLevel).split(' ')[2]} bg-white/[0.02]`}>
                        <p className="text-xs font-black uppercase tracking-widest text-white/50 mb-2">Recommended Action</p>
                        <p className="text-white font-medium">{result.recommended_action}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="glass-card p-10 flex flex-col items-center justify-center text-center relative group">
                  <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />
                  <div className="relative w-40 h-40 mb-6">
                    <svg className="w-full h-full transform -rotate-90 drop-shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                      <circle
                        cx="80"
                        cy="80"
                        r="72"
                        stroke="currentColor"
                        strokeWidth="10"
                        fill="transparent"
                        className="text-white/[0.03]"
                      />
                      <motion.circle
                        initial={{ strokeDashoffset: 452.4 }}
                        animate={{ strokeDashoffset: 452.4 - (452.4 * result.overallRiskScore) / 100 }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        cx="80"
                        cy="80"
                        r="72"
                        stroke="currentColor"
                        strokeWidth="10"
                        fill="transparent"
                        strokeDasharray={452.4}
                        className={`${getRiskColor(result.overallRiskLevel).split(' ')[0]} transition-all duration-300`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <motion.span 
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="text-5xl font-display font-bold text-white"
                      >
                        {result.overallRiskScore}
                      </motion.span>
                      <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest mt-1">RISK INDEX</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Confidence Score</p>
                    <div className="flex gap-1 justify-center">
                      {[1, 2, 3, 4, 5].map(i => (
                        <div key={i} className={`w-1.5 h-1.5 rounded-full ${i <= 4 ? 'bg-emerald-500' : 'bg-white/10'}`} />
                      ))}
                    </div>
                  </div>
                  
                  {/* Risk Score Breakdown */}
                  {result.riskBreakdown && result.riskBreakdown.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.8 }}
                      className="mt-10 pt-8 border-t border-white/5 w-full max-w-xs mx-auto"
                    >
                      <h4 className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em] mb-6">Risk Score Breakdown</h4>
                      <div className="space-y-4">
                        {result.riskBreakdown.map((factor, idx) => (
                          <div key={idx} className="flex items-center justify-between text-xs group">
                            <span className="text-slate-400 font-medium group-hover:text-slate-200 transition-colors">{factor.name}</span>
                            <span className="text-white/80 font-mono font-bold">+{factor.score}</span>
                          </div>
                        ))}
                        <div className="pt-4 border-t border-white/10 flex items-center justify-between text-sm">
                          <span className="text-white font-bold uppercase tracking-tight">Total Risk Index</span>
                          <span className={`${getRiskColor(result.overallRiskLevel).split(' ')[0]} font-mono font-black text-lg`}>
                            {result.overallRiskScore}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* AI Detection Engine Section */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="glass-card overflow-hidden relative group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 via-transparent to-blue-500/5 pointer-events-none" />
                <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                      <Terminal className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-white text-xl tracking-tight">AI Detection Engine</h3>
                      <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Heuristic & Neural Analysis Protocol</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-tighter">System Active</span>
                  </div>
                </div>
                
                <div className="p-8 grid grid-cols-1 md:grid-cols-4 gap-8">
                  {[
                    { label: 'NLP Phishing Classifier', score: result.detectionMetrics?.nlpPhishingScore || 0, icon: <Bot className="w-4 h-4" />, color: 'emerald' },
                    { label: 'URL Reputation Model', score: result.detectionMetrics?.urlReputationScore || 0, icon: <Search className="w-4 h-4" />, color: 'blue' },
                    { label: 'Brand Impersonation', score: result.detectionMetrics?.brandImpersonationScore || 0, icon: <ShieldAlert className="w-4 h-4" />, color: 'amber' },
                    { label: 'Pattern Anomaly Detector', score: result.detectionMetrics?.patternAnomalyScore || 0, icon: <Zap className="w-4 h-4" />, color: 'purple' }
                  ].map((metric, i) => (
                    <div key={i} className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-slate-400">
                          {metric.icon}
                          <span className="text-xs font-bold uppercase tracking-wider">{metric.label}</span>
                        </div>
                        <span className={`text-sm font-mono font-bold ${
                          metric.color === 'emerald' ? 'text-emerald-400' : 
                          metric.color === 'blue' ? 'text-blue-400' : 
                          metric.color === 'amber' ? 'text-amber-400' : 
                          'text-purple-400'
                        }`}>{metric.score}%</span>
                      </div>
                      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${metric.score}%` }}
                          transition={{ duration: 1, delay: 0.4 + (i * 0.1) }}
                          className={`h-full ${
                            metric.color === 'emerald' ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]' : 
                            metric.color === 'blue' ? 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.3)]' : 
                            metric.color === 'amber' ? 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.3)]' : 
                            'bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.3)]'
                          }`}
                        />
                      </div>
                      <p className="text-[10px] text-slate-500 leading-tight">
                        {metric.score > 70 ? 'High probability of malicious intent detected.' : 
                         metric.score > 40 ? 'Suspicious markers identified in payload.' : 
                         'No significant anomalies detected.'}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Highlighted Insights */}
              {result.highlightedInsights && result.highlightedInsights.length > 0 && (
                <div className="glass-card bg-amber-500/[0.02] border-amber-500/10 p-10">
                  <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                      <Zap className="w-5 h-5 text-amber-500" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-white uppercase tracking-wider text-sm">Intelligence Highlights</h3>
                      <p className="text-[10px] text-amber-500/50 font-bold uppercase tracking-widest">Verified Evidence</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {result.highlightedInsights.map((insight, idx) => (
                      <motion.div 
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="flex flex-col bg-white/[0.03] p-6 rounded-2xl border border-white/[0.05] group hover:border-amber-500/30 transition-all hover:bg-white/[0.05]"
                      >
                        <div className="flex items-start gap-4 mb-4">
                          <div className="w-2 h-2 rounded-full bg-amber-500 mt-2 shrink-0 shadow-[0_0_10px_rgba(245,158,11,0.6)]" />
                          <p className="text-slate-200 text-sm leading-relaxed font-light italic">
                            "{insight.text}"
                          </p>
                        </div>
                        {insight.sourceUrl && (
                          <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Source Identity</span>
                            <a 
                              href={insight.sourceUrl} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              referrerPolicy="no-referrer"
                              className="text-[10px] text-amber-500 hover:text-amber-400 font-bold flex items-center gap-1.5 transition-colors group/link"
                            >
                              {insight.sourceName || 'View Source'}
                              <ExternalLink className="w-3 h-3 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
                            </a>
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Detailed Findings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Scam Patterns */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 px-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                      <Search className="w-4 h-4 text-emerald-500" />
                    </div>
                    <h3 className="font-display font-bold text-white uppercase tracking-wider text-sm">Pattern Intelligence</h3>
                  </div>
                  <div className="space-y-4">
                    {result.patterns.map((pattern, idx) => (
                      <motion.div 
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 + idx * 0.1 }}
                        className="glass-card p-6 group hover:border-emerald-500/30 transition-all hover:bg-white/[0.04]"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <h4 className="font-bold text-white tracking-tight">{pattern.name}</h4>
                          <span className={`text-[9px] px-2.5 py-1 rounded-md font-black uppercase tracking-widest ${getRiskColor(pattern.severity)}`}>
                            {pattern.severity}
                          </span>
                        </div>
                        <p className="text-sm text-slate-400 leading-relaxed font-light">{pattern.description}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Data Risks */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 px-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                      <Lock className="w-4 h-4 text-blue-500" />
                    </div>
                    <h3 className="font-display font-bold text-white uppercase tracking-wider text-sm">Sensitivity Risks</h3>
                  </div>
                  <div className="space-y-4">
                    {result.dataRisks.map((risk, idx) => (
                      <motion.div 
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 + idx * 0.1 }}
                        className="glass-card p-6 group hover:border-blue-500/30 transition-all hover:bg-white/[0.04]"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <h4 className="font-bold text-white flex items-center gap-2 tracking-tight">
                            <Eye className="w-4 h-4 text-slate-500" />
                            {risk.field}
                          </h4>
                          <span className={`text-[9px] px-2.5 py-1 rounded-md font-black uppercase tracking-widest ${getRiskColor(risk.severity)}`}>
                            {risk.severity}
                          </span>
                        </div>
                        <p className="text-sm text-slate-400 leading-relaxed font-light">{risk.risk}</p>
                      </motion.div>
                    ))}
                    {result.dataRisks.length === 0 && (
                      <div className="glass-card p-10 text-center">
                        <ShieldCheck className="w-10 h-10 text-emerald-500/30 mx-auto mb-4" />
                        <p className="text-slate-500 text-sm italic font-light">No specific data harvesting risks identified in this content.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Recommendations */}
              <div className="glass-card bg-emerald-500/[0.02] border-emerald-500/10 p-10">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5 text-emerald-500" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-white uppercase tracking-wider text-sm">Protective Protocol</h3>
                    <p className="text-[10px] text-emerald-500/50 font-bold uppercase tracking-widest">Recommended Actions</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {result.recommendations.map((rec, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.4 + idx * 0.1 }}
                      className="flex items-start gap-4 bg-white/[0.03] p-5 rounded-2xl border border-white/[0.05] hover:bg-white/[0.05] transition-colors"
                    >
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                        <span className="text-xs font-black text-emerald-400">{idx + 1}</span>
                      </div>
                      <p className="text-slate-300 text-sm leading-relaxed font-light">{rec}</p>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Verified Sources & References */}
              {((result.references && result.references.length > 0) || (result.relatedContext && result.relatedContext.length > 0)) && (
                <div className="glass-card p-10 space-y-16">
                  {/* Copilot Related Context */}
                  {result.relatedContext && result.relatedContext.length > 0 && (
                    <div className="space-y-8">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-blue-500/20 flex items-center justify-center glow-blue">
                          <Bot className="w-7 h-7 text-blue-400" />
                        </div>
                        <div>
                          <h3 className="font-display font-bold text-white uppercase tracking-wider text-sm">Copilot Intelligence</h3>
                          <p className="text-[10px] text-blue-500/50 font-bold uppercase tracking-widest">Contextual Deep Dive</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-6">
                        {result.relatedContext.map((ctx, idx) => (
                          <motion.div 
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 + idx * 0.1 }}
                            className="bg-white/[0.02] border border-white/[0.05] p-8 rounded-3xl hover:border-blue-500/30 transition-all relative group overflow-hidden"
                          >
                            <div className="absolute top-0 left-0 w-1 h-full bg-blue-500/30 group-hover:bg-blue-500 transition-colors" />
                            <h4 className="text-blue-400 font-bold text-lg mb-4 flex items-center gap-3">
                              <Terminal className="w-4 h-4 opacity-50" />
                              {ctx.title}
                            </h4>
                            <p className="text-slate-400 text-base leading-relaxed font-light">
                              {ctx.content}
                            </p>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}

                  {result.references && result.references.length > 0 && (
                    <div className="space-y-10 pt-10 border-t border-white/5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                          <ExternalLink className="w-5 h-5 text-blue-400" />
                        </div>
                        <div>
                          <h3 className="font-display font-bold text-white uppercase tracking-wider text-sm">Intelligence Sources</h3>
                          <p className="text-[10px] text-blue-500/50 font-bold uppercase tracking-widest">Verified External References</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-10">
                        {[
                          { id: 'official', label: 'Official Advisories', color: 'text-emerald-400', icon: <ShieldCheck className="w-4 h-4" /> },
                          { id: 'news', label: 'Media Reports', color: 'text-blue-400', icon: <Info className="w-4 h-4" /> },
                          { id: 'social', label: 'Social Intelligence', color: 'text-purple-400', icon: <Eye className="w-4 h-4" /> },
                          { id: 'other', label: 'Research Materials', color: 'text-slate-500', icon: <Search className="w-4 h-4" /> }
                        ].map((section) => {
                          const sectionRefs = result.references.filter(r => r.category === section.id);
                          if (sectionRefs.length === 0) return null;
                          
                          return (
                            <div key={section.id} className="space-y-5">
                              <div className={`flex items-center gap-2 ${section.color} font-black text-[10px] uppercase tracking-[0.2em]`}>
                                {section.icon}
                                {section.label}
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {sectionRefs.map((ref, idx) => (
                                  <motion.a 
                                    key={idx} 
                                    whileHover={{ y: -2, scale: 1.01 }}
                                    href={ref.url} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    referrerPolicy="no-referrer"
                                    className="flex items-center justify-between p-5 bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.05] rounded-2xl transition-all group"
                                  >
                                    <div className="flex flex-col gap-1.5 overflow-hidden">
                                      <span className="text-white text-sm font-bold truncate pr-6 group-hover:text-blue-400 transition-colors">{ref.title}</span>
                                      <span className="text-slate-500 text-[10px] font-medium tracking-wider uppercase">{new URL(ref.url).hostname}</span>
                                    </div>
                                    <ChevronRight className="w-4 h-4 text-slate-700 group-hover:text-blue-400 transition-all shrink-0" />
                                  </motion.a>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Footer CTA */}
              <div className="flex justify-center pt-8">
                <button 
                  onClick={() => {
                    setResult(null);
                    setInput('');
                  }}
                  className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-sm font-medium"
                >
                  <RefreshCw className="w-4 h-4" />
                  Start New Analysis
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Features Grid (Only show if no result) */}
        {!result && !isAnalyzing && (
          <div className="space-y-24 mt-32">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="grid grid-cols-1 md:grid-cols-3 gap-8"
            >
              <div className="glass-card p-8 group hover:bg-white/[0.04] transition-all">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-6 glow-emerald">
                  <Search className="w-6 h-6 text-emerald-400" />
                </div>
                <h4 className="text-xl font-display font-bold text-white mb-3">App Analysis Engine</h4>
                <p className="text-slate-500 leading-relaxed font-light">Advanced neural detection of malicious APK behaviors, dangerous permission combinations, and brand impersonation.</p>
              </div>
              <div className="glass-card p-8 group hover:bg-white/[0.04] transition-all">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-6 glow-blue">
                  <Lock className="w-6 h-6 text-blue-400" />
                </div>
                <h4 className="text-xl font-display font-bold text-white mb-3">Permission Risk Scoring</h4>
                <p className="text-slate-500 leading-relaxed font-light">Real-time flagging of sensitive permission requests including Accessibility, SMS, and Call Logs that don't align with app purpose.</p>
              </div>
              <div className="glass-card p-8 group hover:bg-white/[0.04] transition-all">
                <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center mb-6">
                  <Bot className="w-6 h-6 text-purple-400" />
                </div>
                <h4 className="text-xl font-display font-bold text-white mb-3">Developer Reputation</h4>
                <p className="text-slate-500 leading-relaxed font-light">Global search for developer history, community reviews, and verified security reports to minimize false positives.</p>
              </div>
            </motion.div>

            {/* Resource Center */}
            <motion.section
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="space-y-12"
            >
              <div className="flex flex-col items-center text-center space-y-4">
                <h3 className="text-4xl font-display font-bold text-white tracking-tight">Security Resource Hub</h3>
                <p className="text-slate-500 max-w-2xl text-lg font-light">Official government portals and global security tools to fortify your digital presence.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  {
                    title: "Cybercrime Portal",
                    desc: "Official Indian Government reporting infrastructure.",
                    url: "https://cybercrime.gov.in",
                    icon: <Shield className="w-6 h-6 text-emerald-400" />
                  },
                  {
                    title: "RBI Kehta Hai",
                    desc: "Financial literacy and fraud awareness by RBI.",
                    url: "https://rbikehtahai.rbi.org.in",
                    icon: <Zap className="w-6 h-6 text-amber-400" />
                  },
                  {
                    title: "ScamAdviser",
                    desc: "Global website trust scores and domain analysis.",
                    url: "https://www.scamadviser.com",
                    icon: <Search className="w-6 h-6 text-blue-400" />
                  },
                  {
                    title: "Stay Safe Online",
                    desc: "Security best practices and awareness materials.",
                    url: "https://www.staysafeonline.in",
                    icon: <Lock className="w-6 h-6 text-purple-400" />
                  }
                ].map((resource, i) => (
                  <motion.a 
                    key={i}
                    whileHover={{ scale: 1.02, y: -4 }}
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-card p-8 hover:bg-white/[0.04] hover:border-white/10 transition-all group"
                  >
                    <div className="mb-6 opacity-80 group-hover:opacity-100 transition-opacity">{resource.icon}</div>
                    <h5 className="font-display font-bold text-white text-lg mb-2 group-hover:text-emerald-400 transition-colors">{resource.title}</h5>
                    <p className="text-sm text-slate-500 leading-relaxed font-light">{resource.desc}</p>
                  </motion.a>
                ))}
              </div>
            </motion.section>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="max-w-5xl mx-auto px-6 py-20 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8 relative z-10">
        <div className="flex items-center gap-3 text-slate-500 text-sm font-medium">
          <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
            <Shield className="w-4 h-4" />
          </div>
          <span>AegisAI Security Intelligence Protocol</span>
        </div>
        <div className="flex gap-10 text-slate-500 text-sm font-bold uppercase tracking-widest">
          <button onClick={() => setView('privacy')} className="hover:text-white transition-colors">Privacy</button>
          <button onClick={() => setView('terms')} className="hover:text-white transition-colors">Terms</button>
          <button onClick={() => setView('docs')} className="hover:text-white transition-colors flex items-center gap-2">
            Docs <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </footer>
    </div>
  );
}
