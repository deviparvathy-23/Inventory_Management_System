import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Calendar } from 'lucide-react';

const Navbar = () => {
  const { user } = useAuth();
  const location = useLocation();

  // Map route paths to friendly user-facing titles
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/' || path === '') return 'Dashboard';
    if (path.startsWith('/products')) return 'Product Inventory';
    if (path.startsWith('/categories')) return 'Category Management';
    if (path.startsWith('/suppliers')) return 'Supplier Management';
    if (path.startsWith('/purchases')) return 'Purchase Transactions';
    if (path.startsWith('/sales')) return 'Sales Transactions';
    if (path.startsWith('/reports')) return 'Business Analytics & Reports';
    if (path.startsWith('/profile')) return 'User Profile Settings';
    return 'Inventory Management System';
  };

  // Format today's date
  const getFormattedDate = () => {
    const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    return new Date().toLocaleDateString('en-US', options);
  };

  return (
    <nav className="top-navbar">
      {/* Dynamic Title */}
      <h1 className="page-title">{getPageTitle()}</h1>
      
      {/* Right details */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
        {/* Date Display */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '14px' }}>
          <Calendar size={16} />
          <span>{getFormattedDate()}</span>
        </div>
        
        {/* Welcome greeting */}
        {user && (
          <div style={{ fontSize: '14px', fontWeight: 500 }}>
            Welcome, <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{user.full_name.split(' ')[0]}</span>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
