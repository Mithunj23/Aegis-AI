import React from 'react';
import { Shield, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';

interface LegalPageProps {
  title: string;
  content: React.ReactNode;
  onBack: () => void;
}

export const LegalPage: React.FC<LegalPageProps> = ({ title, content, onBack }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="min-h-screen bg-[#030303] text-slate-300 font-sans selection:bg-emerald-500/30 py-20 px-6"
    >
      <div className="max-w-3xl mx-auto">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors mb-12 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to AegisAI
        </button>

        <div className="flex items-center gap-4 mb-12">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
            <Shield className="w-6 h-6 text-emerald-400" />
          </div>
          <h1 className="text-4xl font-display font-bold text-white tracking-tight">{title}</h1>
        </div>

        <div className="prose prose-invert prose-slate max-w-none">
          {content}
        </div>
      </div>
    </motion.div>
  );
};
