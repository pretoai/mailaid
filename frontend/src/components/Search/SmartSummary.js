import React from 'react';
import '../../styles/SmartSummary.css';

const SmartSummary = ({ query, summary }) => {
  return (
    <div className="smart-summary-container">
      <h3>Smart Summary</h3>
      <p className="summary-text">{summary}</p>
    </div>
  );
};

export default SmartSummary;