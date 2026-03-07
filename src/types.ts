export enum RiskLevel {
  SAFE = "SAFE",
  SUSPICIOUS = "SUSPICIOUS",
  MALICIOUS = "MALICIOUS"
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

export interface DomainInfo {
  domain: string;
  age?: string;
  creationDate?: string;
  registrar?: string;
  hostingIp?: string;
  hostingCountry?: string;
  dnsRecords?: string[];
  impersonatedBrand?: string;
}

export interface AnalysisResult {
  overallRiskScore: number; // 0-100
  overallRiskLevel: RiskLevel;
  summary: string;
  explanation: string;
  recommended_action: string;
  domainInfo?: DomainInfo; // Added for domain intelligence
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
