import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import Logo from '../components/Logo';

const SplashScreen = ({ onFinish }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onFinish();
    }, 2500); // Show for 2.5 seconds
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div style={{ 
      height: '100vh', 
      width: '100vw', 
      backgroundColor: '#FFFFFF', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      position: 'fixed',
      top: 0,
      left: 0,
      zIndex: 10000
    }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <Logo size={200} />
      </motion.div>
    </div>
  );
};

export default SplashScreen;
