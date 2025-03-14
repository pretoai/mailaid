import { LanguageServiceClient } from '@google-cloud/language';
import { Entity } from '../types';
import { OpenAI } from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function extractEntities(
  content: string,
  languageClient: LanguageServiceClient
): Promise<Entity[]> {
  try {
    const [result] = await languageClient.analyzeEntities({
      document: {
        content,
        type: 'PLAIN_TEXT',
      },
    });

    return (result.entities || []).map(entity => ({
      name: entity.name || '',
      type: entity.type || '',
      salience: entity.salience || 0,
      metadata: entity.metadata || {},
    }));
  } catch (error) {
    console.error('Entity extraction error:', error);
    return [];
  }
}

export async function extractTopics(content: string): Promise<string[]> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "Extract the main topics or themes from the following email content. Return them as a concise list of keywords or short phrases."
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
      .split('\n')
      .filter(topic => topic.trim().length > 0)
      .map(topic => topic.replace(/^[-*]\s*/, '').trim());
  } catch (error) {
    console.error('Topic extraction error:', error);
    return [];
  }
} 