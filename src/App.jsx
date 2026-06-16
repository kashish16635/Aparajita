import React, { useState, useEffect } from 'react';
import Logo from './components/Logo';
import Auth from './pages/Auth';
import ProfileSetup from './pages/ProfileSetup';
import Dashboard from './pages/Dashboard';
import LanguageSelection from './pages/LanguageSelection';
import { SafetyProvider, useSafety } from './context/SafetyContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Wifi, Battery, Signal } from 'lucide-react';


function AppContent() {
  const [showSplash, setShowSplash] = useState(true);
  const { isAuthenticated, hasCompletedProfile } = useSafety();
  const { language } = useLanguage();
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      setCurrentTime(`${hours}:${minutes}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <AnimatePresence mode="wait">
      {showSplash ? (
        <motion.div 
          key="splash"
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.5 }}
          style={{ 
            height: '100vh', 
            width: '100vw', 
            background: 'radial-gradient(circle, #15091C 0%, #090514 100%)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            position: 'fixed',
            top: 0,
            left: 0,
            zIndex: 10000
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <Logo size={200} />
          </motion.div>
        </motion.div>
      ) : (
        <motion.div 
          key="main-content" 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          transition={{ duration: 0.5 }} 
          style={{ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}
        >
          {!language ? (
            <LanguageSelection />
          ) : !isAuthenticated ? (
            <Auth />
          ) : !hasCompletedProfile ? (
            <ProfileSetup />
          ) : (
            <Dashboard />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function App() {
  return (
    <LanguageProvider>
      <SafetyProvider>
        <AppContent />
      </SafetyProvider>
    </LanguageProvider>
  );
}

export default App;
