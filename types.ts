
export type UserRole = 'brand' | 'creator' | null;
export type MatchStatus = 'New' | 'Applied' | 'In Discussion' | 'Completed';
export type AppView = 'dashboard' | 'messages' | 'growth';

export interface BrandProfile {
  name: string;
  industry: string;
  values: string;
  targetAudience: string;
  platforms: string[];
  contentFormat: string;
  campaignGoals: string;
  budgetRange: string;
  timeline: string;
  creatorPreferences: string;
}

export interface CreatorProfile {
  name: string;
  niche: string;
  contentStyle: string;
  platforms: string[];
  followers: string;
  engagement: string;
  audienceDemographics: string;
  collaborationPreferences: string;
  budgetExpectations: string;
  targetBrands: string;
}

export interface MatchResult {
  id: string;
  name: string;
  relevanceScore: number;
  reasoning: string;
  strategicTip: string;
  highlights: string[];
  avatar?: string;
  platforms: string[];
  status: MatchStatus;
  estimatedReach?: string;
}

export interface GlobalAIInsight {
  summary: string;
  trendingFactor: string;
  marketFitScore: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface Conversation {
  id: string;
  participantName: string;
  lastMessage: string;
  timestamp: Date;
  unread: boolean;
  avatarInitial: string;
  messages: ChatMessage[];
}

export interface MarketTrend {
  title: string;
  impact: 'High' | 'Medium' | 'Low';
  description: string;
  tag: string;
}

export interface GrowthStrategy {
  title: string;
  steps: string[];
  timeline: string;
}

export interface BenchmarkData {
  metric: string;
  yourValue: number;
  marketAverage: number;
}
