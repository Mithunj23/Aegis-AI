import React from 'react';
import { TriangleAlert as AlertTriangle, CircleCheck as CheckCircle2, Clock, Lightbulb } from 'lucide-react';
import { motion } from 'motion/react';
import { AnalysisResult } from '../types';
import { generateRecommendations, estimateImpactLevel } from '../services/recommendations';

interface RecommendationsProps {
  analysis: AnalysisResult;
}

export function Recommendations({ analysis }: RecommendationsProps) {
  const recommendations = generateRecommendations(analysis);
  const impactLevel = estimateImpactLevel(analysis);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-500/10 border-red-500/20 text-red-400';
      case 'high':
        return 'bg-orange-500/10 border-orange-500/20 text-orange-400';
      case 'medium':
        return 'bg-amber-500/10 border-amber-500/20 text-amber-400';
      case 'low':
        return 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400';
      default:
        return 'bg-slate-500/10 border-slate-500/20 text-slate-400';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'critical':
        return <AlertTriangle className="w-5 h-5" />;
      case 'high':
        return <AlertTriangle className="w-5 h-5" />;
      case 'medium':
        return <Lightbulb className="w-5 h-5" />;
      case 'low':
        return <CheckCircle2 className="w-5 h-5" />;
      default:
        return <Lightbulb className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Impact Level Banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-2xl p-6"
      >
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-bold text-white mb-2">Estimated Impact Level</h3>
            <p className="text-blue-300 font-semibold text-lg">{impactLevel}</p>
          </div>
          <Clock className="w-8 h-8 text-blue-400 opacity-50" />
        </div>
      </motion.div>

      {/* Recommendations List */}
      <div className="space-y-4">
        {recommendations.map((rec, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className={`border rounded-2xl p-6 ${getPriorityColor(rec.priority)}`}
          >
            <div className="flex items-start gap-4 mb-4">
              <div className="flex-shrink-0 mt-1">
                {getPriorityIcon(rec.priority)}
              </div>
              <div className="flex-1">
                <h4 className="text-lg font-bold text-white mb-1">{rec.title}</h4>
                <p className="text-sm opacity-80 mb-3">{rec.description}</p>
                <div className="flex items-center gap-4 text-xs opacity-60">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {rec.estimatedTime}
                  </span>
                  <span className="px-2 py-1 bg-white/10 rounded">
                    {rec.priority.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Items */}
            <div className="bg-white/[0.03] rounded-xl p-4 space-y-2">
              <p className="text-xs font-semibold opacity-70 uppercase tracking-wider">Action Items</p>
              <ul className="space-y-2">
                {rec.actionItems.map((item, itemIdx) => (
                  <li key={itemIdx} className="flex items-start gap-3 text-sm">
                    <div className="w-1.5 h-1.5 rounded-full mt-1.5 opacity-50 flex-shrink-0" />
                    <span className="opacity-80">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick Tips */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: recommendations.length * 0.1 }}
        className="bg-emerald-500/[0.02] border border-emerald-500/10 rounded-2xl p-6"
      >
        <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-emerald-400" />
          General Security Tips
        </h4>
        <ul className="space-y-2 text-sm text-slate-300">
          <li className="flex items-start gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
            <span>Always verify the source before sharing personal or financial information</span>
          </li>
          <li className="flex items-start gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
            <span>Use unique passwords for each important account</span>
          </li>
          <li className="flex items-start gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
            <span>Enable two-factor authentication whenever possible</span>
          </li>
          <li className="flex items-start gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
            <span>Keep your devices and software updated with latest security patches</span>
          </li>
          <li className="flex items-start gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
            <span>Report phishing attempts to appropriate authorities</span>
          </li>
        </ul>
      </motion.div>
    </div>
  );
}
