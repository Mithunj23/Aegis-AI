import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, RiskLevel, Reference } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const TRUSTED_WHITELIST = [
  'google',
  'whatsapp',
  'microsoft',
  'instagram',
  'facebook',
  'chrome',
  'youtube',
  'gmail',
  'maps',
  'android',
  'phonepe',
  'paytm',
  'bhim',
  'gpay',
  'amazon',
  'flipkart',
  'netflix',
  'spotify',
  'uber',
  'ola'
];

export async function analyzeScamRisk(content: string, imageBase64?: string): Promise<AnalysisResult> {
  const trimmedContent = content.trim();
  const lowerContent = trimmedContent.toLowerCase();
  
  // Stricter whitelist check: only if the content is exactly the brand name or a very short string containing it
  const isWhitelisted = TRUSTED_WHITELIST.some(app => 
    lowerContent === app || 
    (lowerContent.includes(app) && trimmedContent.length < app.length + 5)
  );

  if (isWhitelisted && !imageBase64) {
    return {
      overallRiskScore: 0,
      overallRiskLevel: RiskLevel.SAFE,
      summary: "Verified Trusted Service",
      explanation: `The input "${trimmedContent}" matches a well-known, legitimate service in our global trusted-app database. This brand has a high reputation and established security protocols.`,
      recommended_action: "This is a recognized official brand. Ensure you are using the official app from the Google Play Store or the verified website.",
      patterns: [],
      dataRisks: [],
      recommendations: ["Always verify the developer name in the Play Store is exactly correct.", "Enable Two-Factor Authentication (2FA) for this service."],
      references: [],
      highlightedInsights: [],
      detectionMetrics: {
        nlpPhishingScore: 0,
        urlReputationScore: 0,
        brandImpersonationScore: 0,
        patternAnomalyScore: 0
      },
      riskBreakdown: [{ name: "Verified Brand Reputation", score: 0 }]
    };
  }

  // Use gemini-3-flash-preview for faster scanning while maintaining high quality search grounding
  const model = "gemini-3-flash-preview";
  
  const parts: any[] = [{ text: `You are a senior cybersecurity software engineer specializing in Android application security and brand protection. 
  Perform a structured risk analysis on the following content:
  """
  ${content}
  """

  CRITICAL INSTRUCTIONS:
  1. BRAND VERIFICATION: Check if the input is a misspelling or "typo-squatting" attempt of a major brand (e.g., "phonephe" instead of "PhonePe", "gogle" instead of "Google"). If it is a misspelling, classify it as SUSPICIOUS or MALICIOUS and explain that it is likely a brand impersonation attempt.
  2. SEARCH GROUNDING: Use Google Search to verify the official names, URLs, and developer details of any brands mentioned.
  3. MINIMIZE FALSE POSITIVES: If the input is the EXACT correct name of a major brand (like "PhonePe"), it should be classified as SAFE.
  4. EVIDENCE-BASED: Only classify as MALICIOUS if there is clear evidence of harmful intent. If it's just a typo but the context seems harmless, use SUSPICIOUS.

  Evaluate these indicators:
  - Brand Impersonation: Is it mimicking a known brand?
  - Developer Reputation: Is the developer verified?
  - Phishing Patterns: Does it use urgency or deceptive links?
  - Permissions: Does it ask for sensitive Android permissions (Accessibility, SMS) unnecessarily?
  
  Provide a detailed, explainable analysis in JSON format. 
  IMPORTANT: 
  - Extract specific "Highlighted Insights" — these are direct pieces of evidence, quotes, or specific data points found during your search.
  - FOR EACH INSIGHT, you MUST provide the sourceUrl and sourceName where you found it.
  - In the "relatedContext" field, provide 2-3 "Deep Dive" insights or related scam profiles found during your search that weren't directly in the highlights.
  - In the "detectionMetrics" field, provide risk scores (0-100) for each of the following specialized detection engines:
    1. nlpPhishingScore: Risk based on linguistic patterns, urgency, and psychological triggers.
    2. urlReputationScore: Risk based on domain age, SSL status, and historical blacklisting.
    3. brandImpersonationScore: Risk based on visual or textual mimicry of known brands (e.g., Amazon, SBI, FedEx).
    4. patternAnomalyScore: Risk based on deviations from standard business communication or transaction flows.
  - In the "riskBreakdown" field, provide a list of specific risk factors (e.g., "Brand Impersonation", "Recent Data Breach", "Phishing Pattern", "Sensitive Data Exposure") and their individual contribution (positive integer) to the overallRiskScore. The sum of these scores should equal the overallRiskScore.
  - In the "relevantReferenceUrls" field, ONLY include URLs from your search that contain ACTUAL DATA or REPORTS about this specific scam. 
  - DO NOT include generic scam-checker sites (like scam-detector, scamadviser, appbrain, etc.) or broken links. 
  - If a source doesn't provide specific information about the scam, DO NOT list it.
  - Focus on primary sources and real user experiences.` }];

  if (imageBase64) {
    const [mimePart, dataPart] = imageBase64.split(';base64,');
    const mimeType = mimePart.split(':')[1];
    parts.push({
      inlineData: {
        mimeType: mimeType,
        data: dataPart
      }
    });
  }
  
  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        role: "user",
        parts: parts
      }
    ],
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overallRiskScore: { type: Type.NUMBER, description: "Risk score from 0 to 100" },
          overallRiskLevel: { type: Type.STRING, enum: Object.values(RiskLevel) },
          summary: { type: Type.STRING, description: "A concise summary of the risk" },
          explanation: { type: Type.STRING, description: "A detailed, plain-language explanation incorporating real-world search findings. Cite sources by name where possible." },
          recommended_action: { type: Type.STRING, description: "A specific, actionable recommendation for the user." },
          highlightedInsights: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING, description: "The specific evidence or quote found" },
                sourceUrl: { type: Type.STRING, description: "The URL where this insight was found" },
                sourceName: { type: Type.STRING, description: "The name of the source (e.g., 'The New York Times', 'Reddit User')" }
              },
              required: ["text", "sourceUrl", "sourceName"]
            },
            description: "Specific evidence, quotes, or data points found during the global search with their sources"
          },
          relatedContext: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: "Title of the related context or similar scam" },
                content: { type: Type.STRING, description: "Detailed explanation or profile" }
              },
              required: ["title", "content"]
            },
            description: "Related scam profiles or deep-dive context found during search"
          },
          detectionMetrics: {
            type: Type.OBJECT,
            properties: {
              nlpPhishingScore: { type: Type.NUMBER },
              urlReputationScore: { type: Type.NUMBER },
              brandImpersonationScore: { type: Type.NUMBER },
              patternAnomalyScore: { type: Type.NUMBER }
            },
            required: ["nlpPhishingScore", "urlReputationScore", "brandImpersonationScore", "patternAnomalyScore"]
          },
          riskBreakdown: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                score: { type: Type.NUMBER }
              },
              required: ["name", "score"]
            },
            description: "Breakdown of the overall risk score into specific factors"
          },
          relevantReferenceUrls: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of URLs that actually provided useful data about this specific scam"
          },
          patterns: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                description: { type: Type.STRING },
                severity: { type: Type.STRING, enum: Object.values(RiskLevel) }
              },
              required: ["name", "description", "severity"]
            }
          },
          dataRisks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                field: { type: Type.STRING },
                risk: { type: Type.STRING },
                severity: { type: Type.STRING, enum: Object.values(RiskLevel) }
              },
              required: ["field", "risk", "severity"]
            }
          },
          recommendations: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["overallRiskScore", "overallRiskLevel", "summary", "explanation", "recommended_action", "highlightedInsights", "relatedContext", "detectionMetrics", "riskBreakdown", "relevantReferenceUrls", "patterns", "dataRisks", "recommendations"]
      }
    }
  });

  try {
    const result = JSON.parse(response.text || "{}") as AnalysisResult;
    
    // Extract references from grounding metadata
    const references: Reference[] = [];
    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
    const chunks = groundingMetadata?.groundingChunks;
    
    // Create a map of URLs from chunks for easy lookup with normalized keys
    const normalizeUrl = (url: string) => {
      try {
        const u = new URL(url);
        return u.origin + u.pathname.replace(/\/$/, '') + u.search;
      } catch (e) {
        return url.toLowerCase().replace(/\/$/, '');
      }
    };

    const chunkMap = new Map<string, any>();
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web && chunk.web.uri) {
          chunkMap.set(normalizeUrl(chunk.web.uri), chunk);
        }
      });
    }

    // Use URLs that the AI explicitly marked as relevant, but also fallback to grounding chunks
    const relevantUrls = new Set<string>();
    if (result.relevantReferenceUrls && result.relevantReferenceUrls.length > 0) {
      result.relevantReferenceUrls.forEach(url => relevantUrls.add(normalizeUrl(url)));
    }

    // If AI didn't provide relevant URLs, or to supplement them, use grounding chunks
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web && chunk.web.uri) {
          const normUrl = normalizeUrl(chunk.web.uri);
          // If we have relevant URLs, only add if it's one of them. 
          // If we don't have relevant URLs, add all valid ones.
          if (relevantUrls.size === 0 || relevantUrls.has(normUrl)) {
            const url = chunk.web.uri;
            const title = chunk.web.title || url;
            const hostname = new URL(url).hostname.toLowerCase();
            
            // Filter out undesired or broken domains
            if (hostname.includes('scam-detector.com') || hostname.includes('appbrain.com') || hostname.includes('scamadviser.com')) {
              return;
            }

            let category: 'news' | 'official' | 'social' | 'other' = 'other';
            const lowerTitle = title.toLowerCase();
            const lowerUrl = url.toLowerCase();
            
            if (hostname.includes('.gov') || hostname.includes('.nic') || hostname.includes('rbi.org') || lowerTitle.includes('advisory') || lowerTitle.includes('official') || lowerUrl.includes('police') || lowerUrl.includes('cyber')) {
              category = 'official';
            } else if (hostname.includes('news') || hostname.includes('times') || hostname.includes('post') || hostname.includes('journal') || hostname.includes('daily') || hostname.includes('reuters') || hostname.includes('bbc') || hostname.includes('ndtv') || hostname.includes('indiatoday') || hostname.includes('moneycontrol')) {
              category = 'news';
            } else if (hostname.includes('reddit') || hostname.includes('twitter') || hostname.includes('x.com') || hostname.includes('facebook') || hostname.includes('quora') || hostname.includes('youtube') || hostname.includes('instagram') || hostname.includes('linkedin')) {
              category = 'social';
            }

            if (!references.some(r => normalizeUrl(r.url) === normUrl)) {
              references.push({
                title: title,
                url: url,
                category
              });
            }
          }
        }
      });
    }
    
    // Refine highlighted insights with better source info from grounding chunks if possible
    if (result.highlightedInsights && result.highlightedInsights.length > 0) {
      result.highlightedInsights = result.highlightedInsights.map(insight => {
        const normInsightUrl = normalizeUrl(insight.sourceUrl || "");
        const chunk = chunkMap.get(normInsightUrl);
        
        // If no exact match, try to find a chunk that contains the URL or has a similar title
        let bestChunk = chunk;
        if (!bestChunk && insight.sourceUrl) {
          for (const [url, c] of chunkMap.entries()) {
            if (url.includes(normInsightUrl) || normInsightUrl.includes(url)) {
              bestChunk = c;
              break;
            }
          }
        }

        return {
          text: insight.text,
          sourceName: bestChunk?.web?.title || insight.sourceName || "Source",
          sourceUrl: bestChunk?.web?.uri || insight.sourceUrl
        };
      });
    }

    result.references = references;
    
    return result;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("Failed to analyze content. Please try again.");
  }
}
