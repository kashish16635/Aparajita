import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSafety } from '../context/SafetyContext';
import { 
  Camera, User, Mail, Phone, Save, ArrowLeft, 
  CheckCircle, Plus, Trash2, Star, UserCheck, X
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ProfileSettings = () => {
  const { user, updateProfile, emergencyContacts, addContact, deleteContact, setPrimaryContact } = useSafety();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    photo: user?.photo || null
  });
  const [showSuccess, setShowSuccess] = useState(false);
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', phone: '', relation: '' });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData({ ...formData, photo: reader.result });
      reader.readAsDataURL(file);
    }
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    updateProfile(formData);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleAddContact = () => {
    if (!newContact.name || !newContact.phone) return;
    addContact(newContact);
    setNewContact({ name: '', phone: '', relation: '' });
    setShowAddContact(false);
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <button className="back-btn" onClick={() => navigate('/')}>
          <ArrowLeft size={20} /><span>Back to Dashboard</span>
        </button>
        <h1>Profile & Settings</h1>
      </div>

      <div className="settings-grid">
        {/* LEFT: Profile Summary & Photo */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
          className="settings-card glass-panel profile-summary">
          <div className="photo-upload-section">
            <div className="profile-photo-container">
              {formData.photo
                ? <img src={formData.photo} alt="Profile" className="profile-preview-img" />
                : <div className="photo-placeholder"><User size={60} /></div>}
              <label htmlFor="photo-input" className="camera-badge">
                <Camera size={20} />
                <input id="photo-input" type="file" accept="image/*" onChange={handleImageChange} hidden />
              </label>
            </div>
            <h2>{formData.name || 'Your Name'}</h2>
            <p style={{ color: 'var(--glass-text-muted)', fontSize: '0.85rem' }}>{formData.email}</p>
          </div>

          <div className="safety-score">
            <span style={{ color: 'var(--glass-text-muted)', fontSize: '0.85rem' }}>Account Status</span>
            <div className="status-indicator">
              <CheckCircle size={16} />&nbsp;Verified Account
            </div>
          </div>
        </motion.div>

        {/* RIGHT: Edit Form + Emergency Contacts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Profile Edit Form */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
            className="settings-card glass-panel edit-form">
            <h3 style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <User size={20} /> Personal Information
            </h3>
            <form onSubmit={handleProfileSave}>
              <div className="form-group">
                <label><User size={16} /> Full Name</label>
                <input type="text" className="premium-input" value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label><Mail size={16} /> Email Address</label>
                <input type="email" className="premium-input" value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
              </div>
              <div className="form-group">
                <label><Phone size={16} /> Phone Number</label>
                <input type="tel" className="premium-input" value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })} required />
              </div>
              <button type="submit" className="premium-button save-btn">
                <Save size={18} /> Save Changes
              </button>
              <AnimatePresence>
                {showSuccess && (
                  <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="success-msg">
                    <CheckCircle size={16} /> Profile updated successfully!
                  </motion.p>
                )}
              </AnimatePresence>
            </form>
          </motion.div>

          {/* Emergency Contacts */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0, transition: { delay: 0.1 } }}
            className="settings-card glass-panel">
            <div className="contacts-header">
              <div>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <UserCheck size={20} /> Emergency Contacts
                </h3>
                <p className="contacts-sub">SOS alerts will be sent to these contacts</p>
              </div>
              <button className="add-contact-btn" onClick={() => setShowAddContact(!showAddContact)}>
                <Plus size={18} /> Add Contact
              </button>
            </div>

            {/* Add Contact Form */}
            <AnimatePresence>
              {showAddContact && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }} className="add-contact-form">
                  <input className="premium-input" placeholder="Contact Name" value={newContact.name}
                    onChange={(e) => setNewContact({ ...newContact, name: e.target.value })} />
                  <input className="premium-input" placeholder="+91 XXXXX XXXXX" value={newContact.phone}
                    onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })} />
                  <input className="premium-input" placeholder="Relation (e.g., Mom, Friend)"
                    value={newContact.relation}
                    onChange={(e) => setNewContact({ ...newContact, relation: e.target.value })} />
                  <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                    <button className="premium-button" style={{ flex: 1, padding: '10px' }} onClick={handleAddContact}>
                      <Plus size={16} /> Save Contact
                    </button>
                    <button className="cancel-contact-btn" onClick={() => setShowAddContact(false)}>
                      <X size={16} />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Contact List */}
            <div className="contacts-list">
              {emergencyContacts.length === 0 ? (
                <div className="empty-contacts">
                  <UserCheck size={40} style={{ opacity: 0.3 }} />
                  <p>No emergency contacts yet. Add one above.</p>
                </div>
              ) : (
                emergencyContacts.map((contact) => (
                  <motion.div key={contact.id} layout initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className={`contact-item ${contact.isPrimary ? 'primary-contact' : ''}`}>
                    <div className="contact-avatar">
                      {contact.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="contact-details">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="contact-name">{contact.name}</span>
                        {contact.isPrimary && (
                          <span className="primary-badge"><Star size={12} /> SOS Primary</span>
                        )}
                      </div>
                      <span className="contact-phone">{contact.phone}</span>
                      {contact.relation && <span className="contact-relation">{contact.relation}</span>}
                    </div>
                    <div className="contact-actions">
                      {!contact.isPrimary && (
                        <button className="action-btn star-btn" title="Set as Primary"
                          onClick={() => setPrimaryContact(contact.id)}>
                          <Star size={16} />
                        </button>
                      )}
                      <button className="action-btn delete-btn" title="Delete Contact"
                        onClick={() => deleteContact(contact.id)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettings;
