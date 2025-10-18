
import React from 'react';
import { NavLink } from 'react-router-dom';
import './Sidebar.css';
import Logo from '../../assets/logo.svg?react';

const Sidebar = () => {
  const databaseStatus = 'online'; // This would be dynamic in a real app
  const lastUpdated = new Date().toLocaleTimeString();

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <Logo className="logo" />
        <h1 className="app-title">ConcertGen</h1>
      </div>
      <nav className="sidebar-nav">
        <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          Productions
        </NavLink>
        <NavLink to="/add-venue" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          Add Venue
        </NavLink>
        <NavLink to="/add-production" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          Add New Production
        </NavLink>
      </nav>
      <div className="sidebar-footer">
        <div className={`database-status ${databaseStatus}`}>
          <span className="status-icon"></span>
          Database Connected
        </div>
        <div className="last-updated">Last updated: {lastUpdated}</div>
      </div>
    </div>
  );
};

export default Sidebar;
