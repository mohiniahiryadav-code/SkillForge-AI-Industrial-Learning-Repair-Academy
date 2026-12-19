import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, Award, CheckCircle2 } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function MyProgress() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard')
      .then(setDashboard)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center text-muted">Loading progress...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-ink" />
          My Learning Progress
        </h1>
        <p className="text-sm text-muted mt-1">
          Track enrolled courses, completed lessons, and earned milestones.
        </p>
      </div>

      {/* Earned Badges */}
      <div className="industrial-card p-5 space-y-3">
        <h2 className="font-bold text-ink flex items-center gap-2">
          <Award className="w-4 h-4 text-ink" /> Milestones ({user?.badges?.length || 0})
        </h2>
        <div className="flex flex-wrap gap-3">
          {(user?.badges || []).map((b, i) => (
            <div key={i} className="px-3.5 py-2 rounded-full bg-background border border-[#DCDCD7] text-xs font-semibold text-ink flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-ink" />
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
            No courses enrolled yet. <Link to="/academy" className="text-ink font-semibold hover:underline">Explore Academy</Link>
          </p>
        ) : (
          <div className="space-y-3">
            {dashboard.continueLearning.map((p) => (
              <Link
                key={p._id}
                to={`/academy/${p.course?.slug}`}
                className="block p-4 rounded-xl bg-background border border-[#E5E5E2] hover:border-[#0A0A0A]"
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-ink text-sm">{p.course?.title}</span>
                  <span className="font-mono text-xs text-ink font-semibold">{p.progressPercentage}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#E5E5E0] overflow-hidden">
                  <div className="h-full bg-[#0A0A0A] rounded-full" style={{ width: `${p.progressPercentage}%` }} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
