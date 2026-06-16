import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSafety } from '../context/SafetyContext';
import { useLanguage } from '../context/LanguageContext';
import { Eye, EyeOff, RefreshCcw } from 'lucide-react';

const Auth = () => {
  const { login } = useSafety();
  const { t } = useLanguage();
  const [view, setView] = useState('login'); // login, signup
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    
    if (view === 'signup' && formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    
    setTimeout(() => {
      setLoading(false);
      
      if (view === 'signup') {
        const newUser = { 
          email: formData.email, 
          name: formData.name || 'Lucy', 
          password: formData.password 
        };
        localStorage.setItem('safeShieldUser', JSON.stringify(newUser));
        // Auto-login after signup and mark as new user to show Profile Setup
        login({ name: newUser.name, email: newUser.email }, true);
      } else if (view === 'login') {
        const savedUserStr = localStorage.getItem('safeShieldUser');
        if (!savedUserStr) {
          setError('Account not found! We have switched you to the Sign Up page. Please confirm your password to create an account.');
          setView('signup');
          return;
        }
        
        const savedUser = JSON.parse(savedUserStr);
        if (savedUser.email !== formData.email || savedUser.password !== formData.password) {
          setError('Incorrect Email or Password.');
          return;
        }
        
        login({ name: savedUser.name, email: savedUser.email });
      }
    }, 1000);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const getAuthTitle = () => {
    if (view === 'signup') return t('signupOnly');
    const fullText = t('loginSignup');
    if (fullText.includes('/')) {
      return fullText.split('/')[0].trim();
    }
    return fullText;
  };

  return (
    <div className="auth-container">
      <motion.div 
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="auth-card"
      >
        <div className="auth-header-curve">
          <h1 className="auth-title">
            {getAuthTitle()}
          </h1>
          <p className="auth-subtitle">
            {view === 'login' ? t('authSubtitleLogin') : t('authSubtitleSignup')}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ color: 'var(--danger)', fontSize: '0.85rem', textAlign: 'center' }}>
              {error}
            </motion.div>
          )}

          {view === 'signup' && (
            <div>
              <div className="input-label">{t('name')}</div>
              <div className="input-group-custom">
                <input 
                  name="name" type="text" className="custom-input" 
                  onChange={handleInputChange} required 
                />
              </div>
            </div>
          )}

          <div>
            <div className="input-label">{t('emailPhone')}</div>
            <div className="input-group-custom">
              <input 
                name="email" type="text" className="custom-input" 
                onChange={handleInputChange} required 
              />
            </div>
          </div>

          <div>
            <div className="input-label">{t('password')}</div>
            <div className="password-container">
              <div className="input-group-custom">
                <input 
                  name="password" type={showPassword ? 'text' : 'password'} 
                  className="custom-input" onChange={handleInputChange} required 
                />
              </div>
              <button type="button" className="eye-btn" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {view === 'signup' && (
            <div>
              <div className="input-label">{t('confirmPassword')}</div>
              <div className="input-group-custom">
                <input 
                  name="confirmPassword" type="password" className="custom-input" 
                  onChange={handleInputChange} required 
                />
              </div>
            </div>
          )}

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? <RefreshCcw className="spin" size={24} /> : (view === 'login' ? t('continue') : t('createAccount'))}
          </button>

          <div className="divider">or</div>

          <button type="button" className="google-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            {t('continueGoogle')}
          </button>
        </form>

        <div className="auth-footer-text">
          <p>
            {view === 'login' ? t('dontHaveAccount') : t('alreadyRegistered')}
            <button type="button" onClick={() => setView(view === 'login' ? 'signup' : 'login')} className="auth-link">
              {view === 'login' ? t('signupOnly') : getAuthTitle()}
            </button>
          </p>
          <p style={{ fontSize: '0.7rem', marginTop: '16px', color: 'var(--text-muted)' }}>
            {t('terms')}
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Auth;
