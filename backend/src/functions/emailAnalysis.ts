import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { LanguageServiceClient } from '@google-cloud/language';
import { handleError } from '../utils/errorHandling';
import { getRuntimeOptions } from '../config';
import { RateLimitService } from '../utils/rateLimit';
import { TextAnalysisService } from '../utils/textAnalysis';

interface ProcessedEmail {
  content: string;
  metadata: {
    id: string;
    subject: string;
    from: string;
    to: string[];
    date: string;
  };
}

interface EmailAnalysisResult {
  emailId: string;
  userId: string;
  content: string;
  metadata: {
    subject: string;
    from: string;
    to: string[];
    date: string;
  };
  analysis: {
    sentiment: string;
    topics: string[];
    entities: Array<{ name: string; type: string }>;
  };
  createdAt: FirebaseFirestore.Timestamp;
}

const languageClient = new LanguageServiceClient();
const rateLimitService = new RateLimitService();
const textAnalysisService = new TextAnalysisService(languageClient);

export const emailAnalysis = {
  // Analyze new email
  analyzeNewEmail: functions
    .runWith(getRuntimeOptions('emailAnalysis'))
    .https.onCall(async (data: ProcessedEmail, context) => {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          'unauthenticated',
          'Authentication required'
        );
      }

      try {
        // Check rate limit
        const isLimited = await rateLimitService.checkRateLimit(
          context.auth.uid,
          'emailAnalysis'
        );

        if (isLimited) {
          throw new functions.https.HttpsError(
            'resource-exhausted',
            'Rate limit exceeded'
          );
        }

        // Validate input
        if (!data.content || !data.metadata?.id) {
          throw new functions.https.HttpsError(
            'invalid-argument',
            'Invalid email data'
          );
        }

        // Analyze text
        const analysis = await textAnalysisService.analyzeText(data.content);

        // Store results
        const result: EmailAnalysisResult = {
          emailId: data.metadata.id,
          userId: context.auth.uid,
          content: data.content,
          metadata: data.metadata,
          analysis: {
            sentiment: analysis.sentiment,
            topics: analysis.topics,
            entities: analysis.entities
          },
          createdAt: admin.firestore.Timestamp.now()
        };

        await admin
          .firestore()
          .collection('emailAnalysis')
          .doc(data.metadata.id)
          .set(result);

        return result;
      } catch (error) {
        throw handleError(error as Error);
      }
    }),

  // Batch analyze emails
  batchAnalyze: functions
    .runWith(getRuntimeOptions('batchAnalysis'))
    .https.onCall(async (data: { emails: ProcessedEmail[] }, context) => {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          'unauthenticated',
          'Authentication required'
        );
      }

      try {
        if (!Array.isArray(data.emails) || data.emails.length === 0) {
          throw new functions.https.HttpsError(
            'invalid-argument',
            'Invalid input'
          );
        }

        const results: EmailAnalysisResult[] = [];
        const batch = admin.firestore().batch();

        for (const email of data.emails) {
          const analysis = await textAnalysisService.analyzeText(email.content);

          const result: EmailAnalysisResult = {
            emailId: email.metadata.id,
            userId: context.auth.uid,
            content: email.content,
            metadata: email.metadata,
            analysis: {
              sentiment: analysis.sentiment,
              topics: analysis.topics,
              entities: analysis.entities
            },
            createdAt: admin.firestore.Timestamp.now()
          };

          const docRef = admin
            .firestore()
            .collection('emailAnalysis')
            .doc(email.metadata.id);

          batch.set(docRef, result);
          results.push(result);
        }

        await batch.commit();
        return results;
      } catch (error) {
        throw handleError(error as Error);
      }
    }),

  // Get rate limit status
  getRateLimit: functions
    .runWith(getRuntimeOptions('default'))
    .https.onCall(async (data, context) => {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          'unauthenticated',
          'Authentication required'
        );
      }

      try {
        return await rateLimitService.getRateLimitStatus(
          context.auth.uid,
          'emailAnalysis'
        );
      } catch (error) {
        throw handleError(error as Error);
      }
    })
}; 