import React, { useState } from 'react';
import '../../styles/RelationshipView.css';

const RelationshipView = () => {
  const [timeline, setTimeline] = useState({ start: 'Jan 2025', end: 'Present', value: 80 });
  
  const handleTimelineChange = (e) => {
    setTimeline({ ...timeline, value: e.target.value });
  };
  
  return (
    <div className="relationship-view-container">
      <div className="relationship-header">
        <h2>Relationship Map: Budget Approval Process</h2>
      </div>
      
      <div className="relationship-map">
        {/* Finance Team Node */}
        <div className="map-node finance-team-node">
          <div className="node-content">Finance Team</div>
        </div>
        
        {/* Arrow from Finance Team to Sarah */}
        <div className="map-arrow finance-to-sarah"></div>
        
        {/* Sarah Node */}
        <div className="map-node sarah-node">
          <div className="node-content">Sarah (Approver)</div>
        </div>
        
        {/* Arrow from Sarah to Tom */}
        <div className="map-arrow sarah-to-tom"></div>
        
        {/* Tom Node */}
        <div className="map-node tom-node">
          <div className="node-content">Tom (Final)</div>
        </div>
        
        {/* Submitter Node */}
        <div className="map-node submitter-node">
          <div className="node-content">You (Sub</div>
          <div className="node-content-extra">Alex (Submitter)</div>
        </div>
        
        {/* Arrows from Submitter to Sarah */}
        <div className="map-arrow submitter-to-sarah-1"></div>
        <div className="map-arrow submitter-to-sarah-2"></div>
      </div>
      
      <div className="legend">
        <h3>Legend:</h3>
        <div className="legend-item">
          <div className="legend-color key-approver"></div>
          <div className="legend-label">Key Approver</div>
        </div>
        <div className="legend-item">
          <div className="legend-color submitter"></div>
          <div className="legend-label">Submitter</div>
        </div>
        <div className="legend-item">
          <div className="legend-color final-sign"></div>
          <div className="legend-label">Final Sign</div>
        </div>
      </div>
      
      <div className="timeline-container">
        <div className="timeline-label">Timeline: {timeline.start} - {timeline.end}</div>
        <input
          type="range"
          min="0"
          max="100"
          value={timeline.value}
          onChange={handleTimelineChange}
          className="timeline-slider"
        />
      </div>
      
      <div className="view-actions">
        <button className="view-action-button">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 2C3 1.44772 3.44772 1 4 1H12C12.5523 1 13 1.44772 13 2V14C13 14.5523 12.5523 15 12 15H4C3.44772 15 3 14.5523 3 14V2Z" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M5 5H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M5 8H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M5 11H9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          Save View
        </button>
        
        <button className="view-action-button">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 2H13C13.5523 2 14 2.44772 14 3V13C14 13.5523 13.5523 14 13 14H3C2.44772 14 2 13.5523 2 13V3C2 2.44772 2.44772 2 3 2Z" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M11 11L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M4 7H12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M4 10H9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M10 1V3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M6 1V3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          Export
        </button>
        
        <button className="view-action-button">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="8" cy="5" r="3" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M2 14C2 11.7909 4.23858 10 7 10H9C11.7614 10 14 11.7909 14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          Focus Person
        </button>
      </div>
    </div>
  );
};

export default RelationshipView;