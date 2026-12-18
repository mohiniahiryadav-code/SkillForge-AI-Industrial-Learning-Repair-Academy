import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Wifi,
  WifiOff,
  RefreshCw,
  Maximize2,
  CircleDot,
  Square,
  Download,
  Save,
  Plus,
  CheckSquare,
  AlertTriangle,
  BookOpen,
  Clock,
  Send,
} from 'lucide-react';
import { api, getToken, API_BASE } from '../api/client';

export default function LiveTrainingLab() {
  const [activeTab, setActiveTab] = useState('lab'); // 'lab' | 'docs'
  const [cameras, setCameras] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [form, setForm] = useState({
    name: '',
    location: '',
    ipAddress: '192.168.4.1',
    port: 81,
    streamEndpoint: '/stream',
    snapshotEndpoint: '/capture',
    useProxy: true,
  });
  const [showAddCam, setShowAddCam] = useState(false);

  // Genuine connection & stream states
  const [testing, setTesting] = useState(false);
  const [streamActive, setStreamActive] = useState(false);
  const [streamLoading, setStreamLoading] = useState(false);
  const [streamError, setStreamError] = useState('');
  const [statusBanner, setStatusBanner] = useState('');

  // Live training session & recording
  const [session, setSession] = useState(null);
  const [sessionElapsed, setSessionElapsed] = useState(0);
  const [observationText, setObservationText] = useState('');
  const [sessionNotes, setSessionNotes] = useState('');
  const [recording, setRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [recordedUrl, setRecordedUrl] = useState('');
  const [saveTitle, setSaveTitle] = useState('');
  const [saveCategory, setSaveCategory] = useState('Motors and Drives');
  const [savingVideo, setSavingVideo] = useState(false);
  const [snapshots, setSnapshots] = useState([]);

  const imgRef = useRef(null);
  const viewerRef = useRef(null);
  const canvasRef = useRef(null);
  const recorderRef = useRef(null);
  const drawIntervalRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    loadCameras();
    return () => {
      stopRecordingCleanup();
    };
  }, []);

  useEffect(() => {
    if (!session || session.status !== 'active') return;
    const timer = setInterval(() => setSessionElapsed((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [session]);

  async function loadCameras() {
    const data = await api.get('/cameras');
    const list = data.cameras || [];
    setCameras(list);
    if (list.length > 0 && !selectedId) {
      selectCamera(list[0]);
    }
  }

  function selectCamera(cam) {
    setSelectedId(cam._id);
    setForm({
      name: cam.name,
      location: cam.location || '',
      ipAddress: cam.ipAddress,
      port: cam.port || 81,
      streamEndpoint: cam.streamEndpoint || '/stream',
      snapshotEndpoint: cam.snapshotEndpoint || '/capture',
      useProxy: cam.useProxy !== false,
    });
    setStreamActive(false);
    setStreamError('');
  }

  const selectedCamera = cameras.find((c) => c._id === selectedId) || null;

  async function handleSaveCameraConfig(e) {
    e.preventDefault();
    if (selectedCamera) {
      const res = await api.put(`/cameras/${selectedCamera._id}`, form);
      setCameras((prev) => prev.map((c) => (c._id === res.camera._id ? res.camera : c)));
      setStatusBanner('Camera endpoint configuration updated.');
    }
  }

  async function handleAddCamera(e) {
    e.preventDefault();
    const res = await api.post('/cameras', {
      ...form,
      name: form.name || `ESP32-CAM (${form.ipAddress})`,
    });
    setCameras((prev) => [...prev, res.camera]);
    selectCamera(res.camera);
    setShowAddCam(false);
  }

  async function handleConnectAndTest() {
    if (!selectedCamera) return;
    setTesting(true);
    setStreamError('');
    setStatusBanner('');
    try {
      await api.put(`/cameras/${selectedCamera._id}`, form);
      const res = await api.post(`/cameras/${selectedCamera._id}/test`, {});
      setCameras((prev) => prev.map((c) => (c._id === res.camera._id ? res.camera : c)));
      if (res.connected) {
        setStreamLoading(true);
        setStreamActive(true);
        setStatusBanner(res.message);
      }
    } catch (err) {
      setStreamActive(false);
      setStreamError(err.message);
      loadCameras();
    } finally {
      setTesting(false);
    }
  }

  async function handleDisconnect() {
    if (!selectedCamera) return;
    setStreamActive(false);
    setStreamLoading(false);
    if (recording) stopRecording();
    const res = await api.post(`/cameras/${selectedCamera._id}/disconnect`, {});
    setCameras((prev) => prev.map((c) => (c._id === res.camera._id ? res.camera : c)));
    setStatusBanner('Camera disconnected.');
  }

  function getStreamUrl() {
    if (!selectedCamera) return '';
    if (form.useProxy) {
      const token = getToken();
      return `${API_BASE}/cameras/${selectedCamera._id}/proxy/stream?token=${encodeURIComponent(token || '')}&t=${Date.now()}`;
    }
    const ep = form.streamEndpoint.startsWith('/') ? form.streamEndpoint : `/${form.streamEndpoint}`;
    return `http://${form.ipAddress}:${form.port}${ep}`;
  }

  async function handleStartSession() {
    const res = await api.post('/cameras/sessions', {
      title: `Live Lab: ${selectedCamera?.name || 'ESP32-CAM'}`,
      topic: 'Live Equipment Inspection & Guided Maintenance',
      cameraId: selectedCamera?._id,
      cameraName: selectedCamera?.name,
    });
    setSession(res.session);
    setSessionElapsed(0);
    setSessionNotes('');
  }

  async function handleStopSession() {
    if (!session) return;
    const res = await api.put(`/cameras/sessions/${session._id}`, {
      status: 'completed',
      sessionNotes,
    });
    setSession(res.session);
  }

  async function toggleChecklist(idx) {
    if (!session) return;
    const updated = session.checklist.map((c, i) => (i === idx ? { ...c, completed: !c.completed } : c));
    const res = await api.put(`/cameras/sessions/${session._id}`, { checklist: updated });
    setSession(res.session);
  }

  async function addObservation(e) {
    e.preventDefault();
    if (!session || !observationText.trim()) return;
    const res = await api.put(`/cameras/sessions/${session._id}`, {
      observation: { timestampSeconds: sessionElapsed, note: observationText.trim() },
    });
    setSession(res.session);
    setObservationText('');
  }

  async function captureSnapshot() {
    if (!selectedCamera) return;
    try {
      const token = getToken();
      const resp = await fetch(`${API_BASE}/cameras/${selectedCamera._id}/proxy/snapshot`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err.message || 'Snapshot endpoint unreachable');
      }
      const blob = await resp.blob();
      const fd = new FormData();
      fd.append('snapshot', blob, `esp32-snapshot-${Date.now()}.jpg`);
      const saved = await api.post('/cameras/snapshots/save', fd);
      setSnapshots((prev) => [saved.snapshotUrl, ...prev]);
      if (session) {
        await api.put(`/cameras/sessions/${session._id}`, { snapshotUrl: saved.snapshotUrl });
      }
      setStatusBanner('Snapshot captured and saved.');
    } catch (err) {
      setStreamError(`Snapshot failed: ${err.message}`);
    }
  }

  function startRecording() {
    if (!streamActive || !imgRef.current) {
      setStreamError('Connect to a live ESP32-CAM stream before starting recording.');
      return;
    }
    try {
      const canvas = canvasRef.current;
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext('2d');

      drawIntervalRef.current = setInterval(() => {
        if (imgRef.current && imgRef.current.complete) {
          try {
            ctx.drawImage(imgRef.current, 0, 0, canvas.width, canvas.height);
          } catch {
            // cross-origin frame guard if proxy is off
          }
        }
      }, 66);

      const stream = canvas.captureStream(15);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp8')
        ? 'video/webm;codecs=vp8'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        setRecordedBlob(blob);
        setRecordedUrl(URL.createObjectURL(blob));
      };

      recorder.start(500);
      recorderRef.current = recorder;
      setRecording(true);
      setRecordedBlob(null);
      setRecordedUrl('');
    } catch (err) {
      setStreamError(`Browser recording not supported for this stream configuration: ${err.message}`);
    }
  }

  function stopRecordingCleanup() {
    if (drawIntervalRef.current) {
      clearInterval(drawIntervalRef.current);
      drawIntervalRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  }

  function stopRecording() {
    stopRecordingCleanup();
    setRecording(false);
  }

  async function saveRecordingToBank(e) {
    e.preventDefault();
    if (!recordedBlob) return;
    setSavingVideo(true);
    try {
      const fd = new FormData();
      fd.append('video', recordedBlob, `esp32-rec-${Date.now()}.webm`);
      fd.append('title', saveTitle || `ESP32-CAM Recording (${new Date().toLocaleTimeString()})`);
      fd.append('description', sessionNotes || 'Recorded live from ESP32-CAM in the Live Industrial Training Lab.');
      fd.append('machineCategory', saveCategory);
      fd.append('dataBankCategory', 'Repair Demonstrations');
      fd.append('sourceType', 'esp32_recording');

      const res = await api.post('/videos/upload', fd);
      setStatusBanner(res.message);
      setRecordedBlob(null);
      setRecordedUrl('');
      setSaveTitle('');
    } catch (err) {
      setStreamError(err.message);
    } finally {
      setSavingVideo(false);
    }
  }

  const isHttpsPage = typeof window !== 'undefined' && window.location.protocol === 'https:';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
            <Camera className="w-6 h-6 text-primary" />
            Live Industrial Training Lab (ESP32-CAM)
          </h1>
          <p className="text-sm text-muted mt-1">
            Connect wireless ESP32-CAM units over Wi-Fi, stream MJPEG video, capture snapshots, and record demonstrations.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('lab')}
            className={activeTab === 'lab' ? 'btn-primary' : 'btn-outline'}
          >
            <Camera className="w-4 h-4" /> Live Lab Console
          </button>
          <button
            onClick={() => setActiveTab('docs')}
            className={activeTab === 'docs' ? 'btn-primary' : 'btn-outline'}
          >
            <BookOpen className="w-4 h-4" /> ESP32-CAM Setup Guide
          </button>
        </div>
      </div>

      {activeTab === 'docs' ? (
        <ESP32SetupDocs />
      ) : (
        <>
          {isHttpsPage && !form.useProxy && (
            <div className="p-4 rounded-xl bg-accent/20 border border-accent text-ink text-xs flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-ink shrink-0" />
              <div>
                <strong>HTTPS Mixed-Content Notice:</strong> This page is served over HTTPS, so browsers block direct
                <code className="mx-1">http://</code> ESP32-CAM streams. Enable <strong>Use Backend Proxy</strong> below
                to stream securely through the SkillForge AI server.
              </div>
            </div>
          )}

          {statusBanner && (
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/20 text-primary text-sm">
              {statusBanner}
            </div>
          )}

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Left 2 cols: Connection Panel + Live Video Viewer + Recording */}
            <div className="lg:col-span-2 space-y-5">
              {/* A. Camera Connection Panel */}
              <div className="industrial-card p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-3 h-3 rounded-full ${
                        selectedCamera?.status === 'connected' || streamActive
                          ? 'bg-emerald-500 animate-pulse'
                          : selectedCamera?.status === 'error'
                          ? 'bg-danger'
                          : 'bg-muted'
                      }`}
                    />
                    <span className="font-bold text-ink text-sm">
                      {selectedCamera?.name || 'Select Camera'}
                    </span>
                    <span className="badge-pill bg-background border border-[#D4DBD3] font-mono uppercase">
                      {streamActive ? 'STREAMING' : selectedCamera?.status || 'DISCONNECTED'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={selectedId}
                      onChange={(e) => {
                        const cam = cameras.find((c) => c._id === e.target.value);
                        if (cam) selectCamera(cam);
                      }}
                      className="input-field py-1.5 text-xs w-52"
                    >
                      {cameras.map((c) => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setShowAddCam((s) => !s)}
                      className="btn-outline py-1.5 px-2.5 text-xs"
                      title="Add Camera Profile"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {showAddCam && (
                  <form onSubmit={handleAddCamera} className="p-3 rounded-lg bg-background border border-[#D4DBD3] flex flex-wrap gap-2 items-end">
                    <input
                      required
                      placeholder="Camera Name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="input-field flex-1 min-w-[160px]"
                    />
                    <input
                      required
                      placeholder="IP Address (e.g. 192.168.1.50)"
                      value={form.ipAddress}
                      onChange={(e) => setForm({ ...form, ipAddress: e.target.value })}
                      className="input-field w-44"
                    />
                    <button type="submit" className="btn-primary py-2.5 text-xs">Add Camera</button>
                  </form>
                )}

                <form onSubmit={handleSaveCameraConfig} className="grid sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <label className="block font-semibold text-muted mb-1">ESP32-CAM IP</label>
                    <input
                      value={form.ipAddress}
                      onChange={(e) => setForm({ ...form, ipAddress: e.target.value })}
                      placeholder="192.168.4.1"
                      className="input-field font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-muted mb-1">Port</label>
                    <input
                      type="number"
                      value={form.port}
                      onChange={(e) => setForm({ ...form, port: Number(e.target.value) })}
                      className="input-field font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-muted mb-1">Stream Endpoint</label>
                    <input
                      value={form.streamEndpoint}
                      onChange={(e) => setForm({ ...form, streamEndpoint: e.target.value })}
                      className="input-field font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-muted mb-1">Snapshot Endpoint</label>
                    <input
                      value={form.snapshotEndpoint}
                      onChange={(e) => setForm({ ...form, snapshotEndpoint: e.target.value })}
                      className="input-field font-mono"
                    />
                  </div>
                </form>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <label className="inline-flex items-center gap-2 text-xs text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.useProxy}
                      onChange={(e) => setForm({ ...form, useProxy: e.target.checked })}
                      className="accent-primary"
                    />
                    Use Backend Stream Proxy (recommended for CORS &amp; HTTPS)
                  </label>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleConnectAndTest}
                      disabled={testing}
                      className="btn-primary text-xs py-2"
                    >
                      <Wifi className="w-4 h-4" />
                      {testing ? 'Probing ESP32-CAM...' : 'Connect & Stream'}
                    </button>
                    <button
                      type="button"
                      onClick={handleDisconnect}
                      className="btn-outline text-xs py-2"
                    >
                      <WifiOff className="w-4 h-4" /> Disconnect
                    </button>
                  </div>
                </div>

                {selectedCamera?.lastConnected && (
                  <div className="text-[11px] font-mono text-muted">
                    Last connected: {new Date(selectedCamera.lastConnected).toLocaleString()}
                  </div>
                )}
              </div>

              {/* B. Live Video Viewer */}
              <div ref={viewerRef} className="industrial-card overflow-hidden bg-[#0B1713] text-white">
                <div className="aspect-video relative flex items-center justify-center">
                  {streamActive ? (
                    <>
                      {streamLoading && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-10 text-xs font-mono">
                          <RefreshCw className="w-5 h-5 animate-spin mr-2 text-accent" />
                          Loading MJPEG stream from {form.ipAddress}:{form.port}...
                        </div>
                      )}
                      <img
                        ref={imgRef}
                        src={getStreamUrl()}
                        alt="ESP32-CAM Live Stream"
                        crossOrigin="anonymous"
                        onLoad={() => setStreamLoading(false)}
                        onError={() => {
                          setStreamLoading(false);
                          setStreamActive(false);
                          setStreamError(
                            `Failed to load MJPEG stream from http://${form.ipAddress}:${form.port}${form.streamEndpoint}. Confirm the ESP32-CAM is powered, connected to Wi-Fi, and not already serving another client.`
                          );
                        }}
                        className="w-full h-full object-contain"
                      />
                    </>
                  ) : (
                    <div className="p-8 text-center max-w-md space-y-3">
                      <Camera className="w-12 h-12 mx-auto text-white/30" />
                      <div className="font-semibold text-base">
                        {streamError ? 'Camera Stream Unavailable' : 'Camera Disconnected'}
                      </div>
                      <p className="text-xs text-white/70 leading-relaxed">
                        {streamError ||
                          `Enter your ESP32-CAM IP address above (currently ${form.ipAddress}:${form.port}${form.streamEndpoint}) and click "Connect & Stream". SkillForge AI never simulates a fake camera connection.`}
                      </p>
                      {streamError && (
                        <button onClick={handleConnectAndTest} className="btn-accent text-xs py-2">
                          <RefreshCw className="w-3.5 h-3.5" /> Retry Connection
                        </button>
                      )}
                    </div>
                  )}

                  {recording && (
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-danger text-white text-xs font-mono flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-white animate-ping" /> REC
                    </div>
                  )}
                </div>

                {/* C. Live Training Controls */}
                <div className="p-3 bg-[#10221C] border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    {!session || session.status === 'completed' ? (
                      <button onClick={handleStartSession} className="btn-accent text-xs py-2">
                        Start Live Session
                      </button>
                    ) : (
                      <button onClick={handleStopSession} className="px-3 py-2 rounded-lg bg-danger text-white text-xs font-semibold">
                        Stop Session ({Math.floor(sessionElapsed / 60)}:{(sessionElapsed % 60).toString().padStart(2, '0')})
                      </button>
                    )}

                    <button onClick={captureSnapshot} className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5" /> Capture Snapshot
                    </button>

                    {!recording ? (
                      <button
                        onClick={startRecording}
                        disabled={!streamActive}
                        className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-medium flex items-center gap-1.5"
                      >
                        <CircleDot className="w-3.5 h-3.5 text-danger" /> Record Stream
                      </button>
                    ) : (
                      <button
                        onClick={stopRecording}
                        className="px-3 py-2 rounded-lg bg-danger text-white text-xs font-medium flex items-center gap-1.5"
                      >
                        <Square className="w-3.5 h-3.5" /> Stop Recording
                      </button>
                    )}
                  </div>

                  <button
                    onClick={() => viewerRef.current?.requestFullscreen?.()}
                    className="p-2 rounded-lg hover:bg-white/10 text-white/80"
                    title="Fullscreen"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <canvas ref={canvasRef} className="hidden" />

              {/* Recorded Video Save Panel */}
              {recordedUrl && (
                <form onSubmit={saveRecordingToBank} className="industrial-card p-5 space-y-3 border-2 border-accent">
                  <h3 className="font-bold text-ink">Save Recorded Demonstration to Video Data Bank</h3>
                  <video src={recordedUrl} controls className="w-full max-h-64 rounded-lg bg-black" />
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      required
                      placeholder="Recording Title (e.g. Motor Terminal Inspection)"
                      value={saveTitle}
                      onChange={(e) => setSaveTitle(e.target.value)}
                      className="input-field"
                    />
                    <input
                      placeholder="Machine Category"
                      value={saveCategory}
                      onChange={(e) => setSaveCategory(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 justify-end">
                    <a href={recordedUrl} download={`esp32-recording-${Date.now()}.webm`} className="btn-outline text-xs">
                      <Download className="w-4 h-4" /> Download WebM
                    </a>
                    <button type="submit" disabled={savingVideo} className="btn-primary text-xs">
                      <Save className="w-4 h-4" /> {savingVideo ? 'Saving...' : 'Save to Video Data Bank'}
                    </button>
                  </div>
                </form>
              )}

              {snapshots.length > 0 && (
                <div className="industrial-card p-4 space-y-2">
                  <h3 className="font-bold text-sm text-ink">Captured Snapshots</h3>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {snapshots.map((url, idx) => (
                      <a key={idx} href={url} target="_blank" rel="noreferrer" className="block rounded-lg overflow-hidden border border-[#D4DBD3]">
                        <img src={url} alt={`Snapshot ${idx + 1}`} className="w-full aspect-video object-cover" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* D. Live Instruction Panel */}
            <div className="space-y-4">
              <div className="industrial-card p-5 space-y-4">
                <h2 className="font-bold text-ink">Live Instruction Panel</h2>
                {!session ? (
                  <p className="text-xs text-muted">
                    Click <strong>Start Live Session</strong> to activate the step-by-step training checklist, safety warnings, and timestamped observation log.
                  </p>
                ) : (
                  <div className="space-y-4 text-xs">
                    <div>
                      <div className="font-mono text-primary font-semibold uppercase">Topic</div>
                      <div className="text-sm font-bold text-ink mt-0.5">{session.topic}</div>
                    </div>

                    <div className="p-3 rounded-lg bg-danger/5 border border-danger/20 text-danger space-y-1">
                      <div className="font-semibold flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4" /> Safety Warnings
                      </div>
                      {(session.warnings || []).map((w, i) => (
                        <div key={i}>{w}</div>
                      ))}
                    </div>

                    <div>
                      <div className="font-semibold text-ink mb-1.5">Step-by-Step Procedure</div>
                      <ol className="list-decimal list-inside space-y-1 text-muted">
                        {(session.instructions || []).map((inst, i) => (
                          <li key={i}>{inst}</li>
                        ))}
                      </ol>
                    </div>

                    <div>
                      <div className="font-semibold text-ink mb-1.5 flex items-center gap-1.5">
                        <CheckSquare className="w-4 h-4 text-primary" /> Session Checklist
                      </div>
                      <div className="space-y-1.5">
                        {(session.checklist || []).map((item, idx) => (
                          <label key={idx} className="flex items-center gap-2 cursor-pointer p-2 rounded bg-background">
                            <input
                              type="checkbox"
                              checked={item.completed}
                              onChange={() => toggleChecklist(idx)}
                              className="accent-primary"
                            />
                            <span className={item.completed ? 'line-through text-muted' : 'text-ink'}>{item.item}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="font-semibold text-ink mb-1.5 flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-primary" /> Timestamped Observations
                      </div>
                      <form onSubmit={addObservation} className="flex gap-1.5 mb-2">
                        <input
                          value={observationText}
                          onChange={(e) => setObservationText(e.target.value)}
                          placeholder="Log observation at current time..."
                          className="input-field py-1.5 text-xs"
                        />
                        <button type="submit" className="btn-primary py-1.5 px-3">
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </form>
                      <div className="space-y-1.5 max-h-40 overflow-y-auto">
                        {(session.observations || []).map((obs, i) => (
                          <div key={i} className="p-2 rounded bg-background border border-[#E6EBE4]">
                            <span className="font-mono text-primary font-semibold mr-2">
                              [{Math.floor(obs.timestampSeconds / 60)}:{(obs.timestampSeconds % 60).toString().padStart(2, '0')}]
                            </span>
                            <span>{obs.note}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="font-semibold text-ink mb-1">Trainer / Session Notes</div>
                      <textarea
                        rows={2}
                        value={sessionNotes}
                        onChange={(e) => setSessionNotes(e.target.value)}
                        placeholder="Summary notes for this training demonstration..."
                        className="input-field text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function ESP32SetupDocs() {
  const steps = [
    {
      title: '1. Flash ESP32-CAM Firmware (CameraWebServer)',
      body: 'Open Arduino IDE, install the esp32 board package, select "AI Thinker ESP32-CAM", and open File → Examples → ESP32 → Camera → CameraWebServer. Uncomment #define CAMERA_MODEL_AI_THINKER and enter your shop-floor Wi-Fi SSID and password.',
    },
    {
      title: '2. Connect ESP32-CAM to Wi-Fi',
      body: 'Connect GPIO 0 to GND for flashing via FTDI USB-TTL (5V/GND/U0R/U0T). Upload the sketch, disconnect GPIO 0 from GND, and press the Reset button on the ESP32-CAM.',
    },
    {
      title: '3. Identify the Camera IP Address',
      body: 'Open the Arduino Serial Monitor at 115200 baud. After Wi-Fi connects, the ESP32-CAM prints: "Camera Ready! Use http://192.168.x.x to connect". Note that standard CameraWebServer serves MJPEG on port 81 (/stream) and snapshots on port 80 (/capture) or port 81.',
    },
    {
      title: '4. Configure the Streaming Endpoint',
      body: 'Verify in a local browser on the same Wi-Fi that http://<ESP32_IP>:81/stream displays the MJPEG feed and http://<ESP32_IP>/capture returns a JPEG snapshot.',
    },
    {
      title: '5. Connect the Camera to SkillForge AI',
      body: 'In the Live Lab Console tab, enter the ESP32-CAM IP address, port (usually 81 for /stream or 80 depending on your firmware), and endpoints. Leave "Use Backend Stream Proxy" checked if your SkillForge AI app is hosted on HTTPS or a different domain.',
    },
    {
      title: '6. Test Live Streaming',
      body: 'Click "Connect & Stream". The SkillForge AI backend probes the camera endpoint and updates the genuine connection status. If unreachable, the exact network error is shown.',
    },
    {
      title: '7. Capture Snapshots',
      body: 'Click "Capture Snapshot" to fetch a high-resolution frame from the ESP32-CAM snapshot endpoint and attach it to your active training session.',
    },
    {
      title: '8. Record Training Demonstrations',
      body: 'Because raw MJPEG streams are continuous multipart JPEG frames, click "Record Stream" to capture frames via browser Canvas + MediaRecorder into a downloadable .webm video, then save it directly into the Industrial Video Data Bank.',
    },
    {
      title: '9. Troubleshoot Network & Stream Failures',
      body: 'Ensure the browser/server and ESP32-CAM are on the same LAN/VLAN. Close any other open browser tabs viewing the ESP32-CAM (the stock firmware supports 1–2 concurrent MJPEG clients). Use a stable 5V 2A power supply to prevent brownout resets.',
    },
  ];

  return (
    <div className="industrial-card p-6 space-y-4">
      <h2 className="text-xl font-bold text-ink">ESP32-CAM Integration & Setup Guide</h2>
      <p className="text-sm text-muted">
        Complete hardware-to-browser integration instructions for wireless industrial training benches.
      </p>
      <div className="grid md:grid-cols-2 gap-4">
        {steps.map((s) => (
          <div key={s.title} className="p-4 rounded-xl bg-background border border-[#E6EBE4] space-y-1.5">
            <h3 className="font-bold text-primary text-sm">{s.title}</h3>
            <p className="text-xs text-ink leading-relaxed">{s.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
