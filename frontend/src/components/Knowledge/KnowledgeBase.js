import React, { useState } from 'react';
import '../../styles/KnowledgeBase.css';

const KnowledgeBase = () => {
  const [activeTab, setActiveTab] = useState('Processes');
  const [filterText, setFilterText] = useState('');
  
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };
  
  return (
    <div className="knowledge-base-container">
      <div className="knowledge-header">
        <h2>Knowledge Base: Projects & Processes</h2>
      </div>
      
      <div className="filter-container">
        <div className="filter-icon">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M17.5 17.5L13.875 13.875M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z" stroke="#6B7280" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <input
          type="text"
          placeholder="Filter knowledge items..."
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          className="filter-input"
        />
      </div>
      
      <div className="kb-tabs">
        <button 
          className={`kb-tab ${activeTab === 'Projects' ? 'active' : ''}`}
          onClick={() => handleTabChange('Projects')}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M1 8.5L3.5 11L8 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M1 3.5L3.5 6L8 1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M11 1.5H15V5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M15 1.5L10 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M11 14.5H15V10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M15 14.5L10 9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Projects
        </button>
        
        <button 
          className={`kb-tab ${activeTab === 'Processes' ? 'active' : ''}`}
          onClick={() => handleTabChange('Processes')}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M6 4.5H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M6 8H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M6 11.5H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M2 4.5H3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M2 8H3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M2 11.5H3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          Processes
        </button>
        
        <button 
          className={`kb-tab ${activeTab === 'Reports' ? 'active' : ''}`}
          onClick={() => handleTabChange('Reports')}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 14H2V2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M4 10L7 7L10 10L14 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Reports
        </button>
        
        <button 
          className={`kb-tab ${activeTab === 'People' ? 'active' : ''}`}
          onClick={() => handleTabChange('People')}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="8" cy="5" r="3" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M2 14C2 11.7909 4.23858 10 7 10H9C11.7614 10 14 11.7909 14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          People
        </button>
      </div>
      
      <div className="kb-items">
        {activeTab === 'Processes' && (
          <div className="kb-item">
            <div className="kb-item-icon">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 2C3 1.44772 3.44772 1 4 1H12C12.5523 1 13 1.44772 13 2V14C13 14.5523 12.5523 15 12 15H4C3.44772 15 3 14.5523 3 14V2Z" stroke="#4F46E5" strokeWidth="1.5"/>
                <path d="M5 5H11" stroke="#4F46E5" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M5 8H11" stroke="#4F46E5" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M5 11H9" stroke="#4F46E5" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
            
            <div className="kb-item-content">
              <div className="kb-item-header">
                <h3>Budget Approval Process</h3>
                <div className="kb-item-date">2 days ago</div>
              </div>
              
              <ul className="kb-item-details">
                <li>Current template: Budget_Template_v2</li>
                <li>Approvers: Sarah (Finance), Tom (Exec)</li>
                <li>Timeline: 3-5 business days typical</li>
                <li>Submission deadline: 15th each month</li>
              </ul>
              
              <div className="kb-item-actions">
                <button className="kb-item-expand">[Expand]</button>
              </div>
            </div>
          </div>
        )}
      </div>
      
      <div className="kb-actions">
        <button className="kb-action-button">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 3V13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M3 8H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          New Entry
        </button>
        
        <button className="kb-action-button">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M1 8C1 11.866 4.13401 15 8 15C11.866 15 15 11.866 15 8C15 4.13401 11.866 1 8 1C4.13401 1 1 4.13401 1 8Z" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M4.5 8C4.5 9.933 6.067 11.5 8 11.5C9.933 11.5 11.5 9.933 11.5 8C11.5 6.067 9.933 4.5 8 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M8 1V4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M15 8H12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M8 15V12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M1 8H4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          Refresh
        </button>
        
        <button className="kb-action-button">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12.5 2H3.5C2.67157 2 2 2.67157 2 3.5V12.5C2 13.3284 2.67157 14 3.5 14H12.5C13.3284 14 14 13.3284 14 12.5V3.5C14 2.67157 13.3284 2 12.5 2Z" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M5.5 6.5H10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M5.5 9.5H10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          Configure
        </button>
      </div>
    </div>
  );
};

export default KnowledgeBase;