import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Film, Upload, Search, Play, ShieldAlert, X } from 'lucide-react';
import { api, assetUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import DemoVideoPlayer from '../components/DemoVideoPlayer';

const DATA_BANK_CATEGORIES = [
  'Machine Operation',
  'Machine Inspection',
  'Fault Detection',
  'Troubleshooting',
  'Component Replacement',
  'Preventive Maintenance',
  'Repair Demonstrations',
  'Safety Training',
];

export default function VideoDataBank() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [videos, setVideos] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [query, setQuery] = useState('');
  const [activeVideo, setActiveVideo] = useState(null);
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    dataBankCategory: 'Repair Demonstrations',
    machineCategory: 'Motors and Drives',
    component: '',
    repairTopic: '',
    skillLevel: 'Beginner',
    tags: '',
    safetyNotes: 'Follow Lockout/Tagout (LOTO) and wear PPE.',
    file: null,
  });

  useEffect(() => {
    loadVideos();
  }, [selectedCategory]);

  async function loadVideos(qVal = query) {
    const params = new URLSearchParams();
    if (selectedCategory) params.set('dataBankCategory', selectedCategory);
    if (qVal.trim()) params.set('q', qVal.trim());
    const data = await api.get(`/videos?${params.toString()}`);
    setVideos(data.videos || []);

    const paramId = searchParams.get('video');
    if (paramId && !activeVideo) {
      const found = (data.videos || []).find((v) => v._id === paramId);
      if (found) openVideo(found._id);
    }
  }

  async function openVideo(id) {
    const res = await api.get(`/videos/${id}`);
    setActiveVideo(res.video);
  }

  async function handleUpload(e) {
    e.preventDefault();
    if (!form.file) return;
    setUploading(true);
    setUploadMsg('');
    try {
      const fd = new FormData();
      fd.append('video', form.file);
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('dataBankCategory', form.dataBankCategory);
      fd.append('machineCategory', form.machineCategory);
      fd.append('component', form.component);
      fd.append('repairTopic', form.repairTopic);
      fd.append('skillLevel', form.skillLevel);
      fd.append('tags', form.tags);
      fd.append('safetyNotes', form.safetyNotes);
      fd.append('sourceType', 'upload');

      const res = await api.post('/videos/upload', fd);
      setUploadMsg(res.message);
      setShowUpload(false);
      loadVideos();
    } catch (err) {
      setUploadMsg(err.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
            <Film className="w-6 h-6 text-primary" />
            Industrial Video Data Bank
          </h1>
          <p className="text-sm text-muted mt-1">
            Searchable archive of repair demonstrations, ESP32-CAM recordings, and inspection videos.
          </p>
        </div>
        {user && ['trainer', 'admin'].includes(user.role) && (
          <button onClick={() => setShowUpload((s) => !s)} className="btn-primary">
            <Upload className="w-4 h-4" /> Upload Training Video
          </button>
        )}
      </div>

      {uploadMsg && (
        <div className="p-3 rounded-lg bg-primary/10 border border-primary/20 text-primary text-sm">{uploadMsg}</div>
      )}

      {showUpload && (
        <form onSubmit={handleUpload} className="industrial-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-ink">Upload Repair Demonstration Video</h3>
            <button type="button" onClick={() => setShowUpload(false)} className="text-muted hover:text-ink">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              required
              placeholder="Video Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input-field"
            />
            <select
              value={form.dataBankCategory}
              onChange={(e) => setForm({ ...form, dataBankCategory: e.target.value })}
              className="input-field"
            >
              {DATA_BANK_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              required
              placeholder="Machine Category (e.g. Conveyor Systems)"
              value={form.machineCategory}
              onChange={(e) => setForm({ ...form, machineCategory: e.target.value })}
              className="input-field"
            />
            <input
              placeholder="Component (e.g. Head Pulley)"
              value={form.component}
              onChange={(e) => setForm({ ...form, component: e.target.value })}
              className="input-field"
            />
            <input
              placeholder="Keywords (comma separated)"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              className="input-field"
            />
            <input
              type="file"
              accept="video/*"
              required
              onChange={(e) => setForm({ ...form, file: e.target.files?.[0] || null })}
              className="input-field"
            />
          </div>
          <textarea
            required
            rows={2}
            placeholder="Description & key repair steps..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input-field"
          />
          <input
            placeholder="Safety instructions / LOTO notes"
            value={form.safetyNotes}
            onChange={(e) => setForm({ ...form, safetyNotes: e.target.value })}
            className="input-field"
          />
          <div className="flex justify-end gap-2">
            <button type="submit" disabled={uploading} className="btn-primary">
              {uploading ? 'Uploading...' : 'Publish to Data Bank'}
            </button>
          </div>
        </form>
      )}

      {/* Search & Category Pills */}
      <div className="industrial-card p-4 space-y-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadVideos(query);
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-3" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search videos by title, component, repair topic, or keyword..."
              className="input-field pl-10"
            />
          </div>
          <button type="submit" className="btn-primary">
            Search
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory('')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              selectedCategory === '' ? 'bg-primary text-white' : 'bg-background text-ink border border-[#D4DBD3]'
            }`}
          >
            All Categories
          </button>
          {DATA_BANK_CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setSelectedCategory(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedCategory === c ? 'bg-primary text-white' : 'bg-background text-ink border border-[#D4DBD3]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Active Video Player Modal/Panel */}
      {activeVideo && (
        <div className="industrial-card p-5 space-y-4 border-2 border-primary">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="badge-pill bg-primary/10 text-primary">{activeVideo.dataBankCategory}</span>
                <span className="badge-pill bg-accent/20 text-ink font-mono">
                  {activeVideo.sourceType === 'esp32_recording'
                    ? 'ESP32-CAM RECORDING'
                    : activeVideo.sourceType === 'sample_demo'
                    ? 'SAMPLE DEMO'
                    : 'TRAINER UPLOAD'}
                </span>
              </div>
              <h2 className="text-xl font-bold text-ink">{activeVideo.title}</h2>
            </div>
            <button onClick={() => setActiveVideo(null)} className="btn-outline py-1.5 px-3 text-xs">
              Close Player
            </button>
          </div>

          <DemoVideoPlayer
            videoUrl={activeVideo.videoUrl}
            title={activeVideo.title}
            durationSeconds={activeVideo.durationSeconds}
            chapters={activeVideo.chapters}
          />

          <div className="grid sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3 rounded-lg bg-background border border-[#E6EBE4]">
              <div className="font-semibold text-ink mb-1">Description & Metadata</div>
              <p className="text-muted">{activeVideo.description}</p>
              <div className="mt-2 font-mono text-primary">
                Machine: {activeVideo.machineCategory} • Component: {activeVideo.component} • Instructor: {activeVideo.instructorName}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-danger/5 border border-danger/20 text-danger flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">Safety Instructions</div>
                <p className="mt-0.5">{activeVideo.safetyNotes}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Video Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {videos.map((v) => (
          <div key={v._id} className="industrial-card overflow-hidden flex flex-col justify-between">
            <div>
              <div
                onClick={() => openVideo(v._id)}
                className="aspect-video bg-secondary relative cursor-pointer group overflow-hidden"
              >
                {v.thumbnailUrl && (
                  <img src={assetUrl(v.thumbnailUrl)} alt={v.title} className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform" />
                )}
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-accent text-ink flex items-center justify-center shadow-lg">
                    <Play className="w-5 h-5 ml-0.5" />
                  </div>
                </div>
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/70 text-white text-[10px] font-mono">
                  {v.sourceType === 'esp32_recording' ? 'ESP32-CAM' : v.sourceType === 'sample_demo' ? 'DEMO' : 'UPLOAD'}
                </span>
              </div>
              <div className="p-4 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-primary">
                  <span>{v.dataBankCategory}</span>
                  <span>{v.views} views</span>
                </div>
                <h3 className="font-bold text-ink text-sm line-clamp-1">{v.title}</h3>
                <p className="text-xs text-muted line-clamp-2">{v.description}</p>
              </div>
            </div>
            <div className="px-4 pb-4">
              <button onClick={() => openVideo(v._id)} className="btn-outline w-full text-xs py-2">
                Watch Demonstration
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
