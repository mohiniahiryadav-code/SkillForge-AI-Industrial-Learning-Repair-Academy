import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Factory, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const INDUSTRIAL_FIELDS = [
  'General Manufacturing',
  'Electrical Systems & Motors',
  'Conveyors & Packaging',
  'CNC & Machining',
  'Hydraulics & Pneumatics',
  'Robotics & Automation',
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'learner',
    industrialField: INDUSTRIAL_FIELDS[0],
    experienceLevel: 'Beginner',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-lg w-full industrial-card p-8 shadow-elevated">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-accent">
            <Factory className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-ink">Create SkillForge AI Account</h1>
            <p className="text-xs text-muted">Start your industrial maintenance learning path</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-danger/10 border border-danger/30 text-danger text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-muted mb-1">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Jordan Patel"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-muted mb-1">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="jordan@company.com"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-muted mb-1">Password (min 6 chars)</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-muted mb-1">Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="input-field"
              >
                <option value="learner">Learner / Worker</option>
                <option value="trainer">Trainer / Instructor</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-muted mb-1">Experience Level</label>
              <select
                value={form.experienceLevel}
                onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
                className="input-field"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-muted mb-1">Industrial Field</label>
            <select
              value={form.industrialField}
              onChange={(e) => setForm({ ...form, industrialField: e.target.value })}
              className="input-field"
            >
              {INDUSTRIAL_FIELDS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            {submitting ? 'Creating Account...' : 'Register & Enter Academy'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-sm text-muted mt-6 text-center">
          Already have an account?{' '}
          <Link to="/login" className="text-primary font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
