import React, { useContext, useState } from 'react';
import { AuthContext } from './AuthContext';
import '../../styles/Login.css';

const Login = () => {
  const { login } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    
    try {
      await login();
      // Redirect will be handled by the Route in App.js
    } catch (err) {
      setError('Failed to login. Please try again.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Email Management</h1>
        <p>Search and organize your emails efficiently</p>
        
        {error && <div className="error-message">{error}</div>}
        
        <button 
          className="google-login-button" 
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? 'Signing in...' : 'Sign in with Google'}
        </button>
        
        <p className="login-info">
          This extension requires access to your Gmail to provide email management features.
        </p>
      </div>
    </div>
  );
};

export default Login;