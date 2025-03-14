"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TextAnalysisService = void 0;
const vertexai_1 = require("@google-cloud/vertexai");
class TextAnalysisService {
    constructor() {
        this.location = 'us-central1';
        this.model = 'text-bison@002';
        this.vertexai = new vertexai_1.VertexAI({
            project: process.env.MAILAID_PROJECT_ID || '',
            location: this.location
        });
    }
    async analyzeText(content) {
        try {
            const [entities, topics, sentiment, summary, actionItems, keyPhrases] = await Promise.all([
                this.extractEntities(content),
                this.extractTopics(content),
                this.analyzeSentiment(content),
                this.generateSummary(content),
                this.extractActionItems(content),
                this.extractKeyPhrases(content)
            ]);
            return {
                sentiment,
                topics,
                entities,
                summary,
                actionItems,
                keyPhrases
            };
        }
        catch (error) {
            console.error('Text analysis error:', error);
            throw error;
        }
    }
    async extractEntities(content) {
        var _a, _b, _c, _d, _e;
        try {
            const prompt = `Analyze the following text and extract named entities with detailed information.
Return a JSON array of entities with their types, confidence scores, and additional metadata.

Text: ${content}

Instructions:
- Identify people, organizations, locations, events, products, and other important entities
- Include confidence scores (0-1) for each entity
- Add relevant metadata like roles or contextual information
- Ensure high precision over recall

Response format:
{
  "entities": [
    {
      "name": "John Smith",
      "type": "PERSON",
      "confidence": 0.95,
      "metadata": {
        "role": "CEO",
        "context": "mentioned as project leader"
      }
    }
  ]
}`;
            const model = this.vertexai.preview.getGenerativeModel({
                model: this.model
            });
            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = (_e = (_d = (_c = (_b = (_a = response.candidates) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.content) === null || _c === void 0 ? void 0 : _c.parts) === null || _d === void 0 ? void 0 : _d[0]) === null || _e === void 0 ? void 0 : _e.text;
            if (!text) {
                throw new Error('Invalid response from Vertex AI');
            }
            const parsed = JSON.parse(text);
            return parsed.entities || [];
        }
        catch (error) {
            console.error('Entity extraction error:', error);
            return [];
        }
    }
    async extractTopics(content) {
        var _a, _b, _c, _d, _e;
        try {
            const prompt = `Analyze the following text and identify the main topics with hierarchical structure.
Return a JSON array of topics with relevance scores and subtopics where applicable.

Text: ${content}

Instructions:
- Identify 3-5 main topics
- Include relevance scores (0-1) for each topic
- Add relevant subtopics where appropriate
- Focus on key themes and concepts

Response format:
{
  "topics": [
    {
      "name": "Project Management",
      "relevance": 0.9,
      "subtopics": ["Timeline", "Resource Allocation", "Risk Assessment"]
    }
  ]
}`;
            const model = this.vertexai.preview.getGenerativeModel({
                model: this.model
            });
            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = (_e = (_d = (_c = (_b = (_a = response.candidates) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.content) === null || _c === void 0 ? void 0 : _c.parts) === null || _d === void 0 ? void 0 : _d[0]) === null || _e === void 0 ? void 0 : _e.text;
            if (!text) {
                throw new Error('Invalid response from Vertex AI');
            }
            const parsed = JSON.parse(text);
            return parsed.topics || [];
        }
        catch (error) {
            console.error('Topic extraction error:', error);
            return [];
        }
    }
    async analyzeSentiment(content) {
        var _a, _b, _c, _d, _e;
        try {
            const prompt = `Perform detailed sentiment analysis on the following text.
Return a JSON object with overall sentiment, score, and aspect-based sentiment analysis.

Text: ${content}

Instructions:
- Determine overall sentiment (positive/negative/neutral)
- Calculate sentiment score (-1 to 1)
- Identify key aspects and their individual sentiments
- Include relevant text snippets for aspects

Response format:
{
  "sentiment": "positive",
  "score": 0.8,
  "aspects": [
    {
      "aspect": "customer service",
      "sentiment": "positive",
      "text": "excellent support team"
    }
  ]
}`;
            const model = this.vertexai.preview.getGenerativeModel({
                model: this.model
            });
            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = (_e = (_d = (_c = (_b = (_a = response.candidates) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.content) === null || _c === void 0 ? void 0 : _c.parts) === null || _d === void 0 ? void 0 : _d[0]) === null || _e === void 0 ? void 0 : _e.text;
            if (!text) {
                throw new Error('Invalid response from Vertex AI');
            }
            const analysis = JSON.parse(text);
            return {
                sentiment: analysis.sentiment,
                score: analysis.score,
                aspects: analysis.aspects || []
            };
        }
        catch (error) {
            console.error('Sentiment analysis error:', error);
            return {
                sentiment: 'neutral',
                score: 0,
                aspects: []
            };
        }
    }
    async generateSummary(content) {
        var _a, _b, _c, _d, _e;
        try {
            const prompt = `Generate a concise summary of the following text.
Focus on key points and maintain the original meaning.

Text: ${content}

Instructions:
- Create a summary in 2-3 sentences
- Include main ideas and key conclusions
- Maintain objective tone
- Preserve important details`;
            const model = this.vertexai.preview.getGenerativeModel({
                model: this.model
            });
            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = (_e = (_d = (_c = (_b = (_a = response.candidates) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.content) === null || _c === void 0 ? void 0 : _c.parts) === null || _d === void 0 ? void 0 : _d[0]) === null || _e === void 0 ? void 0 : _e.text;
            if (!text) {
                throw new Error('Invalid response from Vertex AI');
            }
            return text.trim();
        }
        catch (error) {
            console.error('Summary generation error:', error);
            return '';
        }
    }
    async extractActionItems(content) {
        var _a, _b, _c, _d, _e;
        try {
            const prompt = `Extract action items and tasks from the following text.
Return a JSON array of clear, actionable items.

Text: ${content}

Instructions:
- Identify explicit and implicit tasks
- Convert passive voice to active tasks
- Start each item with an action verb
- Include deadlines if mentioned

Response format:
{
  "actionItems": [
    "Schedule team meeting for next week",
    "Review project proposal by Friday"
  ]
}`;
            const model = this.vertexai.preview.getGenerativeModel({
                model: this.model
            });
            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = (_e = (_d = (_c = (_b = (_a = response.candidates) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.content) === null || _c === void 0 ? void 0 : _c.parts) === null || _d === void 0 ? void 0 : _d[0]) === null || _e === void 0 ? void 0 : _e.text;
            if (!text) {
                throw new Error('Invalid response from Vertex AI');
            }
            const parsed = JSON.parse(text);
            return parsed.actionItems || [];
        }
        catch (error) {
            console.error('Action items extraction error:', error);
            return [];
        }
    }
    async extractKeyPhrases(content) {
        var _a, _b, _c, _d, _e;
        try {
            const prompt = `Extract key phrases and important expressions from the following text.
Return a JSON array of significant phrases that capture the main points.

Text: ${content}

Instructions:
- Identify important quotes and expressions
- Include key statistics or numbers
- Capture memorable phrases
- Focus on domain-specific terminology

Response format:
{
  "keyPhrases": [
    "increased revenue by 25%",
    "revolutionary new approach"
  ]
}`;
            const model = this.vertexai.preview.getGenerativeModel({
                model: this.model
            });
            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = (_e = (_d = (_c = (_b = (_a = response.candidates) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.content) === null || _c === void 0 ? void 0 : _c.parts) === null || _d === void 0 ? void 0 : _d[0]) === null || _e === void 0 ? void 0 : _e.text;
            if (!text) {
                throw new Error('Invalid response from Vertex AI');
            }
            const parsed = JSON.parse(text);
            return parsed.keyPhrases || [];
        }
        catch (error) {
            console.error('Key phrases extraction error:', error);
            return [];
        }
    }
}
exports.TextAnalysisService = TextAnalysisService;
//# sourceMappingURL=textAnalysis.js.map