import React from 'react';
import './TopStats.css';

const TopStats = ({ totalRecords, showingRecords, lastUpdated }) => {
  return (
    <div className="top-stats">
      <div className="top-stat-card">
        <div className="top-stat-title">Total Records</div>
        <div className="top-stat-value">{totalRecords}</div>
      </div>
      <div className="top-stat-card">
        <div className="top-stat-title">Showing Records</div>
        <div className="top-stat-value">{showingRecords}</div>
      </div>
      <div className="top-stat-card">
        <div className="top-stat-title">Last Updated</div>
        <div className="top-stat-value top-stat-value--small">{lastUpdated}</div>
      </div>
    </div>
  );
};

export default TopStats;
