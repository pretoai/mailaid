import React, { useState } from 'react';
import { emailAnalysis } from '../utils/firebase';
import { ProcessedEmail, EmailAnalysisResult } from '../types';

interface EmailEntity {
  name: string;
  type: string;
  salience?: number;
}

const EmailAnalyzer: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EmailAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyzeEmail = async (email: ProcessedEmail) => {
    setLoading(true);
    setError(null);
    try {
      const analysisResult = await emailAnalysis.analyzeEmail(email);
      setResult(analysisResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="email-analyzer">
      <h2>Email Analysis</h2>
      {loading && <div>Analyzing email...</div>}
      {error && <div className="error">{error}</div>}
      {result && (
        <div className="analysis-result">
          <h3>Analysis Results</h3>
          <div className="sentiment">
            <h4>Sentiment</h4>
            <p>Score: {result.sentiment.score}</p>
            <p>Magnitude: {result.sentiment.magnitude}</p>
          </div>
          <div className="topics">
            <h4>Topics</h4>
            <ul>
              {result.topics.map((topic, index) => (
                <li key={index}>{topic}</li>
              ))}
            </ul>
          </div>
          <div className="entities">
            <h4>Entities</h4>
            <ul>
              {result.entities.map((entity, index) => (
                <li key={index}>
                  {entity.name} ({entity.type}) - Salience: {entity.salience}
                </li>
              ))}
            </ul>
          </div>
          <div className="action-items">
            <h4>Action Items</h4>
            <ul>
              {result.actionItems.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmailAnalyzer; 