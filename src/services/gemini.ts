import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, RiskLevel, Reference } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeScamRisk(content: string, imageBase64?: string): Promise<AnalysisResult> {
  // Use gemini-3-flash-preview for faster scanning while maintaining high quality search grounding
  const model = "gemini-3-flash-preview";
  
  const parts: any[] = [{ text: `Perform an exhaustive, global investigation into the following content for potential scams, digital fraud, or data harvesting risks. 
  
  Your search MUST cover:
  1. Authoritative news articles and investigative journalism from around the world.
  2. Official government advisories (e.g., FTC, RBI, Cybercrime portals).
  3. Social media discussions, user comments, and posts on platforms like Twitter (X), Instagram, YouTube, and Reddit. Look for victim reports and community warnings.
  4. Technical security blogs and fraud research databases.
  
  Content to investigate:
  """
  ${content}
  """
  
  ${imageBase64 ? "An image has also been provided. Analyze the text and visual elements in the image for signs of fraud, brand impersonation, or malicious intent." : ""}
  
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
        required: ["overallRiskScore", "overallRiskLevel", "summary", "explanation", "highlightedInsights", "relatedContext", "detectionMetrics", "riskBreakdown", "relevantReferenceUrls", "patterns", "dataRisks", "recommendations"]
      }
    }
  });

  try {
    const result = JSON.parse(response.text || "{}") as AnalysisResult;
    
    // Extract references from grounding metadata
    const references: Reference[] = [];
    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
    const chunks = groundingMetadata?.groundingChunks;
    
    // Create a map of URLs from chunks for easy lookup
    const chunkMap = new Map<string, any>();
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web && chunk.web.uri) {
          chunkMap.set(chunk.web.uri, chunk);
        }
      });
    }

    // ONLY use URLs that the AI explicitly marked as relevant in the JSON
    if (result.relevantReferenceUrls && result.relevantReferenceUrls.length > 0) {
      result.relevantReferenceUrls.forEach((url) => {
        try {
          const chunk = chunkMap.get(url);
          const title = chunk?.web?.title || url; // Fallback to URL if chunk not found
          const hostname = new URL(url).hostname.toLowerCase();
          
          // Filter out undesired or broken domains
          if (hostname.includes('scam-detector.com') || hostname.includes('appbrain.com') || hostname.includes('scamadviser.com')) {
            return;
          }

          let category: 'news' | 'official' | 'social' | 'other' = 'other';
          const lowerTitle = title.toLowerCase();
          
          if (hostname.includes('.gov') || hostname.includes('.nic') || hostname.includes('rbi.org') || lowerTitle.includes('advisory') || lowerTitle.includes('official')) {
            category = 'official';
          } else if (hostname.includes('news') || hostname.includes('times') || hostname.includes('post') || hostname.includes('journal') || hostname.includes('daily') || hostname.includes('reuters') || hostname.includes('bbc') || hostname.includes('ndtv') || hostname.includes('indiatoday')) {
            category = 'news';
          } else if (hostname.includes('reddit') || hostname.includes('twitter') || hostname.includes('x.com') || hostname.includes('facebook') || hostname.includes('quora') || hostname.includes('youtube') || hostname.includes('instagram') || hostname.includes('linkedin')) {
            category = 'social';
          }

          if (!references.some(r => r.url === url)) {
            references.push({
              title: title,
              url: url,
              category
            });
          }
        } catch (e) {
          // Skip invalid URLs
        }
      });
    }
    
    // Refine highlighted insights with better source info from grounding chunks if possible
    if (result.highlightedInsights && result.highlightedInsights.length > 0) {
      result.highlightedInsights = result.highlightedInsights.map(insight => {
        // Try to find the best matching chunk for this URL
        const chunk = chunkMap.get(insight.sourceUrl || "");
        
        // If no exact match, try to find a chunk that contains the URL or has a similar title
        let bestChunk = chunk;
        if (!bestChunk && insight.sourceUrl) {
          for (const [url, c] of chunkMap.entries()) {
            if (url.includes(insight.sourceUrl) || insight.sourceUrl.includes(url)) {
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
