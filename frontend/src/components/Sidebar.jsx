import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { 
  LayoutDashboard, 
  Package, 
  Tag, 
  Users, 
  ShoppingBag, 
  TrendingUp, 
  BarChart3, 
  User, 
  LogOut 
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const handleLogout = async () => {
    await logout();
    addToast('Logged out successfully.', 'success');
    navigate('/login');
  };

  // Helper to extract initials for profile badge
  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <aside className="sidebar">
      {/* Brand Logo header */}
      <div className="sidebar-header">
        <Package className="icon-blue" size={28} />
        <span className="logo-text">IMS Dash</span>
      </div>
      
      {/* Navigation Menu */}
      <ul className="sidebar-menu">
        <li className="menu-item">
          <NavLink to="/" className={({ isActive }) => isActive ? "active" : ""}>
            <LayoutDashboard size={20} />
            <span className="menu-text">Dashboard</span>
          </NavLink>
        </li>
        <li className="menu-item">
          <NavLink to="/products" className={({ isActive }) => isActive ? "active" : ""}>
            <Package size={20} />
            <span className="menu-text">Products</span>
          </NavLink>
        </li>
        <li className="menu-item">
          <NavLink to="/categories" className={({ isActive }) => isActive ? "active" : ""}>
            <Tag size={20} />
            <span className="menu-text">Categories</span>
          </NavLink>
        </li>
        <li className="menu-item">
          <NavLink to="/suppliers" className={({ isActive }) => isActive ? "active" : ""}>
            <Users size={20} />
            <span className="menu-text">Suppliers</span>
          </NavLink>
        </li>
        <li className="menu-item">
          <NavLink to="/purchases" className={({ isActive }) => isActive ? "active" : ""}>
            <ShoppingBag size={20} />
            <span className="menu-text">Purchases</span>
          </NavLink>
        </li>
        <li className="menu-item">
          <NavLink to="/sales" className={({ isActive }) => isActive ? "active" : ""}>
            <TrendingUp size={20} />
            <span className="menu-text">Sales</span>
          </NavLink>
        </li>
        <li className="menu-item">
          <NavLink to="/reports" className={({ isActive }) => isActive ? "active" : ""}>
            <BarChart3 size={20} />
            <span className="menu-text">Reports</span>
          </NavLink>
        </li>
        <li className="menu-item">
          <NavLink to="/profile" className={({ isActive }) => isActive ? "active" : ""}>
            <User size={20} />
            <span className="menu-text">Profile</span>
          </NavLink>
        </li>
      </ul>

      {/* User Session status & Logout button */}
      {user && (
        <div className="sidebar-footer">
          <div className="user-profile-badge">
            <div className="user-avatar">
              {getInitials(user.full_name)}
            </div>
            <div className="user-info">
              <span className="user-name">{user.full_name}</span>
              <span className="user-role">{user.role}</span>
            </div>
          </div>
          <button 
            onClick={handleLogout} 
            className="btn btn-secondary" 
            style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
