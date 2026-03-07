export enum RiskLevel {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL"
}

export interface ScamPattern {
  name: string;
  description: string;
  severity: RiskLevel;
}

export interface DataRisk {
  field: string;
  risk: string;
  severity: RiskLevel;
}

export interface Reference {
  title: string;
  url: string;
  category: 'news' | 'official' | 'social' | 'other';
}

export interface RiskFactor {
  name: string;
  score: number;
}

export interface AnalysisResult {
  overallRiskScore: number; // 0-100
  overallRiskLevel: RiskLevel;
  summary: string;
  explanation: string;
  patterns: ScamPattern[];
  dataRisks: DataRisk[];
  recommendations: string[];
  references: Reference[];
  highlightedInsights: {
    text: string;
    sourceUrl?: string;
    sourceName?: string;
  }[];
  relevantReferenceUrls?: string[];
  relatedContext?: {
    title: string;
    content: string;
  }[];
  detectionMetrics?: {
    nlpPhishingScore: number;
    urlReputationScore: number;
    brandImpersonationScore: number;
    patternAnomalyScore: number;
  };
  riskBreakdown?: RiskFactor[];
}

export interface ThreatScan {
  id: string;
  organization_id: string;
  user_id: string;
  input_type: 'text' | 'url' | 'email' | 'screenshot';
  input_content: string;
  risk_level: RiskLevel;
  risk_score: number;
  summary: string;
  explanation: string;
  detection_timestamp: string;
  created_at: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  description?: string;
  owner_id: string;
  logo_url?: string;
  created_at: string;
}

export interface TeamMember {
  id: string;
  organization_id: string;
  user_id: string;
  role: 'owner' | 'admin' | 'member';
  joined_at: string;
}

export interface AnalyticsData {
  date: string;
  total_scans: number;
  high_risk_count: number;
  critical_count: number;
  avg_risk_score: number;
  top_threat_type?: string;
}

export interface ThreatTrend {
  date: string;
  low: number;
  medium: number;
  high: number;
  critical: number;
}

export interface ThreatReport {
  id: string;
  title: string;
  report_type: string;
  summary: string;
  threat_scans: string[];
  metrics?: Record<string, any>;
  recommendations: string[];
  created_at: string;
}
