import { Functions, httpsCallable } from 'firebase/functions';
import type { ProcessedEmail, EmailAnalysisResult } from '../types';

export class EmailAnalysis {
  private functions: Functions;

  constructor(functions: Functions) {
    this.functions = functions;
  }

  async analyzeEmail(email: ProcessedEmail): Promise<EmailAnalysisResult> {
    try {
      const analyzeEmailFn = httpsCallable(this.functions, 'email-analyze');
      const result = await analyzeEmailFn(email);
      return result.data as EmailAnalysisResult;
    } catch (error) {
      console.error('Error analyzing email:', error);
      throw error;
    }
  }

  async batchAnalyze(emails: ProcessedEmail[]): Promise<EmailAnalysisResult[]> {
    try {
      const batchAnalyzeFn = httpsCallable(this.functions, 'email-batchAnalyze');
      const result = await batchAnalyzeFn({ emails });
      return result.data as EmailAnalysisResult[];
    } catch (error) {
      console.error('Error in batch analysis:', error);
      throw error;
    }
  }
} 