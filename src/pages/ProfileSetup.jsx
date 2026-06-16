import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSafety } from '../context/SafetyContext';
import { RefreshCcw, CheckCircle } from 'lucide-react';

const ProfileSetup = () => {
  const { completeProfile, user } = useSafety();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('details'); // details, success
  const [formData, setFormData] = useState({
    name: user?.name && user.name !== 'User' ? user.name : '',
    dd: '',
    mm: '',
    yyyy: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep('success');
      
      // Wait for 2 seconds on success screen before redirecting to dashboard
      setTimeout(() => {
        completeProfile({ name: formData.name || 'Lucy', profileDone: true });
      }, 2000);
    }, 1000);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (step === 'success') {
    return (
      <div className="auth-container">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="auth-card"
          style={{ justifyContent: 'center', alignItems: 'center' }}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
          >
            <CheckCircle size={100} color="var(--success)" />
          </motion.div>
          <h2 style={{ marginTop: '24px', fontSize: '1.8rem', color: 'var(--text-main)' }}>Congratulations!</h2>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>You're all Set</p>
          
          <motion.div 
            animate={{ rotate: 360 }} 
            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
            style={{ marginTop: '40px', width: '24px', height: '24px', border: '3px solid var(--primary)', borderTopColor: 'transparent', borderRadius: '50%' }}
          />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="auth-card"
        style={{ padding: '40px 30px' }}
      >
        <div style={{ textAlign: 'left', marginBottom: '40px', marginTop: '40px' }}>
          <h1 style={{ fontSize: '2rem', color: 'var(--text-main)', marginBottom: '8px' }}>Tell us about yourself</h1>
        </div>

        <form onSubmit={handleSubmit} className="auth-form" style={{ padding: 0 }}>
          <div style={{ marginBottom: '24px' }}>
            <div className="input-label" style={{ paddingLeft: '4px' }}>Enter your name</div>
            <div className="input-group-custom">
              <input 
                name="name" 
                type="text" 
                className="custom-input" 
                value={formData.name}
                onChange={handleInputChange} 
                required 
              />
            </div>
          </div>

          <div>
            <div className="input-label" style={{ paddingLeft: '4px' }}>Date of Birth</div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <input 
                name="dd" type="text" placeholder="DD" 
                maxLength="2" 
                className="dob-input"
                value={formData.dd} onChange={handleInputChange} required 
              />
              <input 
                name="mm" type="text" placeholder="MM" 
                maxLength="2" 
                className="dob-input"
                value={formData.mm} onChange={handleInputChange} required 
              />
              <input 
                name="yyyy" type="text" placeholder="YYYY" 
                maxLength="4" 
                className="dob-input"
                value={formData.yyyy} onChange={handleInputChange} required 
              />
            </div>
          </div>

          <button type="submit" className="submit-btn" style={{ marginTop: '40px' }} disabled={loading}>
            {loading ? <RefreshCcw className="spin" size={24} /> : 'Continue'}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default ProfileSetup;
