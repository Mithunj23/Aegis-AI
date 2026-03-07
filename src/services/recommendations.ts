import { AnalysisResult, RiskLevel } from '../types';

export interface Recommendation {
  title: string;
  description: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  actionItems: string[];
  estimatedTime: string;
}

export function generateRecommendations(analysis: AnalysisResult): Recommendation[] {
  const recommendations: Recommendation[] = [];

  if (analysis.overallRiskLevel === RiskLevel.CRITICAL) {
    recommendations.push({
      title: 'Immediate Threat Response',
      description: 'This threat requires immediate action to prevent potential data loss or account compromise.',
      priority: 'critical',
      actionItems: [
        'Do not click any links or download attachments from this source',
        'Change passwords for affected accounts immediately',
        'Contact your IT/Security team and report the threat',
        'If financial information was exposed, contact your bank',
        'Monitor accounts for suspicious activity for the next 30 days'
      ],
      estimatedTime: '5-10 minutes'
    });
  }

  if (analysis.detectionMetrics && analysis.detectionMetrics.nlpPhishingScore > 70) {
    recommendations.push({
      title: 'Phishing Attack Prevention',
      description: 'Advanced phishing techniques detected. Implement email filtering and user awareness measures.',
      priority: 'critical',
      actionItems: [
        'Enable advanced email security filters',
        'Enable multi-factor authentication (MFA) on all accounts',
        'Verify sender identity through official channels before responding',
        'Report the phishing attempt to your email provider',
        'Conduct security awareness training'
      ],
      estimatedTime: '15-30 minutes'
    });
  }

  if (analysis.dataRisks && analysis.dataRisks.length > 0) {
    const sensitiveFields = analysis.dataRisks
      .filter(r => r.severity === RiskLevel.CRITICAL || r.severity === RiskLevel.HIGH)
      .map(r => r.field);

    if (sensitiveFields.length > 0) {
      recommendations.push({
        title: 'Protect Sensitive Data',
        description: `Your ${sensitiveFields.join(', ')} may be targeted by this threat.`,
        priority: 'critical',
        actionItems: [
          `Never share ${sensitiveFields.join(', ')} with unverified sources`,
          'Use unique, strong passwords for financial accounts',
          'Consider identity theft protection services',
          'Monitor credit reports for unauthorized activity',
          'Set up fraud alerts with credit bureaus'
        ],
        estimatedTime: '10-20 minutes'
      });
    }
  }

  if (analysis.patterns && analysis.patterns.some(p => p.severity === RiskLevel.HIGH)) {
    recommendations.push({
      title: 'Behavioral Pattern Detection',
      description: 'Suspicious behavior patterns indicating potential scam or malicious intent detected.',
      priority: 'high',
      actionItems: [
        'Be skeptical of unsolicited requests for information or payment',
        'Verify legitimacy through official company channels',
        'Use your own contact information (not from the message) to reach companies',
        'Research the organization before providing any information',
        'Trust your instincts - legitimate companies rarely pressure you'
      ],
      estimatedTime: '5-10 minutes'
    });
  }

  if (analysis.overallRiskScore > 50) {
    recommendations.push({
      title: 'Enhanced Security Monitoring',
      description: 'Implement additional security measures to protect against potential threats.',
      priority: 'high',
      actionItems: [
        'Set up alerts for suspicious account activity',
        'Enable login notifications via email/SMS',
        'Review and revoke access to unnecessary applications',
        'Keep all software and operating systems updated',
        'Use a reputable antivirus and anti-malware solution'
      ],
      estimatedTime: '20-30 minutes'
    });
  }

  if (analysis.references && analysis.references.length > 0) {
    recommendations.push({
      title: 'Research & Learn More',
      description: 'Review verified intelligence sources to understand this threat category better.',
      priority: 'medium',
      actionItems: [
        'Read the provided intelligence sources',
        'Understand common tactics used in these attacks',
        'Share information with your organization',
        'Help educate colleagues about this threat',
        'Stay updated on emerging threat trends'
      ],
      estimatedTime: '10-15 minutes'
    });
  }

  recommendations.push({
    title: 'Documentation & Reporting',
    description: 'Keep records of this incident for future reference and organizational security.',
    priority: 'medium',
    actionItems: [
      'Screenshot or save this analysis report',
      'Document any actions you took in response',
      'Report to your security team if applicable',
      'Add this to your organization threat log',
      'Use this as a training example for team education'
    ],
    estimatedTime: '5 minutes'
  });

  return recommendations.sort((a, b) => {
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });
}

export function estimateImpactLevel(analysis: AnalysisResult): string {
  if (analysis.overallRiskScore >= 80) return 'Severe - Immediate action required';
  if (analysis.overallRiskScore >= 60) return 'High - Address within 24 hours';
  if (analysis.overallRiskScore >= 40) return 'Medium - Address within a week';
  if (analysis.overallRiskScore >= 20) return 'Low - Monitor for future reference';
  return 'Minimal - No immediate action needed';
}

export function getThreatCategory(analysis: AnalysisResult): string {
  if (analysis.detectionMetrics) {
    const metrics = analysis.detectionMetrics;
    if (metrics.nlpPhishingScore > 70) return 'Phishing Attack';
    if (metrics.urlReputationScore > 70) return 'Malicious URL';
    if (metrics.brandImpersonationScore > 70) return 'Brand Impersonation';
    if (metrics.patternAnomalyScore > 70) return 'Anomalous Pattern';
  }
  return 'General Threat';
}
