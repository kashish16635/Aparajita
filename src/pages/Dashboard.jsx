import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSafety } from '../context/SafetyContext';
import { 
  Home, Users, Settings, LogOut, Phone, MapPin, Shield, PlusSquare, 
  Navigation, CheckCircle, X, User, AlertCircle, PhoneCall, Moon, Sun, 
  Map as MapIcon, Clock, Heart, MicOff, Mic, Wifi, Share2, Trash2, 
  PhoneForwarded, Power, Zap, Radio
} from 'lucide-react';
import confetti from 'canvas-confetti';
import Logo from '../components/Logo';
import '../dashboard-modern.css';
import MapExplorer from './MapExplorer';

const Dashboard = () => {
  const { user, triggerSOS, logout, activeAlerts } = useSafety();
  const firstName = (user?.name || 'Lucy').split(' ')[0];
  
  const [activeTab, setActiveTab] = useState('home');
  const [theme, setTheme] = useState('light');
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  
  // SOS & Advanced Features
  const [sosCountdown, setSosCountdown] = useState(null);
  const [isHoldingSOS, setIsHoldingSOS] = useState(false);
  const countdownIntervalRef = useRef(null);
  const [isFlashlightOn, setIsFlashlightOn] = useState(false);
  const sirenRef = useRef(new Audio('https://www.soundjay.com/buttons/sounds/alarm-clock-01.mp3'));
  const [isRecording, setIsRecording] = useState(false);
  const [isFakePowerOff, setIsFakePowerOff] = useState(false);
  const [codeword, setCodeword] = useState('ALPHA');
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  // Timer Logic
  const [safetyTimer, setSafetyTimer] = useState('');
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);

  // Settings
  const [settings, setSettings] = useState({
    alertSound: true,
    autoLocation: true,
    shakeToAlert: true,
    voiceActivation: false,
    bluetoothMesh: true
  });

  // Contacts
  const [friends, setFriends] = useState([
    { name: 'Mom', phone: '+1 (555) 123-4567', email: 'mom@example.com', online: true },
    { name: 'Best Friend', phone: '+1 (555) 234-5678', email: 'friend@example.com', online: true }
  ]);
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [newFriend, setNewFriend] = useState({ name: '', phone: '', email: '' });

  // Modal States
  const [showSOSSuccess, setShowSOSSuccess] = useState(false);
  const [showFakeCall, setShowFakeCall] = useState(false);
  const [showLocationSuccess, setShowLocationSuccess] = useState(false);

  // Dynamic Status Logic
  const [gpsStatus, setGpsStatus] = useState('Searching...');
  const [bluetoothStatus, setBluetoothStatus] = useState('Activating...');
  const [appStatus, setAppStatus] = useState('Monitoring...');

  useEffect(() => {
    // Simulate automatic activation on load
    setTimeout(() => setGpsStatus('Connected'), 2000);
    setTimeout(() => setBluetoothStatus('Mesh Active'), 3500);
    setTimeout(() => setAppStatus('Safe'), 2500);
    
    const savedTheme = localStorage.getItem('aparajitaTheme') || 'light';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);

    // Initialize Speech Recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition = null;
    
    if (SpeechRecognition && voiceEnabled) {
      recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        const transcript = event.results[event.results.length - 1][0].transcript.trim().toUpperCase();
        console.log("SafeGuard Heard:", transcript);
        if (transcript.includes(codeword)) {
          activateSOS();
        }
      };

      recognition.onerror = (event) => {
        console.error("Speech Recognition Error:", event.error);
        if (event.error === 'not-allowed') {
          setVoiceEnabled(false);
          alert("Microphone permission is required for Voice SOS.");
        }
      };

      // Restart if it stops automatically
      recognition.onend = () => {
        if (voiceEnabled) recognition.start();
      };

      try {
        recognition.start();
      } catch (err) {
        console.log("Recognition already started or error:", err);
      }
    }

    return () => {
      if (recognition) {
        recognition.onend = null; // Prevent restart loop on cleanup
        recognition.stop();
      }
    };
  }, [voiceEnabled, codeword, settings.voiceActivation]);

  useEffect(() => {
    // Keyboard SOS Support (Spacebar Hold)
    const handleKeyDown = (e) => {
      if (e.code === 'Space' && !isHoldingSOS && !showSOSSuccess) {
        e.preventDefault();
        startSOSHold();
      }
    };

    const handleKeyUp = (e) => {
      if (e.code === 'Space') {
        cancelSOSHold();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isHoldingSOS, showSOSSuccess]);

  // Shake Detection Logic
  useEffect(() => {
    let lastX, lastY, lastZ;
    let threshold = 25; // Sensitivity
    
    const handleMotion = (event) => {
      if (!settings.shakeToAlert) return;
      
      let acceleration = event.accelerationIncludingGravity;
      let x = acceleration.x;
      let y = acceleration.y;
      let z = acceleration.z;

      if (lastX !== undefined) {
        let deltaX = Math.abs(lastX - x);
        let deltaY = Math.abs(lastY - y);
        let deltaZ = Math.abs(lastZ - z);

        if ((deltaX > threshold && deltaY > threshold) || (deltaX > threshold && deltaZ > threshold) || (deltaY > threshold && deltaZ > threshold)) {
          console.log("Shake Detected!");
          activateSOS();
        }
      }

      lastX = x;
      lastY = y;
      lastZ = z;
    };

    if (window.DeviceMotionEvent) {
      window.addEventListener('devicemotion', handleMotion);
    }
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [settings.shakeToAlert]);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('aparajitaTheme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  const startSOSHold = () => {
    setIsHoldingSOS(true);
    setSosCountdown(3);
    countdownIntervalRef.current = setInterval(() => {
      setSosCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownIntervalRef.current);
          activateSOS();
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const cancelSOSHold = () => {
    clearInterval(countdownIntervalRef.current);
    setIsHoldingSOS(false);
    setSosCountdown(null);
  };

  const activateSOS = async () => {
    setIsHoldingSOS(false);
    try {
      await triggerSOS();
      setShowSOSSuccess(true);
      confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
      
      if (settings.alertSound) {
        sirenRef.current.loop = true;
        sirenRef.current.play().catch(e => console.log("Audio interaction required"));
      }
      setIsFlashlightOn(true);
      startRecording();
    } catch (err) { console.error(err); }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];
      mediaRecorderRef.current.ondataavailable = (e) => audioChunksRef.current.push(e.data);
      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (e) { console.log("Mic error"); }
  };

  const stopSOSExtras = () => {
    sirenRef.current.pause();
    sirenRef.current.currentTime = 0;
    setIsFlashlightOn(false);
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
    setShowSOSSuccess(false);
  };

  const handleFakePowerOff = () => {
    setIsFakePowerOff(true);
    // In real app, this would hide the UI. To exit, we'll use a secret gesture (long press on black screen)
    setTimeout(() => {
      // Auto-alert after 10 min simulation (we'll just log it for now)
      console.log("Emergency Alert: Phone has been 'off' for 10 minutes.");
    }, 5000); 
  };

  const renderHome = () => (
    <div className="sg-main-content">
      {isFlashlightOn && <div className="flashlight-overlay"></div>}
      
      <div className="sg-info-row" style={{gridTemplateColumns: 'repeat(3, 1fr)'}}>
        <div className="sg-info-card">
          <div className="sg-info-icon" style={{background: gpsStatus === 'Connected' ? '#DCFCE7' : '#FEF3C7', color: gpsStatus === 'Connected' ? '#16A34A' : '#D97706'}}>
            <Wifi size={20} className={gpsStatus !== 'Connected' ? 'pulse-icon' : ''} />
          </div>
          <div className="sg-info-text"><p>GPS Status</p><h4>{gpsStatus}</h4></div>
        </div>
        
        <div className="sg-info-card">
          <div className="sg-info-icon" style={{background: showSOSSuccess ? '#FEE2E2' : '#E0F2FE', color: showSOSSuccess ? '#EF4444' : '#0EA5E9'}}>
            {showSOSSuccess ? <AlertCircle size={20} className="pulse-icon" /> : <Shield size={20} />}
          </div>
          <div className="sg-info-text"><p>Security Shield</p><h4>{showSOSSuccess ? 'EMERGENCY' : 'Active'}</h4></div>
        </div>
        
        <div className="sg-info-card">
          <div className="sg-info-icon" style={{background: bluetoothStatus === 'Mesh Active' ? '#FCE7F3' : '#F3F4F6', color: bluetoothStatus === 'Mesh Active' ? '#DB2777' : '#9CA3AF'}}>
            <Radio size={20} className={bluetoothStatus !== 'Mesh Active' ? 'pulse-icon' : ''} />
          </div>
          <div className="sg-info-text"><p>Bluetooth Mesh</p><h4>{bluetoothStatus}</h4></div>
        </div>
      </div>

      <div className="sg-hero-sos">
        <h2>Emergency SOS</h2>
        <p>Click & Hold for 3s or press **Spacebar** on your keyboard. Your contacts will be alerted instantly.</p>
        
        <div 
          className="sg-sos-btn-main"
          onMouseDown={startSOSHold}
          onMouseUp={cancelSOSHold}
          onMouseLeave={cancelSOSHold}
          onTouchStart={startSOSHold}
          onTouchEnd={cancelSOSHold}
          style={{ position: 'relative' }}
        >
          {/* Progress Ring during Hold */}
          {isHoldingSOS && (
            <svg style={{ position: 'absolute', top: '-10px', left: '-10px', width: '220px', height: '220px', transform: 'rotate(-90deg)' }}>
              <circle
                cx="110" cy="110" r="105"
                fill="none"
                stroke="rgba(255,255,255,0.3)"
                strokeWidth="10"
              />
              <motion.circle
                cx="110" cy="110" r="105"
                fill="none"
                stroke="white"
                strokeWidth="10"
                strokeDasharray="660"
                initial={{ strokeDashoffset: 660 }}
                animate={{ strokeDashoffset: 0 }}
                transition={{ duration: 3, ease: "linear" }}
              />
            </svg>
          )}
          <span className="hold-text">{isHoldingSOS ? sosCountdown : 'CLICK & HOLD'}</span>
          <span style={{color: 'rgba(255, 255, 255, 0.85)', fontSize: '0.75rem', fontWeight: 800, marginTop: '5px'}}>FOR SOS</span>
        </div>
        {isHoldingSOS && <div className="sg-sos-countdown"><div className="sg-countdown-val">{sosCountdown}</div><p>Activating SOS...</p></div>}
      </div>

      <div className="sg-card sg-voice-card" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: settings.shakeToAlert ? '1px solid var(--sg-primary)' : '1px solid var(--sg-border)'}}>
        <div className="sg-card-title">
          <div style={{width: '40px', height: '40px', borderRadius: '8px', background: settings.shakeToAlert ? 'rgba(139, 92, 246, 0.1)' : '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative'}}>
            <Zap size={20} color={settings.shakeToAlert ? "#8B5CF6" : "#9CA3AF"} />
            {settings.shakeToAlert && <div className="pulse-icon" style={{position: 'absolute', top: '-2px', right: '-2px', width: '8px', height: '8px', background: '#10B981', borderRadius: '50%'}}></div>}
          </div>
          <div>
            <h3>Shake to Alert</h3>
            <p>{settings.shakeToAlert ? 'Active: Shake phone 3 times to trigger SOS' : 'Enable to trigger alert by shaking phone'}</p>
          </div>
        </div>
        <div className={`toggle-switch ${settings.shakeToAlert ? 'on' : ''}`} onClick={() => setSettings({...settings, shakeToAlert: !settings.shakeToAlert})}>
          <div className="toggle-knob"></div>
        </div>
      </div>

      <div className="sg-action-grid">
         <div className="sg-card action-card-hover" onClick={() => {setShowLocationSuccess(true); confetti({particleCount: 100, spread: 70});}} style={{cursor: 'pointer'}}>
           <div className="sg-card-title">
             <div className="icon-box" style={{background: 'linear-gradient(135deg, #0EA5E9, #38BDF8)'}}><Share2 size={24} color="white" /></div>
             <div><h4 style={{margin: 0, fontSize: '1.1rem'}}>Share Location</h4><p style={{fontSize: '0.8rem', color: '#6B7280'}}>Broadcast Live GPS</p></div>
           </div>
           <button className="sg-action-btn" onClick={(e) => {e.stopPropagation(); setShowLocationSuccess(true); confetti({particleCount: 100, spread: 70});}} style={{background: 'linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%)', border: 'none', color: 'white', marginTop: '18px', boxShadow: '0 4px 15px rgba(14, 165, 233, 0.25)'}}>Share Now</button>
         </div>
         
         <div className="sg-card action-card-hover" onClick={() => setShowFakeCall(true)} style={{cursor: 'pointer'}}>
           <div className="sg-card-title">
             <div className="icon-box" style={{background: 'linear-gradient(135deg, #10B981, #34D399)'}}><PhoneCall size={24} color="white" /></div>
             <div><h4 style={{margin: 0, fontSize: '1.1rem'}}>Fake Call</h4><p style={{fontSize: '0.8rem', color: '#6B7280'}}>Prank/Safety Call</p></div>
           </div>
           <button className="sg-action-btn" onClick={(e) => {e.stopPropagation(); setShowFakeCall(true);}} style={{background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)', border: 'none', color: 'white', marginTop: '18px', boxShadow: '0 4px 15px rgba(16, 185, 129, 0.25)'}}>Start Call</button>
         </div>

         <div className="sg-card action-card-hover" onClick={handleFakePowerOff} style={{cursor: 'pointer'}}>
           <div className="sg-card-title">
             <div className="icon-box" style={{background: 'linear-gradient(135deg, #F43F5E, #FB7185)'}}><Power size={24} color="white" /></div>
             <div><h4 style={{margin: 0, fontSize: '1.1rem'}}>Fake Power Off</h4><p style={{fontSize: '0.8rem', color: '#6B7280'}}>Disguise Phone</p></div>
           </div>
           <button className="sg-action-btn" style={{background: 'linear-gradient(135deg, #F43F5E 0%, #DC2626 100%)', border: 'none', color: 'white', marginTop: '18px', boxShadow: '0 4px 15px rgba(244, 63, 94, 0.25)'}}>Power Off</button>
         </div>
      </div>

      <div className="sg-card">
         <div style={{display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '25px'}}><div style={{width: '40px', height: '40px', borderRadius: '10px', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Phone size={20} color="var(--primary)" /></div><div><h3>Emergency Helplines</h3><p>Quick access</p></div></div>
         <div className="sg-helpline-grid">
            <div className="sg-helpline-card"><h4>Women Helpline</h4><span>1091</span></div>
            <div className="sg-helpline-card"><h4>Police</h4><span>100</span></div>
            <div className="sg-helpline-card"><h4>Ambulance</h4><span>108</span></div>
            <div className="sg-helpline-card"><h4>Abuse Help</h4><span>181</span></div>
         </div>
      </div>
    </div>
  );

  const renderContacts = () => (
    <div className="sg-main-content">
       <div className="sg-card">
          <div className="sg-contacts-header" style={{display: 'flex', justifyContent: 'space-between', marginBottom: '20px'}}>
             <div><h3>Trusted Contacts</h3><p>{friends.length} Connected</p></div>
             <button className="sg-btn-blue" style={{width: 'auto', padding: '10px 20px'}} onClick={() => setShowAddFriend(true)}>+ Add</button>
          </div>
          {friends.map((f, i) => (
             <div key={i} className="sg-contact-row" style={{display: 'flex', alignItems: 'center', gap: '20px', padding: '15px', border: '1px solid #F3F4F6', borderRadius: '12px', marginBottom: '10px'}}>
                <div className="sg-contact-avatar" style={{width: '40px', height: '40px', background: '#8B5CF6', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900}}>{f.name.charAt(0)}</div>
                <div style={{flex: 1}}><h4>{f.name}</h4><p style={{fontSize: '0.8rem', color: '#6B7280'}}>{f.phone}</p></div>
                <button className="sg-icon-btn" style={{background: '#FEE2E2', border: 'none', padding: '8px', borderRadius: '8px', color: '#EF4444'}} onClick={() => setFriends(friends.filter((_, idx) => idx !== i))}><Trash2 size={16} /></button>
             </div>
          ))}
       </div>
    </div>
  );

  const renderSettings = () => (
    <div className="sg-main-content" style={{maxWidth: '700px'}}>
       <div className="sg-card">
          <h3>SafeGuard Settings</h3>
          <div className="sg-settings-list" style={{marginTop: '20px'}}>
             <div className="sg-setting-item" style={{display: 'flex', justifyContent: 'space-between', padding: '15px 0', borderBottom: '1px solid #F3F4F6'}}>
                <div><h4>SOS Codeword</h4><p style={{fontSize: '0.8rem', color: '#6B7280'}}>Trigger SOS by saying this word</p></div>
                <input type="text" value={codeword} onChange={e => setCodeword(e.target.value.toUpperCase())} className="sg-input" style={{width: '120px', textAlign: 'center'}} />
             </div>
             {[
               { title: 'Siren Alarm', key: 'alertSound' },
               { title: 'Auto Location Sharing', key: 'autoLocation' },
               { title: 'Bluetooth Mesh Simulation', key: 'bluetoothMesh' },
               { title: 'Voice SOS Recording', key: 'voiceActivation' }
             ].map((s, i) => (
               <div key={i} className="sg-setting-item" style={{display: 'flex', justifyContent: 'space-between', padding: '15px 0', borderBottom: '1px solid #F3F4F6'}}>
                  <h4>{s.title}</h4>
                  <div className={`toggle-switch ${settings[s.key] ? 'on' : ''}`} onClick={() => setSettings({...settings, [s.key]: !settings[s.key]})}><div className="toggle-knob"></div></div>
               </div>
             ))}
          </div>
          <button onClick={logout} className="sg-btn-blue" style={{background: '#EF4444', marginTop: '30px'}}>Logout SafeGuard</button>
       </div>
    </div>
  );

  return (
    <div className="sg-layout">
      {isFakePowerOff && (
        <div className="fake-power-off-screen" onDoubleClick={() => setIsFakePowerOff(false)}>
           <div className="power-off-spinner"></div>
           <p style={{fontSize: '0.9rem', opacity: 0.5}}>Shutting down...</p>
        </div>
      )}
      
      {/* Responsive Top Header */}
      <header className="app-header">
        <div className="header-left">
          <Logo size={32} showText={false} />
          <div className="logo-text">
            <h1 className="app-title">SafeGuard</h1>
            <p className="desktop-only subtitle">Your Personal Safety Companion</p>
          </div>
        </div>

        {/* Desktop inline nav links */}
        <nav className="desktop-nav">
          <button className={`nav-link ${activeTab === 'home' ? 'active' : ''}`} onClick={() => setActiveTab('home')}>
            <Home size={18} />
            <span>Home</span>
          </button>
          <button className={`nav-link ${activeTab === 'map' ? 'active' : ''}`} onClick={() => setActiveTab('map')}>
            <MapIcon size={18} />
            <span>Safe Map</span>
          </button>
          <button className={`nav-link ${activeTab === 'contacts' ? 'active' : ''}`} onClick={() => setActiveTab('contacts')}>
            <Users size={18} />
            <span>Contacts</span>
          </button>
          <button className={`nav-link ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>
            <Settings size={18} />
            <span>Settings</span>
          </button>
        </nav>

        <div className="header-right">
          <button className="theme-toggle-icon" onClick={toggleTheme}>
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <div className="avatar-small">
            {firstName.charAt(0)}
          </div>
          <button className="logout-btn desktop-only" onClick={logout} title="Logout">
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Main Tab Screen Area */}
      <div className="tab-view-container">
        {activeTab === 'home' && renderHome()}
        {activeTab === 'map' && <MapExplorer />}
        {activeTab === 'contacts' && renderContacts()}
        {activeTab === 'settings' && renderSettings()}
      </div>

      {/* Mobile Bottom Navigation Tab Bar */}
      <nav className="mobile-bottom-nav">
        <button className={`nav-tab-btn ${activeTab === 'home' ? 'active' : ''}`} onClick={() => setActiveTab('home')}>
          <Home size={20} />
          <span>Home</span>
        </button>
        <button className={`nav-tab-btn ${activeTab === 'map' ? 'active' : ''}`} onClick={() => setActiveTab('map')}>
          <MapIcon size={20} />
          <span>Safe Map</span>
        </button>
        <button className={`nav-tab-btn ${activeTab === 'contacts' ? 'active' : ''}`} onClick={() => setActiveTab('contacts')}>
          <Users size={20} />
          <span>Contacts</span>
        </button>
        <button className={`nav-tab-btn ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>
          <Settings size={20} />
          <span>Settings</span>
        </button>
      </nav>

      <AnimatePresence>
        {showSOSSuccess && (
          <div className="sg-modal-overlay">
             <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="sg-modal" style={{textAlign: 'center'}}>
                <div style={{width: '80px', height: '80px', background: '#DCFCE7', color: '#16A34A', borderRadius: '50%', margin: '0 auto 24px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><AlertCircle size={40} /></div>
                <h2 style={{fontSize: '1.8rem', fontWeight: 900}}>SOS ACTIVE</h2>
                <p>Siren, Flashlight & Recording are RUNNING.</p>
                <button className="sg-btn-blue" style={{background: '#EF4444'}} onClick={stopSOSExtras}>STOP ALERT</button>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showLocationSuccess && (
          <div className="sg-modal-overlay">
             <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="sg-modal" style={{textAlign: 'center'}}>
                <div style={{width: '80px', height: '80px', background: '#DCFCE7', color: '#16A34A', borderRadius: '50%', margin: '0 auto 24px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><CheckCircle size={40} /></div>
                <h2 style={{fontSize: '1.8rem', fontWeight: 900}}>Location Shared!</h2>
                <div style={{background: '#F9FAFB', padding: '15px', borderRadius: '12px', margin: '15px 0', textAlign: 'left'}}>
                  <p style={{fontSize: '0.85rem', fontWeight: 700, margin: '0 0 8px 0'}}>Message sent to:</p>
                  {friends.map((f, i) => (
                    <div key={i} style={{fontSize: '0.8rem', color: '#6B7280', display: 'flex', justifyContent: 'space-between'}}>
                      <span>• {f.name}</span>
                      <span>{f.phone}</span>
                    </div>
                  ))}
                </div>
                <p style={{color: '#6B7280', fontSize: '0.85rem', marginBottom: '20px'}}>Your live GPS coordinates have been broadcasted successfully.</p>
                <button className="sg-btn-blue" onClick={() => setShowLocationSuccess(false)}>Dismiss</button>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showFakeCall && (
          <div className="sg-modal-overlay" style={{ padding: 0 }}>
             <motion.div initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="fake-call-bg" style={{ color: 'white', textAlign: 'center', height: '100%', width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0' }}>
                <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}>
                  <div style={{width: '120px', height: '120px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.08)', border: '1px solid rgba(255, 255, 255, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px'}}>
                    <User size={64} color="rgba(255, 255, 255, 0.8)" />
                  </div>
                  <h1 style={{fontSize: '2.8rem', margin: '0', fontWeight: '700', letterSpacing: '-0.02em'}}>Mom</h1>
                  <p style={{color: 'rgba(255, 255, 255, 0.5)', fontSize: '1.15rem', marginTop: '8px', fontWeight: '500'}}>Aparajita Safe Call...</p>
                </div>
                
                <div style={{paddingBottom: '120px', display: 'flex', justifyContent: 'space-around', width: '100%', maxWidth: '320px', margin: '0 auto'}}>
                  <div style={{textAlign: 'center'}}>
                    <div onClick={() => setShowFakeCall(false)} className="call-btn-circle" style={{ background: '#EF4444', boxShadow: '0 0 30px rgba(239, 68, 68, 0.4)' }}><X size={32} /></div>
                    <p style={{marginTop: '12px', fontSize: '0.85rem', fontWeight: '600', color: 'rgba(255, 255, 255, 0.6)'}}>Decline</p>
                  </div>
                  <div style={{textAlign: 'center'}}>
                    <div onClick={() => setShowFakeCall(false)} className="call-btn-circle" style={{ background: '#10B981', boxShadow: '0 0 30px rgba(16, 185, 129, 0.4)' }}><Phone size={32} /></div>
                    <p style={{marginTop: '12px', fontSize: '0.85rem', fontWeight: '600', color: 'rgba(255, 255, 255, 0.6)'}}>Accept</p>
                  </div>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAddFriend && (
          <div className="sg-modal-overlay">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="sg-modal">
              <h3>Add Contact</h3>
              <form className="sg-input-group" style={{marginTop: '20px'}} onSubmit={(e) => {e.preventDefault(); setFriends([...friends, {...newFriend}]); setShowAddFriend(false);}}>
                <input type="text" placeholder="Name" className="sg-input" required onChange={e => setNewFriend({...newFriend, name: e.target.value})} style={{width: '100%'}} />
                <input type="tel" placeholder="Phone" className="sg-input" style={{marginTop: '10px', width: '100%'}} required onChange={e => setNewFriend({...newFriend, phone: e.target.value})} />
                <button type="submit" className="sg-btn-blue" style={{marginTop: '20px', width: '100%'}}>Save</button>
                <button type="button" className="sg-btn-blue" style={{background: '#eee', color: '#333', marginTop: '10px', width: '100%'}} onClick={() => setShowAddFriend(false)}>Cancel</button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Dashboard;
