export interface RepoMetadata {
  owner: string;
  repo: string;
  fullName: string;
  description: string | null;
  stars: number;
  forks: number;
  openIssues: number;
  primaryLanguage: string | null;
  license: string | null;
  defaultBranch: string;
  createdAt: string;
  updatedAt: string;
  pushedAt: string;
  homepage: string | null;
  topics: string[];
  isArchived: boolean;
  avatarUrl: string;
  htmlUrl: string;
}

export interface AnalysisSummary {
  oneLiner: string;
  oneLinerOriginal?: string;
  whatItIs: string;
  whatItIsOriginal?: string;
  problemsSolved: string[];
  targetAudience: string[];
  keyFeatures: string[];
  techStack: {
    languages: string[];
    frameworks: string[];
    tools: string[];
  };
  quickStartSnippet: string | null;
  architectureNotes: string | null;
  readinessVerdict: {
    status: "active" | "experimental" | "mature" | "archived";
    reason: string;
  };
  engine: "heuristic" | "ai-enhanced";
  hasTranslation: boolean;
}

export interface AnalyzeResponse {
  success: boolean;
  metadata?: RepoMetadata;
  summary?: AnalysisSummary;
  rawReadmeSnippet?: string;
  error?: string;
}
