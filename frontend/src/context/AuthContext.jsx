import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Validate the JWT session token on app load
  useEffect(() => {
    const verifyToken = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          // Fetch current user details if token exists
          const response = await api.get('/api/auth/me');
          setUser(response.data);
        } catch (error) {
          console.error("Token verification failed, clearing session:", error);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
      setLoading(false);
    };
    verifyToken();
  }, []);

  // Login handler
  const login = async (username, password) => {
    // 1. Post credentials to receive the JWT access token
    const response = await api.post('/api/auth/login', { username, password });
    const { access_token } = response.data;
    
    // 2. Save the token in localStorage
    localStorage.setItem('token', access_token);
    
    // 3. Fetch user profile and set state
    const profileResponse = await api.get('/api/auth/me');
    const userData = profileResponse.data;
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    return userData;
  };

  // Logout handler
  const logout = async () => {
    try {
      // Trigger logout call on backend (informational/stateless)
      await api.post('/api/auth/logout');
    } catch (error) {
      console.warn("Server-side logout warning:", error);
    } finally {
      // Clean up client session state
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

// Export custom hook for easy access to Auth details
export const useAuth = () => useContext(AuthContext);
export default AuthContext;
