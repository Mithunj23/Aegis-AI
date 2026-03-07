import React, { useState, useEffect } from 'react';
import { Clock, TriangleAlert as AlertTriangle, TrendingDown, Eye } from 'lucide-react';
import { motion } from 'motion/react';
import { ThreatScan, RiskLevel } from '../types';
import { getThreatScans } from '../services/supabase';

interface ScanHistoryProps {
  organizationId: string;
}

export function ScanHistory({ organizationId }: ScanHistoryProps) {
  const [scans, setScans] = useState<ThreatScan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadScans();
  }, [organizationId]);

  async function loadScans() {
    try {
      setLoading(true);
      const data = await getThreatScans(organizationId);
      setScans(data);
    } catch (err) {
      console.error('Failed to load scans:', err);
    } finally {
      setLoading(false);
    }
  }

  const getRiskColor = (level: RiskLevel) => {
    switch (level) {
      case RiskLevel.LOW:
        return 'text-emerald-400 bg-emerald-400/10';
      case RiskLevel.MEDIUM:
        return 'text-amber-400 bg-amber-400/10';
      case RiskLevel.HIGH:
        return 'text-orange-400 bg-orange-400/10';
      case RiskLevel.CRITICAL:
        return 'text-red-400 bg-red-400/10';
    }
  };

  const getRiskBorder = (level: RiskLevel) => {
    switch (level) {
      case RiskLevel.LOW:
        return 'border-emerald-400/20';
      case RiskLevel.MEDIUM:
        return 'border-amber-400/20';
      case RiskLevel.HIGH:
        return 'border-orange-400/20';
      case RiskLevel.CRITICAL:
        return 'border-red-400/20';
    }
  };

  if (loading) {
    return (
      <div className="h-96 flex items-center justify-center text-slate-500">
        Loading scan history...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-white flex items-center gap-3">
        <Clock className="w-5 h-5 text-blue-400" />
        Recent Scans
      </h3>

      {scans.length === 0 ? (
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-12 text-center">
          <TrendingDown className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">No scans yet. Start by analyzing a threat.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {scans.map((scan, idx) => (
            <motion.div
              key={scan.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`bg-white/[0.02] border ${getRiskBorder(scan.risk_level)} rounded-xl p-4 hover:bg-white/[0.04] transition-all cursor-pointer group`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${getRiskColor(scan.risk_level)}`}>
                      {scan.risk_level}
                    </span>
                    <span className="text-xs text-slate-500">{scan.input_type.toUpperCase()}</span>
                    <span className="text-xs text-slate-600">
                      {new Date(scan.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300 line-clamp-2">{scan.summary}</p>
                </div>
                <div className="text-right ml-4 shrink-0">
                  <div className="text-2xl font-bold text-white">{scan.risk_score}</div>
                  <div className="text-xs text-slate-500">Risk Index</div>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
                <p className="text-xs text-slate-500 line-clamp-1">{scan.explanation}</p>
                <Eye className="w-4 h-4 text-slate-600 group-hover:text-blue-400 transition-colors" />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
