import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { BarChart3, Users, GraduationCap, Film, Camera } from 'lucide-react';
import { api } from '../api/client';

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/analytics')
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center text-muted">Loading analytics...</div>;
  if (!data) return <div className="p-8 text-center text-danger">Unable to load analytics.</div>;

  const { kpis, topVideos = [], categoryDistribution = [], learnerTable = [] } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-primary" />
          Trainer &amp; Admin Analytics
        </h1>
        <p className="text-sm text-muted mt-1">
          Platform-wide learner progress, assessment averages, video engagement, and live lab usage.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="industrial-card p-4">
          <div className="text-xs text-muted flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> Learners (Active)</div>
          <div className="text-2xl font-bold text-ink mt-1">{kpis.totalLearners} ({kpis.activeLearners})</div>
        </div>
        <div className="industrial-card p-4">
          <div className="text-xs text-muted flex items-center gap-1.5"><GraduationCap className="w-3.5 h-3.5" /> Courses / Avg Completion</div>
          <div className="text-2xl font-bold text-ink mt-1">{kpis.totalCourses} • {kpis.avgCompletion}%</div>
        </div>
        <div className="industrial-card p-4">
          <div className="text-xs text-muted flex items-center gap-1.5"><Film className="w-3.5 h-3.5" /> Videos / Avg Score</div>
          <div className="text-2xl font-bold text-ink mt-1">{kpis.totalVideos} • {kpis.avgAssessmentScore}%</div>
        </div>
        <div className="industrial-card p-4">
          <div className="text-xs text-muted flex items-center gap-1.5"><Camera className="w-3.5 h-3.5" /> Live Lab Sessions</div>
          <div className="text-2xl font-bold text-ink mt-1">{kpis.totalSessions}</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="industrial-card p-5 space-y-3">
          <h2 className="font-bold text-ink text-sm">Most-Viewed Repair Videos</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topVideos.map((v) => ({ name: v.title.slice(0, 20), views: v.views }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E6DF" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="views" fill="#123F36" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="industrial-card p-5 space-y-3">
          <h2 className="font-bold text-ink text-sm">Machine Knowledge Bank Coverage</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryDistribution.slice(0, 8).map((c) => ({ name: c.category.split(' ')[0], count: c.count }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E6DF" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#E3B341" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="industrial-card p-5 space-y-3">
        <h2 className="font-bold text-ink">Learner Performance Overview</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E6DF] text-muted uppercase font-mono">
                <th className="py-2 pr-4">Learner</th>
                <th className="py-2 pr-4">Field</th>
                <th className="py-2 pr-4">Level</th>
                <th className="py-2 pr-4">Courses</th>
                <th className="py-2">Avg Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1EC]">
              {learnerTable.map((l) => (
                <tr key={l._id}>
                  <td className="py-2.5 pr-4 font-semibold text-ink">{l.name} <span className="text-muted font-normal">({l.email})</span></td>
                  <td className="py-2.5 pr-4">{l.field}</td>
                  <td className="py-2.5 pr-4">{l.level}</td>
                  <td className="py-2.5 pr-4 font-mono">{l.enrolledCount}</td>
                  <td className="py-2.5 font-mono text-primary font-semibold">{l.avgProgress}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
