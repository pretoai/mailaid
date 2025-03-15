import React from 'react';
import '../../styles/TabBar.css';

const TabBar = ({ tabs, activeTab, onTabChange }) => {
  return (
    <div className="tab-bar-container">
      <div className="tabs">
        {tabs.map((tab) => (
          <div
            key={tab}
            className={`tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => onTabChange(tab)}
          >
            {tab}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TabBar;