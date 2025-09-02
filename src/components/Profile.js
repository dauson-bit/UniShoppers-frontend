import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';
import './Profile.css';

const Profile = () => {
  const { isAuthenticated, user, showLogin } = useAuth();
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editData, setEditData] = useState({});

  useEffect(() => {
    if (!isAuthenticated) {
      showLogin();
      return;
    }
    
    fetchProfile();
  }, [isAuthenticated, showLogin]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const profileData = await apiService.getProfile();
      setProfile(profileData);
      setEditData({
        first_name: profileData.first_name || '',
        last_name: profileData.last_name || '',
        username: profileData.username || '',
        theme_mode: profileData.theme_mode || 'light'
      });
    } catch (err) {
      setError('Failed to load profile');
      console.error('Profile fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setError('');
    setSuccess('');
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData({
      first_name: profile.first_name || '',
      last_name: profile.last_name || '',
      username: profile.username || '',
      theme_mode: profile.theme_mode || 'light'
    });
    setError('');
    setSuccess('');
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      
      const updatedProfile = await apiService.updateProfile(editData);
      setProfile(updatedProfile);
      setIsEditing(false);
      setSuccess('Profile updated successfully!');
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field, value) => {
    setEditData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (!isAuthenticated) {
    return null;
  }

  if (loading) {
    return (
      <div className="profile-container">
        <div className="profile-loading">
          <div className="loading-spinner"></div>
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="profile-container">
        <div className="profile-error">
          <p>Failed to load profile</p>
          <button onClick={fetchProfile} className="retry-btn">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="profile-avatar">
          <div className="avatar-circle">
            {profile.first_name?.[0]?.toUpperCase() || profile.username?.[0]?.toUpperCase() || '👤'}
          </div>
        </div>
        <div className="profile-title">
          <h1>My Profile</h1>
          <p className="profile-subtitle">Manage your account information</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <span className="alert-icon">⚠️</span>
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          <span className="alert-icon">✅</span>
          {success}
        </div>
      )}

      <div className="profile-card">
        <div className="profile-section">
          <div className="section-header">
            <h3>Personal Information</h3>
            {!isEditing ? (
              <button onClick={handleEdit} className="edit-btn">
                ✏️ Edit
              </button>
            ) : (
              <div className="edit-actions">
                <button onClick={handleCancel} className="cancel-btn" disabled={saving}>
                  Cancel
                </button>
                <button onClick={handleSave} className="save-btn" disabled={saving}>
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            )}
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label>First Name</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editData.first_name}
                  onChange={(e) => handleInputChange('first_name', e.target.value)}
                  className="form-input"
                />
              ) : (
                <div className="form-display">{profile.first_name || 'Not set'}</div>
              )}
            </div>

            <div className="form-group">
              <label>Last Name</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editData.last_name}
                  onChange={(e) => handleInputChange('last_name', e.target.value)}
                  className="form-input"
                />
              ) : (
                <div className="form-display">{profile.last_name || 'Not set'}</div>
              )}
            </div>

            <div className="form-group">
              <label>Username</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editData.username}
                  onChange={(e) => handleInputChange('username', e.target.value)}
                  className="form-input"
                />
              ) : (
                <div className="form-display">{profile.username}</div>
              )}
            </div>
          </div>
        </div>

        <div className="profile-section">
          <h3>Account Information</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Email</label>
              <div className="form-display readonly">
                {profile.email}
                <span className="readonly-badge">Cannot be changed</span>
              </div>
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <div className="form-display readonly">
                {profile.phone_number || 'Not set'}
                <span className="readonly-badge">Cannot be changed</span>
              </div>
            </div>
          </div>
        </div>

        <div className="profile-section">
          <h3>Location</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Region</label>
              <div className="form-display readonly">
                {profile.region?.name || 'Not set'}
                <span className="readonly-badge">Cannot be changed</span>
              </div>
            </div>

            <div className="form-group">
              <label>University</label>
              <div className="form-display readonly">
                {profile.university?.name || 'Not set'}
                <span className="readonly-badge">Cannot be changed</span>
              </div>
            </div>
          </div>
        </div>

        <div className="profile-section">
          <h3>Preferences</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Theme Mode</label>
              {isEditing ? (
                <select
                  value={editData.theme_mode}
                  onChange={(e) => handleInputChange('theme_mode', e.target.value)}
                  className="form-select"
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              ) : (
                <div className="form-display">
                  {profile.theme_mode === 'dark' ? '🌙 Dark' : '☀️ Light'}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
