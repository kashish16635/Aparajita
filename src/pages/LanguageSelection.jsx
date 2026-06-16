import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const languages = [
  { id: 'English', native: 'English' },
  { id: 'Telugu', native: 'తెలుగు' },
  { id: 'Tamil', native: 'தமிழ்' },
  { id: 'Hindi', native: 'हिंदी' },
  { id: 'Kannada', native: 'ಕನ್ನಡ' },
  { id: 'Malayalam', native: 'മലയാളം' },
  { id: 'Marathi', native: 'मराठी' },
  { id: 'Urdu', native: 'اردو' }
];

const LanguageSelection = () => {
  const { selectLanguage } = useLanguage();
  const [selected, setSelected] = useState('English'); // default

  const handleAccept = () => {
    selectLanguage(selected);
  };

  return (
    <div className="language-container">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="language-card"
      >
        <div className="lang-header">
          <Globe size={28} color="var(--primary)" strokeWidth={1.5} />
          <h1>Select Your Language</h1>
        </div>

        <div className="lang-grid">
          {languages.map((lang) => (
            <div 
              key={lang.id} 
              className={`lang-btn ${selected === lang.id ? 'active' : ''}`}
              onClick={() => setSelected(lang.id)}
            >
              <div className="lang-native">{lang.native}</div>
              <div className="lang-id">{lang.id}</div>
            </div>
          ))}
        </div>

        <button className="lang-accept-btn" onClick={handleAccept}>
          Accept
        </button>
      </motion.div>
    </div>
  );
};

export default LanguageSelection;
