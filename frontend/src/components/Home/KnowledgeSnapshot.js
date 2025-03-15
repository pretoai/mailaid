import React from 'react';
import '../../styles/KnowledgeSnapshot.css';

const KnowledgeSnapshot = ({ snapshots }) => {
  // Default snapshots if none provided
  const defaultSnapshots = [
    { id: 1, type: 'decision', title: '3 pending decisions requiring your input' },
    { id: 2, type: 'question', title: '5 unanswered questions from your team' },
    { id: 3, type: 'deadline', title: 'Project X deadline changed to June 10' }
  ];

  const displayedSnapshots = snapshots && snapshots.length > 0 ? snapshots : defaultSnapshots;

  // Get icon based on snapshot type
  const getIcon = (type) => {
    switch (type) {
      case 'decision':
      case 'question':
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="9" stroke="#F59E0B" strokeWidth="2"/>
            <path d="M12 16V17" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round"/>
            <path d="M12 7V13" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        );
      case 'deadline':
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="9" stroke="#F59E0B" strokeWidth="2"/>
            <path d="M12 7V12L16 14" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        );
      default:
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="9" stroke="#F59E0B" strokeWidth="2"/>
            <path d="M12 16V17" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round"/>
            <path d="M12 7V13" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        );
    }
  };

  return (
    <div className="knowledge-snapshot-container">
      <h2>Knowledge Snapshot</h2>
      
      <div className="snapshot-list">
        {displayedSnapshots.map((snapshot) => (
          <div key={snapshot.id} className="snapshot-item">
            <div className="snapshot-icon">
              {getIcon(snapshot.type)}
            </div>
            <div className="snapshot-title">{snapshot.title}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default KnowledgeSnapshot;