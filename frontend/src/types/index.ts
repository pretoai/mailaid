// Email types
export interface EmailHeader {
  name: string;
  value: string;
}

export interface EmailMetadata {
  id: string;
  threadId: string;
  headers: EmailHeader[];
  snippet: string;
}

export interface ProcessedEmail {
  content: string;
  metadata: EmailMetadata;
}

// Analysis types
export interface EmailSentiment {
  score: number;
  magnitude: number;
}

export interface EmailEntity {
  name: string;
  type: string;
}

export interface EmailAnalysisResult {
  topics: string[];
  sentiment: EmailSentiment;
  actionItems: string[];
  entities: EmailEntity[];
} 