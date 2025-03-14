import { onCall } from 'firebase-functions/v2/https';
import { db } from '../firebase';
import { getRuntimeOptions } from '../config';
import { analyzeEmailContent } from '../utils/analytics';

interface EmailAnalysisRequest {
  emailContent: string;
  userId: string;
}

interface BatchAnalysisRequest {
  emails: string[];
  userId: string;
}

export const emailAnalysisFunctions = {
  analyzeEmail: onCall<EmailAnalysisRequest>(getRuntimeOptions('emailAnalysis'), async (request) => {
    const { emailContent, userId } = request.data;
    
    if (!emailContent || !userId) {
      throw new Error('Missing required parameters: emailContent or userId');
    }

    const analysis = await analyzeEmailContent(emailContent);
    
    // Store the analysis result
    await db.collection('emailAnalysis').add({
      userId,
      emailContent,
      analysis,
      timestamp: new Date()
    });

    return analysis;
  }),

  batchAnalyze: onCall<BatchAnalysisRequest>(getRuntimeOptions('batchAnalysis'), async (request) => {
    const { emails, userId } = request.data;
    
    if (!Array.isArray(emails) || !userId) {
      throw new Error('Missing required parameters: emails array or userId');
    }

    const results = await Promise.all(
      emails.map(email => analyzeEmailContent(email))
    );

    // Store batch analysis results
    await Promise.all(
      results.map((analysis, index) => 
        db.collection('emailAnalysis').add({
          userId,
          emailContent: emails[index],
          analysis,
          timestamp: new Date()
        })
      )
    );

    return results;
  })
}; 