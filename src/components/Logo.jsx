import React from 'react';

const Logo = ({ size = 100, showText = true, layout = 'vertical' }) => {
  return (
    <div className="logo-container" style={{ 
      display: 'inline-flex', 
      flexDirection: layout === 'horizontal' ? 'row' : 'column', 
      alignItems: 'center',
      gap: layout === 'horizontal' ? '12px' : '0'
    }}>
      <svg width={size} height={size * 1.2} viewBox="0 0 100 120" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
        <defs>
          <linearGradient id="logoGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E91E63"/>
            <stop offset="100%" stopColor="#880E4F"/>
          </linearGradient>
        </defs>

        {/* Shield Outline */}
        <path d="M 50 115 C 50 115, 90 75, 90 35 V 20 L 50 10 L 10 20 V 35 C 10 75, 50 115, 50 115 Z" fill="none" stroke="var(--text-main, #ffffff)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        
        {/* Inner Pink Circle */}
        <circle cx="50" cy="55" r="28" fill="url(#logoGradient)"/>

        {/* Woman Profile Silhouette */}
        <path d="M 45 32 C 52 32, 55 36, 57 40 C 58 42, 60 43, 61 45 C 59 46, 58 46, 58 47 C 60 48, 60 49, 59 50 C 58 50, 57 50, 57 51 C 59 52, 59 53, 58 54 C 57 56, 56 57, 54 58 C 51 60, 51 63, 51 68 C 51 75, 47 80, 44 83 C 38 80, 34 75, 34 75 C 28 60, 32 45, 35 40 C 37 35, 40 32, 45 32 Z" fill="white" />
      </svg>
      
      {showText && (
        <div className="logo-text-wrapper" style={{ 
          textAlign: layout === 'horizontal' ? 'left' : 'center', 
          marginTop: layout === 'horizontal' ? '0' : '-5px' 
        }}>
          <div style={{ fontSize: layout === 'horizontal' ? '1.8rem' : '2.2rem', fontWeight: '800', letterSpacing: '-0.5px', lineHeight: '1.1', fontFamily: 'var(--font-heading)' }}>
            <span style={{ color: 'var(--primary, #FF3B62)' }}>Aparajita</span>
          </div>
          {layout === 'vertical' && (
            <div style={{ color: '#888888', fontSize: '0.9rem', fontWeight: '500', marginTop: '6px', letterSpacing: '0.5px' }}>
              Your invisible shield
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Logo;
