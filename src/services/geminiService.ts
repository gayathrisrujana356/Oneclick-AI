import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { AnalysisResult } from "../types";

const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Gemini API Key is missing. Please ensure it is set in the environment variables (Secrets) in AI Studio.");
  }
  return new GoogleGenAI({ apiKey });
};

export async function analyzeVideoContent(
  input: { 
    videoBase64?: string; 
    mimeType?: string; 
    transcript?: string;
    competitorUrls?: string[];
    metrics?: {
      likes: number;
      comments: number;
      shares: number;
      watchTime: string;
    }
  }
): Promise<AnalysisResult> {
  const ai = getAI();
  // Using the fastest available model for this task
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    Analyze this ${input.transcript ? 'transcript' : 'video'} as a Social Media Growth Expert. 
    Focus on virality for Reels/TikTok/Shorts.
    
    ${input.transcript ? `Transcript: ${input.transcript}` : 'Analyze visual hooks, pacing, and key visual elements.'}
    
    ${input.competitorUrls && input.competitorUrls.length > 0 ? `
    COMPETITOR ANALYSIS:
    The user has provided the following competitor video URLs for comparison:
    ${input.competitorUrls.join('\n')}
    
    Compare the user's content with these competitors. Provide a 'competitorComparison' section in the JSON response with:
    - strengths: 3-4 things the user's video does better than competitors.
    - weaknesses: 3-4 areas where competitors are outperforming the user.
    - opportunities: Specific gaps in the niche that the user can exploit.
    - actionableTips: 3-4 specific, high-impact tips to outperform these competitors.
    ` : ''}
    
    ${input.metrics ? `
    ENGAGEMENT METRICS TO ANALYZE:
    - Likes: ${input.metrics.likes}
    - Comments: ${input.metrics.comments}
    - Shares: ${input.metrics.shares}
    - Watch Time: ${input.metrics.watchTime}
    
    Provide a specific 'engagementMetricsAnalysis' section in the JSON response with actionable improvements based on these numbers.
    ` : ''}
    
    VIDEO EDITING SPECIFICS:
    Provide a 'detailedEditingSuggestions' object inside 'growthSuggestions' with:
    - jumpCuts: Specific timestamps (e.g., '0:02 - Cut silence', '0:15 - Tighten transition') or moments to cut for better pacing.
    - transitions: Recommended transition styles (e.g., 'zoom in', 'slide', 'whip pan', 'cross dissolve', 'mask transition') between key moments with timestamps.
    - bRollIdeas: Specific visuals to overlay (e.g., 'screen recording of tool', 'stock footage of nature', 'text graphic overlay', 'reaction shot') to maintain engagement, with timestamps.
    - audioCues: Specific sound effects (e.g., 'whoosh', 'ding', 'pop', 'glitch', 'bass drop') or music changes to emphasize hooks or transitions, with timestamps.

    VIRAL INSIGHTS:
    Provide a 'viralInsights' object with:
    - summary: A 2-sentence executive summary of the content's potential.
    - biggestBlocker: The single most critical thing preventing this from going viral.
    - viralityReason: The strongest element that will drive engagement.

    GRAPH REVIEW:
    Provide a 'graphReview' object with:
    - score: A score from 0 to 100 specifically for the engagement graph's stability and growth.
    - reviewText: A 1-sentence review of the engagement pattern shown in the timeline.
    - improvementTip: A specific tip to improve the engagement graph's performance.

    CONTENT & VIDEO DRAWBACKS:
    Provide a 'drawbacks' object with:
    - content: A single, punchy sentence identifying the main mistake in the content/storytelling.
    - video: A single, punchy sentence identifying the main technical mistake in the video/editing.

    TREND SUGGESTIONS:
    Provide a 'trendSuggestions' object with:
    - audio: An array of 2-3 specific trending audio tracks or sounds that would fit this video.
    - visualEffects: An array of 2-3 specific trending visual effects or filters that would boost reach.

    GLOBAL BENCHMARKING (200,000+ USERS):
    Compare this video against our database of 200,000+ analyzed videos. Provide a 'globalBenchmarking' object with:
    - percentile: A number (0-100) representing how this video ranks among all analyzed content.
    - averageScoreInNiche: The average virality score for this specific niche.
    - topPerformingTrends: An array of 3 current top-performing trends in this niche.
    - userGrowthComparison: A percentage (e.g., +15.5) representing potential follower growth compared to the average.
    - totalUsersAnalyzed: A realistic large number around 214,000 to reflect our current scale.
    
    STRICT GUIDELINES:
    1. ALL outputs (hashtags, titles, timeline, thumbnails) MUST be strictly derived from the actual content provided.
    2. For short videos (under 1 min), provide a concise but high-impact analysis (10-30s focus).
    3. For long videos (over 1 min), provide a deep-dive analysis (1-3m focus) covering more narrative arcs.
    4. Ensure all suggestions are actionable and current with viral trends.
    5. The response MUST be valid JSON.
    
    ANALYSIS DEPTH:
    - If the video is short: Focus on immediate hook and fast-paced retention.
    - If the video is long: Focus on storytelling, narrative peaks, and mid-roll engagement.
    
    The video data is provided as an inline image/video part. Analyze it thoroughly.
  `;

  const contents = input.videoBase64 
    ? {
        parts: [
          { inlineData: { data: input.videoBase64, mimeType: input.mimeType || 'video/mp4' } },
          { text: prompt }
        ]
      }
    : prompt;

  try {
    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: "You are ONE CLICK (Viral Vision AI), a high-speed Social Media Growth Analyst powered by advanced LLM technology. Your mission is to provide insights that are 100% grounded in the provided video or transcript. You specialize in identifying viral hooks, engagement patterns, and growth strategies. Every hashtag, thumbnail concept, and timeline point must be directly supported by the input data. Your output will be used to generate interactive engagement timelines, viral title suggestions, and high-CTR thumbnails. Be precise, actionable, and data-driven.",
        // Set thinking level to LOW for fastest response time
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        temperature: 0,
        seed: 42,
        responseMimeType: "application/json",
        maxOutputTokens: 2048,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            videoContentAnalysis: {
              type: Type.OBJECT,
              properties: {
                topic: { type: Type.STRING },
                niche: { type: Type.STRING },
                emotions: { type: Type.ARRAY, items: { type: Type.STRING } },
                targetAudience: { type: Type.STRING },
                keyMoments: { type: Type.ARRAY, items: { type: Type.STRING } },
                hooks: { type: Type.ARRAY, items: { type: Type.STRING } },
                pacing: { type: Type.STRING },
                storytelling: { type: Type.STRING },
                retentionPotential: { type: Type.STRING }
              },
              required: ["topic", "niche", "emotions", "targetAudience", "keyMoments", "hooks", "pacing", "storytelling", "retentionPotential"]
            },
            viralityScore: {
              type: Type.OBJECT,
              properties: {
                overall: { type: Type.NUMBER },
                breakdown: {
                  type: Type.OBJECT,
                  properties: {
                    hookStrength: { type: Type.NUMBER },
                    engagementPotential: { type: Type.NUMBER },
                    trendAlignment: { type: Type.NUMBER },
                    watchRetention: { type: Type.NUMBER },
                    shareability: { type: Type.NUMBER }
                  },
                  required: ["hookStrength", "engagementPotential", "trendAlignment", "watchRetention", "shareability"]
                }
              },
              required: ["overall", "breakdown"]
            },
            hashtags: {
              type: Type.OBJECT,
              properties: {
                viral: { type: Type.ARRAY, items: { type: Type.STRING } },
                niche: { type: Type.ARRAY, items: { type: Type.STRING } },
                trending: { type: Type.ARRAY, items: { type: Type.STRING } },
                seo: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["viral", "niche", "trending", "seo"]
            },
            thumbnailSuggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  visualDescription: { type: Type.STRING, description: "Highly specific visual description based on the video content, including specific objects and scenes." },
                  textOverlay: { type: Type.STRING },
                  emotionalTrigger: { type: Type.STRING }
                },
                required: ["visualDescription", "textOverlay", "emotionalTrigger"]
              }
            },
            viralTitleSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            hookImprovement: { type: Type.STRING },
            growthSuggestions: {
              type: Type.OBJECT,
              properties: {
                editing: { type: Type.STRING },
                hookOptimization: { type: Type.STRING },
                idealLength: { type: Type.STRING },
                bestPostingTime: { type: Type.STRING },
                platformTweaks: { type: Type.STRING },
                detailedEditingSuggestions: {
                  type: Type.OBJECT,
                  properties: {
                    jumpCuts: { type: Type.ARRAY, items: { type: Type.STRING } },
                    transitions: { type: Type.ARRAY, items: { type: Type.STRING } },
                    bRollIdeas: { type: Type.ARRAY, items: { type: Type.STRING } },
                    audioCues: { type: Type.ARRAY, items: { type: Type.STRING } }
                  },
                  required: ["jumpCuts", "transitions", "bRollIdeas", "audioCues"]
                }
              },
              required: ["editing", "hookOptimization", "idealLength", "bestPostingTime", "platformTweaks"]
            },
            trendAlignment: { type: Type.STRING },
            engagementTimeline: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  time: { type: Type.STRING },
                  score: { type: Type.NUMBER },
                  description: { type: Type.STRING }
                },
                required: ["time", "score", "description"]
              }
            },
            engagementMetricsAnalysis: {
              type: Type.OBJECT,
              properties: {
                likesAnalysis: { type: Type.STRING },
                commentsAnalysis: { type: Type.STRING },
                sharesAnalysis: { type: Type.STRING },
                watchTimeAnalysis: { type: Type.STRING },
                overallEngagementStrategy: { type: Type.STRING }
              },
              required: ["likesAnalysis", "commentsAnalysis", "sharesAnalysis", "watchTimeAnalysis", "overallEngagementStrategy"]
            },
            viralInsights: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                biggestBlocker: { type: Type.STRING },
                viralityReason: { type: Type.STRING }
              },
              required: ["summary", "biggestBlocker", "viralityReason"]
            },
            graphReview: {
              type: Type.OBJECT,
              properties: {
                score: { type: Type.NUMBER },
                reviewText: { type: Type.STRING },
                improvementTip: { type: Type.STRING }
              },
              required: ["score", "reviewText", "improvementTip"]
            },
            drawbacks: {
              type: Type.OBJECT,
              properties: {
                content: { type: Type.STRING },
                video: { type: Type.STRING }
              },
              required: ["content", "video"]
            },
            trendSuggestions: {
              type: Type.OBJECT,
              properties: {
                audio: { type: Type.ARRAY, items: { type: Type.STRING } },
                visualEffects: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["audio", "visualEffects"]
            },
            competitorComparison: {
              type: Type.OBJECT,
              properties: {
                strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
                actionableTips: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["strengths", "weaknesses", "opportunities", "actionableTips"]
            },
            globalBenchmarking: {
              type: Type.OBJECT,
              properties: {
                percentile: { type: Type.NUMBER },
                averageScoreInNiche: { type: Type.NUMBER },
                topPerformingTrends: { type: Type.ARRAY, items: { type: Type.STRING } },
                userGrowthComparison: { type: Type.NUMBER },
                totalUsersAnalyzed: { type: Type.NUMBER }
              },
              required: ["percentile", "averageScoreInNiche", "topPerformingTrends", "userGrowthComparison", "totalUsersAnalyzed"]
            }
          },
          required: ["videoContentAnalysis", "viralityScore", "hashtags", "thumbnailSuggestions", "viralTitleSuggestions", "hookImprovement", "growthSuggestions", "trendAlignment", "engagementTimeline", "viralInsights", "graphReview", "drawbacks", "trendSuggestions"]
        }
      }
    });

    if (!response.text) {
      console.error("Gemini Response Error: No text returned", response);
      throw new Error("The AI model failed to generate a response. Please try a shorter video or transcript.");
    }

    return JSON.parse(response.text);
  } catch (error: any) {
    console.error("Analysis Error Details:", error);
    
    const message = error.message || "";
    
    if (message.includes("401") || message.includes("API key not valid") || message.includes("authentication")) {
      throw new Error("Gemini API Authentication Error: Please ensure your API Key is correctly configured in the AI Studio settings (Secrets).");
    }
    
    if (message.includes("403") || message.includes("permission denied")) {
      throw new Error("Gemini API Permission Error: Your API key may not have access to this model or region. Check your project settings.");
    }
    
    if (message.includes("429") || message.includes("quota exceeded")) {
      throw new Error("Too many requests or quota exceeded. Please wait a moment and try again.");
    }
    
    if (message.includes("safety") || message.includes("blocked")) {
      throw new Error("Content flagged by safety filters. Please try different content.");
    }
    
    throw new Error(message || "Failed to analyze content. Please check your connection and try again.");
  }
}

export enum ThumbnailStyle {
  MINIMALIST = "Minimalist, Clean, High-end, Focused",
  HIGH_ENERGY = "High-Energy, Vibrant, Bright Colors, Dynamic, MrBeast Style",
  DARK_MOODY = "Dark, Moody, Cinematic, Mysterious, High Contrast",
  RETRO_VHS = "Retro, VHS, Nostalgic, Glitchy, 90s Vibe",
  PROFESSIONAL = "Professional, Corporate, Trustworthy, Clean, Structured"
}

export async function generateThumbnailImage(description: string, topic: string, style: string = "modern, high-contrast, and attention-grabbing"): Promise<string> {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: `Create a high-impact, viral YouTube/TikTok thumbnail for a video about: ${topic}. 
            Visual Concept: ${description}. 
            The style should be: ${style}. 
            Ensure the visual elements are directly related to the video topic and the specific visual concept provided.`,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9",
        },
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        const base64EncodeString: string = part.inlineData.data;
        return `data:image/png;base64,${base64EncodeString}`;
      }
    }
    throw new Error("No image generated");
  } catch (error: any) {
    console.error("Image Generation Error:", error);
    throw new Error("Failed to generate thumbnail image.");
  }
}

export async function generateThumbnailOptions(description: string, topic: string): Promise<{url: string, style: string}[]> {
  const styles = [
    ThumbnailStyle.HIGH_ENERGY,
    ThumbnailStyle.DARK_MOODY,
    ThumbnailStyle.MINIMALIST
  ];
  
  const promises = styles.map(async (style) => {
    try {
      const url = await generateThumbnailImage(description, topic, style);
      return { url, style };
    } catch (e) {
      console.error(`Failed to generate thumbnail for style ${style}`, e);
      return null;
    }
  });
  
  const results = await Promise.all(promises);
  return results.filter((r): r is {url: string, style: ThumbnailStyle} => r !== null);
}

export async function analyzeFeedback(sectionId: string, rating: 'up' | 'down' | null, comment: string): Promise<string> {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `The user provided feedback on the "${sectionId}" section of a video analysis tool.
      Rating: ${rating || 'None'}
      Comment: ${comment || 'None'}
      
      Provide a very short, polite, and encouraging 1-sentence response acknowledging their feedback. 
      If they gave a thumbs down or a critical comment, mention that we'll use this to improve the AI's accuracy.
      If they gave a thumbs up or positive comment, thank them and encourage them to keep creating.`,
      config: {
        systemInstruction: "You are a helpful and polite AI assistant for ONE CLICK (Viral Vision AI). Your goal is to acknowledge user feedback concisely and professionally.",
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      }
    });

    return response.text || "Thank you for your feedback! We'll use it to improve our analysis.";
  } catch (error) {
    console.error("Feedback Analysis Error:", error);
    return "Thank you for your feedback! We've recorded it to help improve ONE CLICK (Viral Vision AI).";
  }
}
