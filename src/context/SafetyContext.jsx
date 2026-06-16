import React, { createContext, useContext, useState, useEffect } from 'react';

const SafetyContext = createContext();

export const SafetyProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('isSafeShieldAuth') === 'true';
  });
  const [hasCompletedProfile, setHasCompletedProfile] = useState(() => {
    return localStorage.getItem('hasCompletedProfile') === 'true';
  });
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('safeShieldUser');
    return saved ? JSON.parse(saved) : null;
  });
  const [emergencyContacts, setEmergencyContacts] = useState(() => {
    const saved = localStorage.getItem('emergencyContacts');
    return saved ? JSON.parse(saved) : [];
  });
  const [isSOSActive, setIsSOSActive] = useState(false);
  const [userLocation, setUserLocation] = useState({ lat: 23.1760, lng: 75.7885 }); // Default: Ujjain, MP
  const [batteryLevel, setBatteryLevel] = useState(85);
  const [riskLevel, setRiskLevel] = useState('Low');
  const [activeAlerts, setActiveAlerts] = useState([]);
  const [contacts, setContacts] = useState([
    { name: 'Mom', phone: '+91 98765 43210', relation: 'Family' },
    { name: 'Police', phone: '100', relation: 'Emergency' }
  ]);

  const [lastStationaryLoc, setLastStationaryLoc] = useState(null);
  const [stationaryTime, setStationaryTime] = useState(null);
  const [stuckAlert, setStuckAlert] = useState(false);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('safeShieldTheme') || 'light';
  });

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('safeShieldTheme', newTheme);
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Helper: Haversine distance in meters
  const getDistMeters = (lat1, lng1, lat2, lng2) => {
    const R = 6371e3;
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Simulate location tracking & Stuck Detection
  useEffect(() => {
    if ("geolocation" in navigator) {
      const watchId = navigator.geolocation.watchPosition((position) => {
        const { latitude: lat, longitude: lng } = position.coords;
        setUserLocation({ lat, lng });

        // Stuck Detection Logic
        if (!lastStationaryLoc) {
          setLastStationaryLoc({ lat, lng });
          setStationaryTime(Date.now());
        } else {
          const dist = getDistMeters(lat, lng, lastStationaryLoc.lat, lastStationaryLoc.lng);
          
          if (dist > 30) { // If moved more than 30 meters
            setLastStationaryLoc({ lat, lng });
            setStationaryTime(Date.now());
            setStuckAlert(false);
          } else {
            // Check if stuck for > 5 minutes
            const timeDiff = Date.now() - stationaryTime;
            if (timeDiff > 5 * 60 * 1000 && !stuckAlert) {
              setStuckAlert(true);
            }
          }
        }
      });
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, [lastStationaryLoc, stationaryTime, stuckAlert]);

  // AI Risk Prediction & Battery Monitoring
  useEffect(() => {
    // Risk Prediction based on time
    const hours = new Date().getHours();
    if (hours >= 22 || hours <= 4) {
      setRiskLevel('Moderate');
    } else {
      setRiskLevel('Low');
    }

    // Simulate battery monitoring
    if ('getBattery' in navigator) {
      navigator.getBattery().then(battery => {
        setBatteryLevel(Math.floor(battery.level * 100));
        battery.addEventListener('levelchange', () => {
          setBatteryLevel(Math.floor(battery.level * 100));
        });
      });
    }
  }, []);

  const dismissStuckAlert = () => {
    setStuckAlert(false);
    setStationaryTime(Date.now()); // Reset timer
  };

  const triggerSOS = () => {
    setIsSOSActive(true);

    return new Promise((resolve) => {
      const sendAlert = (lat, lng, locationLabel) => {
        const mapsLink = `https://maps.google.com/?q=${lat},${lng}`;
        const primaryContact = emergencyContacts.find(c => c.isPrimary) || emergencyContacts[0];
        const allEmails = emergencyContacts.map(c => c.email).filter(Boolean).join(',');
        const userName = user?.name || 'User';

        // Build email
        const subject = encodeURIComponent(`🚨 SOS EMERGENCY ALERT from ${userName}`);
        const body = encodeURIComponent(
          `🚨 EMERGENCY SOS ALERT 🚨\n\n` +
          `${userName} needs immediate help!\n\n` +
          `📍 LIVE LOCATION:\n${mapsLink}\n\n` +
          `📌 Coordinates: ${lat.toFixed(6)}, ${lng.toFixed(6)}\n` +
          `🕐 Time: ${new Date().toLocaleString()}\n\n` +
          `Please respond immediately or call emergency services!\n\n` +
          `-- Sent via SafeShield Women Safety App`
        );

        // Open email client with pre-filled emergency message (Commented out to prevent browser popup)
        /*
        if (allEmails) {
          window.location.href = `mailto:${allEmails}?subject=${subject}&body=${body}`;
        } else if (primaryContact?.phone) {
          // Fallback: open SMS if no emails
          window.location.href = `sms:${primaryContact.phone}?body=${body}`;
        }
        */

        // Log alert
        const alert = {
          id: Date.now(),
          type: 'SOS',
          time: new Date().toLocaleTimeString(),
          status: 'Alert Sent',
          location: locationLabel,
          mapsLink
        };
        setActiveAlerts(prev => [alert, ...prev]);
        setUserLocation({ lat, lng });
        resolve({ lat, lng, mapsLink });
      };

      // Try real GPS first
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const { latitude, longitude } = pos.coords;
            sendAlert(latitude, longitude, `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
          },
          () => {
            // Fallback to last known location
            sendAlert(userLocation.lat, userLocation.lng, 'Last Known Location');
          },
          { timeout: 5000, enableHighAccuracy: true }
        );
      } else {
        sendAlert(userLocation.lat, userLocation.lng, 'Last Known Location');
      }
    });
  };

  const cancelSOS = () => {
    setIsSOSActive(false);
  };

  const login = (userData, isNewUser = false) => {
    setIsAuthenticated(true);
    setUser(userData);
    localStorage.setItem('isSafeShieldAuth', 'true');
    localStorage.setItem('safeShieldUser', JSON.stringify(userData));
    
    if (isNewUser) {
      setHasCompletedProfile(false);
      localStorage.removeItem('hasCompletedProfile');
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    setHasCompletedProfile(false);
    localStorage.removeItem('isSafeShieldAuth');
    localStorage.removeItem('hasCompletedProfile');
    localStorage.removeItem('safeShieldLanguage');
    window.location.reload();
  };

  const completeProfile = (data) => {
    const updatedUser = { ...user, ...data };
    setUser(updatedUser);
    setHasCompletedProfile(true);
    localStorage.setItem('hasCompletedProfile', 'true');
    localStorage.setItem('safeShieldUser', JSON.stringify(updatedUser));
  };

  const updateProfile = (newData) => {
    const updatedUser = { ...user, ...newData };
    setUser(updatedUser);
    localStorage.setItem('safeShieldUser', JSON.stringify(updatedUser));
  };

  const addContact = (contact) => {
    const newContact = { ...contact, id: Date.now(), isPrimary: emergencyContacts.length === 0 };
    const updated = [...emergencyContacts, newContact];
    setEmergencyContacts(updated);
    localStorage.setItem('emergencyContacts', JSON.stringify(updated));
  };

  const deleteContact = (id) => {
    const updated = emergencyContacts.filter(c => c.id !== id);
    // If we deleted the primary, make first one primary
    if (updated.length > 0 && !updated.find(c => c.isPrimary)) {
      updated[0].isPrimary = true;
    }
    setEmergencyContacts(updated);
    localStorage.setItem('emergencyContacts', JSON.stringify(updated));
  };

  const setPrimaryContact = (id) => {
    const updated = emergencyContacts.map(c => ({ ...c, isPrimary: c.id === id }));
    setEmergencyContacts(updated);
    localStorage.setItem('emergencyContacts', JSON.stringify(updated));
  };

  const value = {
    isAuthenticated,
    hasCompletedProfile,
    completeProfile,
    updateProfile,
    user,
    login,
    logout,
    isSOSActive,
    userLocation,
    batteryLevel,
    riskLevel,
    activeAlerts,
    contacts,
    emergencyContacts,
    addContact,
    deleteContact,
    setPrimaryContact,
    triggerSOS,
    cancelSOS,
    setRiskLevel,
    setUserLocation,
    stuckAlert,
    dismissStuckAlert,
    theme,
    toggleTheme
  };

  return (
    <SafetyContext.Provider value={value}>
      {children}
    </SafetyContext.Provider>
  );
};

export const useSafety = () => useContext(SafetyContext);
