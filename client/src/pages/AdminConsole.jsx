import React, { useEffect, useState } from 'react';
import { ShieldAlert, Users, Film, CheckCircle2 } from 'lucide-react';
import { api } from '../api/client';

export default function AdminConsole() {
  const [users, setUsers] = useState([]);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAdminData();
  }, []);

  async function loadAdminData() {
    setLoading(true);
    try {
      const [uRes, vRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/videos?includeUnapproved=true'),
      ]);
      setUsers(uRes.users || []);
      setVideos(vRes.videos || []);
    } finally {
      setLoading(false);
    }
  }

  async function changeRole(id, role) {
    const res = await api.patch(`/admin/users/${id}/role`, { role });
    setUsers((prev) => prev.map((u) => (u._id === id ? res.user : u)));
  }

  async function toggleActive(id, isActive) {
    const res = await api.patch(`/admin/users/${id}/status`, { isActive });
    setUsers((prev) => prev.map((u) => (u._id === id ? res.user : u)));
  }

  async function toggleVideoApproval(id, approved) {
    const res = await api.patch(`/videos/${id}/approve`, { approved });
    setVideos((prev) => prev.map((v) => (v._id === id ? res.video : v)));
  }

  if (loading) return <div className="p-8 text-center text-muted">Loading Admin Console...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-primary" />
          Admin Management Console
        </h1>
        <p className="text-sm text-muted mt-1">Manage user roles, account status, and training content approval.</p>
      </div>

      {/* User Management */}
      <div className="industrial-card p-5 space-y-4">
        <h2 className="font-bold text-ink flex items-center gap-2">
          <Users className="w-4 h-4 text-primary" /> Users &amp; Trainers ({users.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E6DF] text-muted uppercase font-mono">
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1EC]">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="py-2.5 pr-4 font-semibold text-ink">{u.name}</td>
                  <td className="py-2.5 pr-4 text-muted">{u.email}</td>
                  <td className="py-2.5 pr-4">
                    <select
                      value={u.role}
                      onChange={(e) => changeRole(u._id, e.target.value)}
                      className="border border-[#D4DBD3] rounded px-2 py-1 text-xs bg-white"
                    >
                      <option value="learner">learner</option>
                      <option value="trainer">trainer</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="py-2.5 pr-4">
                    <span className={`badge-pill ${u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-danger/10 text-danger'}`}>
                      {u.isActive ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="py-2.5">
                    <button
                      onClick={() => toggleActive(u._id, !u.isActive)}
                      className="btn-outline py-1 px-2.5 text-xs"
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Video Content Approval */}
      <div className="industrial-card p-5 space-y-4">
        <h2 className="font-bold text-ink flex items-center gap-2">
          <Film className="w-4 h-4 text-primary" /> Uploaded Video Moderation ({videos.length})
        </h2>
        <div className="space-y-2">
          {videos.map((v) => (
            <div key={v._id} className="p-3 rounded-lg bg-background border border-[#E6EBE4] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-bold text-ink">{v.title}</div>
                <div className="text-muted">
                  {v.dataBankCategory} • {v.machineCategory} • {v.instructorName}
                </div>
              </div>
              <button
                onClick={() => toggleVideoApproval(v._id, !v.approved)}
                className={v.approved ? 'btn-outline py-1 px-3 text-xs text-emerald-700' : 'btn-primary py-1 px-3 text-xs'}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {v.approved ? 'Approved' : 'Approve Video'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
