import React, { useState } from 'react';
import { Settings as SettingsIcon, Save, Lock } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Settings() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState({
    name: user?.name || '',
    industrialField: user?.profile?.industrialField || 'General Manufacturing',
    experienceLevel: user?.profile?.experienceLevel || 'Beginner',
    department: user?.profile?.department || '',
    jobTitle: user?.profile?.jobTitle || '',
    bio: user?.profile?.bio || '',
    skills: (user?.skills || []).join(', '),
  });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  async function saveProfile(e) {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      await api.put('/auth/profile', {
        ...profile,
        skills: profile.skills.split(',').map((s) => s.trim()).filter(Boolean),
      });
      await refreshUser();
      setMsg('Profile updated successfully.');
    } catch (error) {
      setErr(error.message);
    }
  }

  async function updatePassword(e) {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      const res = await api.put('/auth/password', passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      setMsg(res.message);
    } catch (error) {
      setErr(error.message);
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-primary" />
          Profile &amp; Account Settings
        </h1>
        <p className="text-sm text-muted mt-1">Manage your industrial specialization, skills, and credentials.</p>
      </div>

      {msg && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">{msg}</div>}
      {err && <div className="p-3 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm">{err}</div>}

      <form onSubmit={saveProfile} className="industrial-card p-6 space-y-4">
        <h2 className="font-bold text-ink">Technician Profile</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-muted mb-1">Full Name</label>
            <input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted mb-1">Industrial Field</label>
            <input
              value={profile.industrialField}
              onChange={(e) => setProfile({ ...profile, industrialField: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted mb-1">Experience Level</label>
            <select
              value={profile.experienceLevel}
              onChange={(e) => setProfile({ ...profile, experienceLevel: e.target.value })}
              className="input-field"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted mb-1">Job Title</label>
            <input value={profile.jobTitle} onChange={(e) => setProfile({ ...profile, jobTitle: e.target.value })} className="input-field" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-muted mb-1">Skills (comma separated)</label>
          <input value={profile.skills} onChange={(e) => setProfile({ ...profile, skills: e.target.value })} className="input-field" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-muted mb-1">Bio</label>
          <textarea rows={2} value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} className="input-field" />
        </div>
        <button type="submit" className="btn-primary">
          <Save className="w-4 h-4" /> Save Profile
        </button>
      </form>

      <form onSubmit={updatePassword} className="industrial-card p-6 space-y-4">
        <h2 className="font-bold text-ink flex items-center gap-2">
          <Lock className="w-4 h-4 text-primary" /> Change Password
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <input
            type="password"
            required
            placeholder="Current Password"
            value={passwords.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            className="input-field"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="New Password (min 6 chars)"
            value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            className="input-field"
          />
        </div>
        <button type="submit" className="btn-outline">
          Update Password
        </button>
      </form>
    </div>
  );
}
