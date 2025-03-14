import { LanguageServiceClient } from '@google-cloud/language';
import { OpenAI } from 'openai';

interface TextAnalysisResult {
  sentiment: string;
  topics: string[];
  entities: Array<{ name: string; type: string }>;
}

export class TextAnalysisService {
  private languageClient: LanguageServiceClient;
  private openai: OpenAI;

  constructor(languageClient: LanguageServiceClient) {
    this.languageClient = languageClient;
    this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  async analyzeText(content: string): Promise<TextAnalysisResult> {
    try {
      const [
        entities,
        topics,
        sentiment
      ] = await Promise.all([
        this.extractEntities(content),
        this.extractTopics(content),
        this.analyzeSentiment(content)
      ]);

      return {
        sentiment,
        topics,
        entities
      };
    } catch (error) {
      console.error('Text analysis error:', error);
      throw error;
    }
  }

  private async extractEntities(content: string): Promise<Array<{ name: string; type: string }>> {
    try {
      const [result] = await this.languageClient.analyzeEntities({
        document: {
          content,
          type: 'PLAIN_TEXT' as const
        }
      });

      return (result.entities || []).map(entity => ({
        name: entity.name || '',
        type: String(entity.type || 'OTHER')
      }));
    } catch (error) {
      console.error('Entity extraction error:', error);
      return [];
    }
  }

  private async extractTopics(content: string): Promise<string[]> {
    try {
      const response = await this.openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "Extract the main topics from the following text. Return them as a comma-separated list."
          },
          {
            role: "user",
            content
          }
        ],
        temperature: 0.3,
        max_tokens: 100
      });

      const topicsText = response.choices[0]?.message?.content || '';
      return topicsText
        .split(',')
        .map(topic => topic.trim())
        .filter(topic => topic.length > 0);
    } catch (error) {
      console.error('Topic extraction error:', error);
      return [];
    }
  }

  private async analyzeSentiment(content: string): Promise<string> {
    try {
      const [result] = await this.languageClient.analyzeSentiment({
        document: {
          content,
          type: 'PLAIN_TEXT' as const
        }
      });

      const score = result.documentSentiment?.score || 0;

      if (score > 0.25) {
        return 'positive';
      } else if (score < -0.25) {
        return 'negative';
      } else {
        return 'neutral';
      }
    } catch (error) {
      console.error('Sentiment analysis error:', error);
      return 'neutral';
    }
  }
} 