import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = () => {
  const location = useLocation();

  const menuItems = [
    { path: '/', label: 'Dashboard' },
    { path: '/analytics', label: 'Analytics & Graphs' },
    { path: '/report', label: 'Report' },
    { path: '/excel-export-custom-data', label: 'Seperate Excel Export Data' },
    { path: '/settings', label: 'Settings' }
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-brand">
          <div className="sidebar-logo" />
          <div className="sidebar-brand-text">
            <h2>Ritesh Gajjar</h2>
            <div className="sidebar-subtitle">Ritesh AI Project</div>
          </div>
        </div>
      </div>
      <nav className="sidebar-nav">
        <ul className="sidebar-menu">
          {menuItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`sidebar-link ${location.pathname === item.path ? 'active' : ''}`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default Sidebar;
