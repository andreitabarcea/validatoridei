export type CriterionVerdict = 'favorable' | 'caution' | 'risk';

export type OverallVerdict = 'strong' | 'conditional' | 'risky';

export type MarketScope = 'local_ro' | 'global' | 'mixed';

export type BusinessFocus = 'b2b' | 'b2c_niche' | 'any';

export type CriterionKey =
  | 'internationalCompetitors'
  | 'localCompetitors'
  | 'realProblem'
  | 'differentiation'
  | 'longTermVsTrend'
  | 'resources'
  | 'skillsMatch'
  | 'nicheAudience'
  | 'isB2B'
  | 'localProblemTarget'
  | 'whoPaysAndHowMuch'
  | 'canReachCustomers';

export interface CriterionEvaluation {
  verdict: CriterionVerdict;
  shortAnswer: string;
  analysis: string;
  keyTakeaway: string;
}

export type CriteriaMap = Record<CriterionKey, CriterionEvaluation>;

export interface CompetitorSource {
  title: string;
  uri: string;
}

export interface LiveCompetitorResearch {
  summary: string;
  internationalFindings: string;
  localFindings: string;
  sources: CompetitorSource[];
  researchedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface BusinessIdeaDossier {
  id: string;
  title: string;
  tagline: string;
  category: string;
  overallVerdict: OverallVerdict;
  executiveSummary: string;
  isB2BLabel: string;
  marketLabel: string;
  nicheLabel: string;
  estimatedPriceRange: string;
  firstValidationSteps: string[];
  blindSpots: string[];
  pivotSuggestions: string[];
  criteria: CriteriaMap;
  liveResearch?: LiveCompetitorResearch;
  userNotes?: string;
  chatHistory?: ChatMessage[];
  createdAt: string;
  source: 'generated' | 'evaluated' | 'example';
}

export interface FounderProfile {
  skills: string[];
  customSkills: string;
  availableBudget: 'under_500' | '500_2000' | '2000_10000' | 'over_10000';
  weeklyHours: 'under_10' | '10_20' | '20_40' | 'full_time';
  teamSetup: 'solo' | 'co_founder' | 'small_team';
  primaryMarket: string;
  maintenanceCapacity: string;
  notes: string;
}

export interface GenerateIdeasRequest {
  domainPrompt: string;
  marketScope: MarketScope;
  businessFocus: BusinessFocus;
  constraints: string;
  profile: FounderProfile;
}

export interface EvaluateIdeaRequest {
  ideaDescription: string;
  targetAudience: string;
  profile: FounderProfile;
}
