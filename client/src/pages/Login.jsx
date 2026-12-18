import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Factory, Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo(demoEmail) {
    setEmail(demoEmail);
    setPassword('SkillForge@2026');
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-4xl w-full grid md:grid-cols-2 industrial-card overflow-hidden shadow-elevated">
        <div className="bg-secondary text-white p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center text-ink">
                <Factory className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">SkillForge AI</h1>
                <p className="text-xs font-mono text-white/70">INDUSTRIAL LEARNING & REPAIR ACADEMY</p>
              </div>
            </div>

            <h2 className="text-2xl font-bold leading-snug mb-3">
              Practical Industrial Maintenance, Live Lab Streaming & AI Guidance.
            </h2>
            <p className="text-sm text-white/75 leading-relaxed">
              Built for apprentice technicians, factory operators, and maintenance trainers. Explore machines, diagnose
              faults, stream ESP32-CAM benches, and earn training-completion certificates.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-accent">Quick Demo Accounts</div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('learner@skillforge.ai')}
                className="px-2.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-left"
              >
                <div className="font-semibold">Learner</div>
                <div className="text-[10px] text-white/70">Alex Rivera</div>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('trainer@skillforge.ai')}
                className="px-2.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-left"
              >
                <div className="font-semibold">Trainer</div>
                <div className="text-[10px] text-white/70">Marcus Vance</div>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin@skillforge.ai')}
                className="px-2.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-left"
              >
                <div className="font-semibold">Admin</div>
                <div className="text-[10px] text-white/70">Elena Rostova</div>
              </button>
            </div>
            <div className="text-[11px] text-white/60 flex items-center gap-1.5 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-accent" />
              Role-based access control enforced on API & UI
            </div>
          </div>
        </div>

        <div className="p-8 bg-surface flex flex-col justify-center">
          <h2 className="text-2xl font-bold text-ink mb-1">Sign In</h2>
          <p className="text-sm text-muted mb-6">Access your training courses, knowledge bank, and live lab.</p>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-danger/10 border border-danger/30 text-danger text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-muted absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="technician@plant.com"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-muted absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting ? 'Signing In...' : 'Sign In to SkillForge AI'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-sm text-muted mt-6 text-center">
            New technician?{' '}
            <Link to="/register" className="text-primary font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
