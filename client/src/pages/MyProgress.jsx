import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, Award, CheckCircle2, Clock } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function MyProgress() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/dashboard'), api.get('/assessments/my/attempts')])
      .then(([dash, att]) => {
        setDashboard(dash);
        setAttempts(att.attempts || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center text-muted">Loading progress...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-primary" />
          My Learning Progress
        </h1>
        <p className="text-sm text-muted mt-1">
          Track enrolled courses, earned badges, and assessment attempt history.
        </p>
      </div>

      {/* Earned Badges */}
      <div className="industrial-card p-5 space-y-3">
        <h2 className="font-bold text-ink flex items-center gap-2">
          <Award className="w-4 h-4 text-accent" /> Earned Badges ({user?.badges?.length || 0})
        </h2>
        <div className="flex flex-wrap gap-3">
          {(user?.badges || []).map((b, i) => (
            <div key={i} className="px-3.5 py-2 rounded-xl bg-accent/15 border border-accent/40 text-xs font-semibold text-ink flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-primary" />
              {b.title}
            </div>
          ))}
        </div>
      </div>

      {/* Course Progress */}
      <div className="industrial-card p-5 space-y-4">
        <h2 className="font-bold text-ink">Enrolled Courses</h2>
        {(dashboard?.continueLearning || []).length === 0 ? (
          <p className="text-sm text-muted">
            No courses enrolled yet. <Link to="/academy" className="text-primary font-semibold hover:underline">Explore Academy</Link>
          </p>
        ) : (
          <div className="space-y-3">
            {dashboard.continueLearning.map((p) => (
              <Link
                key={p._id}
                to={`/academy/${p.course?.slug}`}
                className="block p-4 rounded-xl bg-background border border-[#E6EBE4] hover:border-primary"
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-ink text-sm">{p.course?.title}</span>
                  <span className="font-mono text-xs text-primary font-semibold">{p.progressPercentage}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#E2E6DF] overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${p.progressPercentage}%` }} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Assessment History */}
      <div className="industrial-card p-5 space-y-3">
        <h2 className="font-bold text-ink flex items-center gap-2">
          <Clock className="w-4 h-4 text-primary" /> Recent Assessment Attempts
        </h2>
        {attempts.length === 0 ? (
          <p className="text-sm text-muted">No assessment attempts recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E6DF] text-muted uppercase font-mono">
                  <th className="py-2 pr-4">Assessment</th>
                  <th className="py-2 pr-4">Score</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1EC]">
                {attempts.map((a) => (
                  <tr key={a._id}>
                    <td className="py-2.5 pr-4 font-medium text-ink">{a.assessment?.title}</td>
                    <td className="py-2.5 pr-4 font-mono">{a.score}%</td>
                    <td className="py-2.5 pr-4">
                      <span className={`badge-pill ${a.passed ? 'bg-emerald-100 text-emerald-700' : 'bg-danger/10 text-danger'}`}>
                        {a.passed ? 'Passed' : 'Did Not Pass'}
                      </span>
                    </td>
                    <td className="py-2.5 text-muted">{new Date(a.completedAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
