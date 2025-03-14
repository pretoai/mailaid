import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { LanguageServiceClient, protos } from '@google-cloud/language';
import { OpenAI } from 'openai';
import { extractEntities, extractTopics } from '../utils/textAnalysis';
import { EmailAnalysisResult, ProcessedEmail } from '../types';

const language = new LanguageServiceClient();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export const emailAnalysis = {
  // Analyze new email
  analyzeNewEmail: functions.https.onCall(async (data: ProcessedEmail, context: functions.https.CallableContext) => {
    if (!context.auth) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'Authentication required'
      );
    }

    try {
      const { content, metadata } = data;
      
      // Perform parallel analysis
      const [
        entityAnalysis,
        topicAnalysis,
        sentimentAnalysis,
        actionItems
      ] = await Promise.all([
        extractEntities(content, language),
        extractTopics(content),
        analyzeSentiment(content),
        extractActionItems(content)
      ]);

      const analysisResult: EmailAnalysisResult = {
        emailId: metadata.id,
        userId: context.auth.uid,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        entities: entityAnalysis,
        topics: topicAnalysis,
        sentiment: sentimentAnalysis,
        actionItems: actionItems,
        metadata: metadata
      };

      // Store analysis results
      await admin.firestore()
        .collection('emailAnalysis')
        .doc(metadata.id)
        .set(analysisResult);

      return analysisResult;
    } catch (error) {
      console.error('Email analysis error:', error);
      throw new functions.https.HttpsError(
        'internal',
        'Error analyzing email'
      );
    }
  }),

  // Batch analyze emails
  batchAnalyze: functions.https.onCall(async (data: { emails: ProcessedEmail[] }, context: functions.https.CallableContext) => {
    if (!context.auth) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'Authentication required'
      );
    }

    try {
      const analysisPromises = data.emails.map(email => 
        emailAnalysis.analyzeNewEmail(email, context)
      );

      return await Promise.all(analysisPromises);
    } catch (error) {
      console.error('Batch analysis error:', error);
      throw new functions.https.HttpsError(
        'internal',
        'Error in batch analysis'
      );
    }
  }),

  // Update existing analysis
  updateAnalysis: functions.firestore
    .document('emails/{emailId}')
    .onWrite(async (change: functions.Change<functions.firestore.DocumentSnapshot>, context: functions.EventContext) => {
      const newData = change.after.data();
      const oldData = change.before.data();

      // Skip if content hasn't changed
      if (newData?.content === oldData?.content) {
        return null;
      }

      try {
        const analysisResult = await emailAnalysis.analyzeNewEmail({
          content: newData?.content || '',
          metadata: {
            id: context.params.emailId,
            ...newData?.metadata
          }
        }, { auth: { uid: newData?.userId } } as functions.https.CallableContext);

        return analysisResult;
      } catch (error) {
        console.error('Analysis update error:', error);
        return null;
      }
    })
};

// Helper function for sentiment analysis
async function analyzeSentiment(content: string): Promise<{ score: number; magnitude: number }> {
  try {
    const [result] = await language.analyzeSentiment({
      document: {
        content,
        type: 'PLAIN_TEXT' as const
      }
    });

    return {
      score: result.documentSentiment?.score || 0,
      magnitude: result.documentSentiment?.magnitude || 0
    };
  } catch (error) {
    console.error('Sentiment analysis error:', error);
    return { score: 0, magnitude: 0 };
  }
}

// Helper function for action item extraction using OpenAI
async function extractActionItems(content: string): Promise<string[]> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "Extract action items and tasks from the following email content. Return them as a concise list."
        },
        {
          role: "user",
          content
        }
      ],
      temperature: 0.3,
      max_tokens: 150
    });

    const actionItemsText = response.choices[0]?.message?.content || '';
    return actionItemsText
      .split('\n')
      .filter((item: string) => item.trim().length > 0)
      .map((item: string) => item.replace(/^[-*]\s*/, '').trim());
  } catch (error) {
    console.error('Action item extraction error:', error);
    return [];
  }
} 