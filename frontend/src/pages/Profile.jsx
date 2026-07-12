import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { User, Mail, Shield, Key } from 'lucide-react';

const Profile = () => {
  const { user, setUser } = useAuth();
  const { addToast } = useToast();
  
  // Profile edit states
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [submitting, setSubmitting] = useState(false);

  // Password edit states
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      addToast('Full name and email are required.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.put('/api/auth/me', { full_name: fullName, email });
      setUser(response.data);
      localStorage.setItem('user', JSON.stringify(response.data));
      addToast('Profile changes saved successfully.', 'success');
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.detail || 'Error updating profile details.', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      addToast('Password must be at least 6 characters long.', 'warning');
      return;
    }
    if (password !== confirmPassword) {
      addToast('Passwords do not match.', 'warning');
      return;
    }

    setPasswordSubmitting(true);
    try {
      await api.put('/api/auth/me', { password });
      addToast('Password changed successfully.', 'success');
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.detail || 'Error changing password.', 'danger');
    } finally {
      setPasswordSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="dashboard-row" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
        
        {/* Profile Card & Info Edit */}
        <div className="dashboard-panel">
          <span className="panel-title mb-6" style={{ display: 'block' }}>Account Settings</span>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid var(--border-color)' }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--accent), var(--success))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '20px',
              color: '#fff'
            }}>
              {user?.full_name ? user.full_name.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0, 2) : 'U'}
            </div>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 600 }}>{user?.full_name}</h3>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                <Shield size={12} />
                <span style={{ textTransform: 'capitalize' }}>{user?.role} Privileges</span>
              </span>
            </div>
          </div>

          <form onSubmit={handleUpdateProfile}>
            {/* Username display (Disabled) */}
            <div className="form-group">
              <label className="form-label" htmlFor="prof-uname">Username</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="prof-uname"
                  type="text"
                  className="form-control"
                  value={user?.username || ''}
                  disabled
                  style={{ paddingLeft: '40px', width: '100%', cursor: 'not-allowed', opacity: 0.6 }}
                />
                <User size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
              </div>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Usernames are permanent unique identifiers.
              </span>
            </div>

            {/* Name input */}
            <div className="form-group">
              <label className="form-label" htmlFor="prof-name">Full Name</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="prof-name"
                  type="text"
                  className="form-control"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  style={{ paddingLeft: '40px', width: '100%' }}
                />
                <User size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
              </div>
            </div>

            {/* Email input */}
            <div className="form-group">
              <label className="form-label" htmlFor="prof-email">Email Address</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="prof-email"
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{ paddingLeft: '40px', width: '100%' }}
                />
                <Mail size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting} style={{ marginTop: '12px' }}>
              {submitting ? 'Updating...' : 'Save Profile'}
            </button>
          </form>
        </div>

        {/* Password Reset Panel */}
        <div className="dashboard-panel">
          <span className="panel-title mb-6" style={{ display: 'block' }}>Change Password</span>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px' }}>
            Set a new credentials password. Minimum length is 6 characters.
          </p>

          <form onSubmit={handleChangePassword}>
            {/* New Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="prof-pass">New Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="prof-pass"
                  type="password"
                  className="form-control"
                  placeholder="Enter new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{ paddingLeft: '40px', width: '100%' }}
                />
                <Key size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
              </div>
            </div>

            {/* Confirm Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="prof-confirm">Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="prof-confirm"
                  type="password"
                  className="form-control"
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  style={{ paddingLeft: '40px', width: '100%' }}
                />
                <Key size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <button type="submit" className="btn btn-danger" disabled={passwordSubmitting} style={{ marginTop: '12px' }}>
              {passwordSubmitting ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};

export default Profile;
