import React, { useState, useEffect } from 'react';
import { ChartBar as BarChart3, TrendingUp, CircleAlert as AlertCircle, CircleCheck as CheckCircle2, Calendar, Download, Share2 } from 'lucide-react';
import { motion } from 'motion/react';
import { AnalyticsData, ThreatTrend } from '../types';
import { getAnalytics, getThreatTrends } from '../services/supabase';

interface DashboardProps {
  organizationId: string;
}

export function Dashboard({ organizationId }: DashboardProps) {
  const [analytics, setAnalytics] = useState<AnalyticsData[]>([]);
  const [trends, setTrends] = useState<ThreatTrend[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState(30);

  useEffect(() => {
    loadData();
  }, [organizationId, timeRange]);

  async function loadData() {
    try {
      setLoading(true);
      const [analyticsData, trendsData] = await Promise.all([
        getAnalytics(organizationId, timeRange),
        getThreatTrends(organizationId, timeRange)
      ]);
      setAnalytics(analyticsData);
      setTrends(trendsData);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  }

  const totalScans = analytics.reduce((sum, a) => sum + a.total_scans, 0);
  const criticalThreats = analytics.reduce((sum, a) => sum + a.critical_count, 0);
  const avgRiskScore = Math.round(
    analytics.reduce((sum, a) => sum + a.avg_risk_score, 0) / (analytics.length || 1)
  );

  const maxTrendValue = Math.max(
    ...trends.flatMap(t => [t.low, t.medium, t.high, t.critical])
  ) || 1;

  return (
    <div className="min-h-screen bg-[#030303] text-slate-300 font-sans p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Threat Dashboard</h1>
            <p className="text-slate-400">Real-time security analytics and threat intelligence</p>
          </div>
          <div className="flex gap-3">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(Number(e.target.value))}
              className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white"
            >
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
            </select>
            <button className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white transition-all flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 hover:border-emerald-500/20 transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-slate-400">Total Scans</span>
              <BarChart3 className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="text-3xl font-bold text-white">{totalScans}</div>
            <p className="text-xs text-slate-500 mt-2">Analyzed in {timeRange} days</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 hover:border-red-500/20 transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-slate-400">Critical Threats</span>
              <AlertCircle className="w-5 h-5 text-red-400" />
            </div>
            <div className="text-3xl font-bold text-white">{criticalThreats}</div>
            <p className="text-xs text-slate-500 mt-2">Requires immediate action</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 hover:border-blue-500/20 transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-slate-400">Avg Risk Score</span>
              <TrendingUp className="w-5 h-5 text-blue-400" />
            </div>
            <div className="text-3xl font-bold text-white">{avgRiskScore}</div>
            <p className="text-xs text-slate-500 mt-2">Out of 100</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 hover:border-amber-500/20 transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-slate-400">Safety Rate</span>
              <CheckCircle2 className="w-5 h-5 text-amber-400" />
            </div>
            <div className="text-3xl font-bold text-white">
              {totalScans > 0 ? Math.round(((totalScans - criticalThreats) / totalScans) * 100) : 0}%
            </div>
            <p className="text-xs text-slate-500 mt-2">Safe scans</p>
          </motion.div>
        </div>

        {/* Threat Trends Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white/[0.02] border border-white/5 rounded-2xl p-8 mb-12"
        >
          <h2 className="text-xl font-bold text-white mb-8 flex items-center gap-3">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            Threat Trends
          </h2>

          {loading ? (
            <div className="h-64 flex items-center justify-center text-slate-500">
              Loading trends...
            </div>
          ) : trends.length > 0 ? (
            <div className="space-y-6">
              {trends.slice(-7).map((trend, idx) => (
                <div key={idx}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-slate-400">{trend.date}</span>
                    <span className="text-xs text-slate-500">
                      {trend.low + trend.medium + trend.high + trend.critical} detections
                    </span>
                  </div>
                  <div className="flex h-8 gap-1 rounded-lg overflow-hidden bg-white/[0.02]">
                    {trend.low > 0 && (
                      <div
                        className="bg-emerald-500/60 hover:bg-emerald-500 transition-all"
                        style={{ width: `${(trend.low / maxTrendValue) * 100}%` }}
                        title={`Low: ${trend.low}`}
                      />
                    )}
                    {trend.medium > 0 && (
                      <div
                        className="bg-amber-500/60 hover:bg-amber-500 transition-all"
                        style={{ width: `${(trend.medium / maxTrendValue) * 100}%` }}
                        title={`Medium: ${trend.medium}`}
                      />
                    )}
                    {trend.high > 0 && (
                      <div
                        className="bg-orange-500/60 hover:bg-orange-500 transition-all"
                        style={{ width: `${(trend.high / maxTrendValue) * 100}%` }}
                        title={`High: ${trend.high}`}
                      />
                    )}
                    {trend.critical > 0 && (
                      <div
                        className="bg-red-500/60 hover:bg-red-500 transition-all"
                        style={{ width: `${(trend.critical / maxTrendValue) * 100}%` }}
                        title={`Critical: ${trend.critical}`}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-500">
              No threat data available for this period
            </div>
          )}
        </motion.div>

        {/* Legend */}
        <div className="flex flex-wrap gap-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500" />
            <span className="text-slate-400">Low Risk</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-amber-500" />
            <span className="text-slate-400">Medium Risk</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500" />
            <span className="text-slate-400">High Risk</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span className="text-slate-400">Critical Risk</span>
          </div>
        </div>
      </div>
    </div>
  );
}
