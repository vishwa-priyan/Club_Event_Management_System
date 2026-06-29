import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Calendar, Home, LogOut, FileText, Settings, Users, Landmark } from 'lucide-react';
import api from '../services/api';

const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const checkRole = async () => {
      try {
        const res = await api.get('/auth/me');
        setIsAdmin(res.data.role === 'ADMIN');
      } catch (err) {
        console.error(err);
      }
    };
    checkRole();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2 style={{ fontSize: '1.25rem', color: 'var(--primary-color)' }}>Club System</h2>
      </div>
      
      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
          <Home size={18} /> Dashboard
        </NavLink>
        <NavLink to="/events" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
          <Calendar size={18} /> Events
        </NavLink>
        {isAdmin && (
          <>
            <NavLink to="/admin/clubs" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
              <Settings size={18} /> Manage Clubs
            </NavLink>
            <NavLink to="/admin/users" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
              <Users size={18} /> Manage Users
            </NavLink>
            <NavLink to="/admin/venues" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
              <Landmark size={18} /> Manage Venues
            </NavLink>
          </>
        )}
      </nav>
      
      <div style={{ padding: '1rem', borderTop: '1px solid var(--border-color)' }}>
        <button onClick={handleLogout} className="btn btn-outline w-full" style={{ justifyContent: 'flex-start' }}>
          <LogOut size={18} /> Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
