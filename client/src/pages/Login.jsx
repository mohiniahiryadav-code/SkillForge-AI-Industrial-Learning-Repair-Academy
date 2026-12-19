import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowUpRight, ShieldCheck } from 'lucide-react';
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
    <div className="min-h-screen bg-[#F4F4F2] flex items-center justify-center p-4">
      <div className="max-w-4xl w-full grid md:grid-cols-2 rounded-3xl overflow-hidden bg-white border border-[#E5E5E2] shadow-elevated">
        {/* Left Futuristic Monochrome Panel */}
        <div className="bg-[#EDEDEB] text-[#0A0A0A] p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-2.5 mb-8">
              <div className="w-8 h-8 rounded-lg bg-[#0A0A0A] text-white flex items-center justify-center font-bold text-xs">
                SF
              </div>
              <span className="font-bold text-sm tracking-[0.14em] uppercase">SKILLFORGE AI</span>
            </div>

            <span className="inline-block px-3 py-1 rounded-full bg-white border border-[#DCDCD7] text-[10px] font-mono uppercase tracking-[0.15em] text-[#737373] mb-4">
              NEXT GENERATION
            </span>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.05] uppercase">
              VISION.
              <br />
              REIMAGINED.
              <br />
              <span className="text-[#737373]">ACADEMY.</span>
            </h1>

            <div className="w-10 h-0.5 bg-[#0A0A0A] my-5" />

            <p className="text-sm text-[#525252] leading-relaxed max-w-xs">
              AI-powered smart glasses &amp; industrial maintenance training that sees more, guides repairs, and keeps technicians ahead.
            </p>
          </div>

          <div className="relative z-10 mt-8 pt-6 border-t border-[#DCDCD7] space-y-2.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#737373]">Quick Demo Accounts</div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('learner@skillforge.ai')}
                className="px-3 py-2 rounded-xl bg-white hover:bg-[#0A0A0A] hover:text-white border border-[#DCDCD7] text-xs font-medium text-left transition-colors"
              >
                <div className="font-semibold">Learner</div>
                <div className="text-[10px] opacity-70">Alex Rivera</div>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('trainer@skillforge.ai')}
                className="px-3 py-2 rounded-xl bg-white hover:bg-[#0A0A0A] hover:text-white border border-[#DCDCD7] text-xs font-medium text-left transition-colors"
              >
                <div className="font-semibold">Trainer</div>
                <div className="text-[10px] opacity-70">Marcus Vance</div>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin@skillforge.ai')}
                className="px-3 py-2 rounded-xl bg-white hover:bg-[#0A0A0A] hover:text-white border border-[#DCDCD7] text-xs font-medium text-left transition-colors"
              >
                <div className="font-semibold">Admin</div>
                <div className="text-[10px] opacity-70">Elena Rostova</div>
              </button>
            </div>
            <div className="text-[11px] text-[#737373] flex items-center gap-1.5 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0A0A0A]" />
              Role-based access control enforced on API &amp; UI
            </div>
          </div>
        </div>

        {/* Right Sign In Form */}
        <div className="p-8 sm:p-10 bg-white flex flex-col justify-center">
          <h2 className="text-2xl font-bold text-[#0A0A0A] mb-1">Sign In</h2>
          <p className="text-sm text-[#737373] mb-6">Access your smart-glasses lab, knowledge bank, and courses.</p>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#737373] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#737373] absolute left-3.5 top-3" />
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
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#737373] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#737373] absolute left-3.5 top-3" />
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

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-between pl-6 pr-2 py-2 rounded-full bg-[#0A0A0A] text-white text-sm font-medium hover:bg-[#262626] transition-colors disabled:opacity-50"
            >
              <span>{submitting ? 'Signing In...' : 'Sign In to SkillForge AI'}</span>
              <span className="w-8 h-8 rounded-full bg-white text-[#0A0A0A] flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </button>
          </form>

          <p className="text-sm text-[#737373] mt-6 text-center">
            New technician?{' '}
            <Link to="/register" className="text-[#0A0A0A] font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
