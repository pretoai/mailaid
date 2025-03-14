"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TextAnalysisService = void 0;
const openai_1 = require("openai");
class TextAnalysisService {
    constructor(languageClient) {
        this.languageClient = languageClient;
        this.openai = new openai_1.OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    }
    async analyzeText(content) {
        try {
            const [entities, topics, sentiment] = await Promise.all([
                this.extractEntities(content),
                this.extractTopics(content),
                this.analyzeSentiment(content)
            ]);
            return {
                sentiment,
                topics,
                entities
            };
        }
        catch (error) {
            console.error('Text analysis error:', error);
            throw error;
        }
    }
    async extractEntities(content) {
        try {
            const [result] = await this.languageClient.analyzeEntities({
                document: {
                    content,
                    type: 'PLAIN_TEXT'
                }
            });
            return (result.entities || []).map(entity => ({
                name: entity.name || '',
                type: String(entity.type || 'OTHER')
            }));
        }
        catch (error) {
            console.error('Entity extraction error:', error);
            return [];
        }
    }
    async extractTopics(content) {
        var _a, _b;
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
            const topicsText = ((_b = (_a = response.choices[0]) === null || _a === void 0 ? void 0 : _a.message) === null || _b === void 0 ? void 0 : _b.content) || '';
            return topicsText
                .split(',')
                .map(topic => topic.trim())
                .filter(topic => topic.length > 0);
        }
        catch (error) {
            console.error('Topic extraction error:', error);
            return [];
        }
    }
    async analyzeSentiment(content) {
        var _a;
        try {
            const [result] = await this.languageClient.analyzeSentiment({
                document: {
                    content,
                    type: 'PLAIN_TEXT'
                }
            });
            const score = ((_a = result.documentSentiment) === null || _a === void 0 ? void 0 : _a.score) || 0;
            if (score > 0.25) {
                return 'positive';
            }
            else if (score < -0.25) {
                return 'negative';
            }
            else {
                return 'neutral';
            }
        }
        catch (error) {
            console.error('Sentiment analysis error:', error);
            return 'neutral';
        }
    }
}
exports.TextAnalysisService = TextAnalysisService;
//# sourceMappingURL=textAnalysis.js.map