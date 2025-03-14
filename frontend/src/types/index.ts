export interface ProcessedEmail {
  content: string;
  metadata: EmailMetadata;
}

export interface EmailMetadata {
  id: string;
  subject?: string;
  from?: string;
  to?: string[];
  cc?: string[];
  date?: string;
  threadId?: string;
  labels?: string[];
}

export interface EmailAnalysisResult {
  emailId: string;
  userId: string;
  timestamp: any; // FirebaseFirestore.FieldValue
  entities: Entity[];
  topics: string[];
  sentiment: SentimentResult;
  actionItems: string[];
  metadata: EmailMetadata;
}

export interface Entity {
  name: string;
  type: string;
  salience: number;
  metadata: Record<string, any>;
}

export interface SentimentResult {
  score: number;
  magnitude: number;
} 