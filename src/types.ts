export interface AnalysisResult {
  videoContentAnalysis: {
    topic: string;
    niche: string;
    emotions: string[];
    targetAudience: string;
    keyMoments: string[];
    hooks: string[];
    pacing: string;
    storytelling: string;
    retentionPotential: string;
  };
  viralityScore: {
    overall: number;
    breakdown: {
      hookStrength: number;
      engagementPotential: number;
      trendAlignment: number;
      watchRetention: number;
      shareability: number;
    };
  };
  hashtags: {
    viral: string[];
    niche: string[];
    trending: string[];
    seo: string[];
  };
  thumbnailSuggestions: {
    visualDescription: string;
    textOverlay: string;
    emotionalTrigger: string;
  }[];
  viralTitleSuggestions: string[];
  hookImprovement: string;
  growthSuggestions: {
    editing: string;
    hookOptimization: string;
    idealLength: string;
    bestPostingTime: string;
    platformTweaks: string;
    detailedEditingSuggestions?: {
      jumpCuts: string[];
      transitions: string[];
      bRollIdeas: string[];
      audioCues: string[];
    };
  };
  trendAlignment: string;
  engagementTimeline: {
    time: string;
    score: number;
    description: string;
  }[];
  engagementMetricsAnalysis?: {
    likesAnalysis: string;
    commentsAnalysis: string;
    sharesAnalysis: string;
    watchTimeAnalysis: string;
    overallEngagementStrategy: string;
  };
  viralInsights?: {
    summary: string;
    biggestBlocker: string;
    viralityReason: string;
  };
  graphReview?: {
    score: number;
    reviewText: string;
    improvementTip: string;
  };
  drawbacks?: {
    content: string;
    video: string;
  };
  trendSuggestions?: {
    audio: string[];
    visualEffects: string[];
  };
  competitorComparison?: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    actionableTips: string[];
  };
  globalBenchmarking?: {
    percentile: number;
    averageScoreInNiche: number;
    topPerformingTrends: string[];
    userGrowthComparison: number; // percentage
    totalUsersAnalyzed: number;
  };
}

export interface SavedAnalysis {
  id: string;
  userId: string;
  createdAt: string;
  videoTopic: string;
  result: AnalysisResult;
  competitorUrls?: string[];
  isPublic: boolean;
  selectedThumbnails?: Record<number, string>;
}
