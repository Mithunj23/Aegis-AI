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
