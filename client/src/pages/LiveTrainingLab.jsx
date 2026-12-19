import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Glasses,
  Wifi,
  WifiOff,
  RefreshCw,
  Maximize2,
  Camera,
  CircleDot,
  Square,
  Download,
  Save,
  Plus,
  AlertTriangle,
  Clock,
  Send,
  Bot,
  BookOpen,
  Film,
  ShieldCheck,
  ExternalLink,
  History,
} from 'lucide-react';
import { api, API_BASE, assetUrl, getToken } from '../api/client';

const DEFAULT_GLASSES_CONFIG = {
  name: 'AI Thinker ESP32-CAM Smart Glasses',
  deviceType: 'smart_glasses',
  location: 'Worker First-Person Wearable Headset',
  ipAddress: '10.214.29.45',
  port: 80,
  streamEndpoint: '/',
  snapshotEndpoint: '',
  streamUrl: 'http://10.214.29.45/',
  snapshotUrl: '',
  controlUrl: 'http://10.214.29.45/',
  gatewayUrl: '',
  useProxy: false,
};

const TEMP_TUNNEL_PATTERNS = ['trycloudflare.com', 'ngrok', 'loca.lt', 'serveo.net'];

export default function LiveTrainingLab() {
  const [activeTab, setActiveTab] = useState('lab'); // 'lab' | 'docs'
  const [cameras, setCameras] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [config, setConfig] = useState(DEFAULT_GLASSES_CONFIG);
  const [showAddCam, setShowAddCam] = useState(false);
  const [loadingInit, setLoadingInit] = useState(true);

  // Three separate, genuine statuses (never faked)
  const [cameraReachability, setCameraReachability] = useState('unknown');
  const [gatewayAvailability, setGatewayAvailability] = useState('not_configured');
  const [streamPlayback, setStreamPlayback] = useState('stopped');

  const [streamActive, setStreamActive] = useState(false);
  const [streamUrlActive, setStreamUrlActive] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // Session, observations, repair instructions
  const [session, setSession] = useState(null);
  const [pastSessions, setPastSessions] = useState([]);
  const [elapsed, setElapsed] = useState(0);
  const [observationText, setObservationText] = useState('');
  const [instructionText, setInstructionText] = useState('');
  const [sessionNotes, setSessionNotes] = useState('');

  // Snapshots & Recording
  const [snapshots, setSnapshots] = useState([]);
  const [recording, setRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [recordedUrl, setRecordedUrl] = useState('');
  const [saveTitle, setSaveTitle] = useState('');
  const [saveCategory, setSaveCategory] = useState('Motors and Drives');
  const [savingVideo, setSavingVideo] = useState(false);

  // ForgeAI Snapshot Analysis
  const [selectedSnapshot, setSelectedSnapshot] = useState('');
  const [aiQuestion, setAiQuestion] = useState(
    'Identify the equipment components in this view and list safety/LOTO checks.'
  );
  const [aiMode, setAiMode] = useState('beginner');
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState(null);

  const imgRef = useRef(null);
  const viewerRef = useRef(null);
  const canvasRef = useRef(null);
  const recorderRef = useRef(null);
  const drawIntervalRef = useRef(null);
  const chunksRef = useRef([]);

  const isHttpsPage = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const isTempTunnel = TEMP_TUNNEL_PATTERNS.some((p) => (config.gatewayUrl || '').toLowerCase().includes(p));
  const selectedCamera = cameras.find((c) => c._id === selectedId) || null;

  useEffect(() => {
    initLab();
    loadPastSessions();
    return () => stopRecordingCleanup();
  }, []);

  useEffect(() => {
    if (!session || session.status !== 'active') return;
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [session]);

  async function initLab() {
    setLoadingInit(true);
    try {
      const res = await api.get('/cameras');
      let list = res.cameras || [];
      let glasses = list.find((c) => c.deviceType === 'smart_glasses');

      if (!glasses) {
        const created = await api.post('/cameras', DEFAULT_GLASSES_CONFIG);
        glasses = created.camera;
        list = [glasses, ...list];
      } else if (glasses.streamUrl === 'http://10.214.29.45:81/stream') {
        const migrated = await api.put(`/cameras/${glasses._id}`, {
          ...DEFAULT_GLASSES_CONFIG,
          gatewayUrl: glasses.gatewayUrl || '',
        });
        glasses = migrated.camera;
        list = list.map((c) => (c._id === glasses._id ? glasses : c));
      }

      setCameras(list);
      selectCamera(glasses);
    } catch (err) {
      setErrorMsg(`Failed to load camera configurations: ${err.message}`);
    } finally {
      setLoadingInit(false);
    }
  }

  function selectCamera(cam) {
    setSelectedId(cam._id);
    setConfig({
      name: cam.name || DEFAULT_GLASSES_CONFIG.name,
      deviceType: cam.deviceType || 'smart_glasses',
      location: cam.location || '',
      ipAddress: cam.ipAddress || '10.214.29.45',
      port: cam.port || 80,
      streamEndpoint: cam.streamEndpoint || '/',
      snapshotEndpoint: cam.snapshotEndpoint || '',
      streamUrl: cam.streamUrl || `http://${cam.ipAddress || '10.214.29.45'}/`,
      snapshotUrl: cam.snapshotUrl || '',
      controlUrl: cam.controlUrl || '',
      gatewayUrl: cam.gatewayUrl || '',
      useProxy: Boolean(cam.useProxy),
    });
    setCameraReachability(cam.cameraReachability || 'unknown');
    setGatewayAvailability(cam.gatewayUrl ? cam.gatewayAvailability || 'unknown' : 'not_configured');
    setStreamPlayback('stopped');
    setStreamActive(false);
    setErrorMsg('');
  }

  async function loadPastSessions() {
    try {
      const res = await api.get('/cameras/sessions/list');
      setPastSessions(res.sessions || []);
    } catch {
      // non-fatal
    }
  }

  async function handleAddCamera(e) {
    e.preventDefault();
    const res = await api.post('/cameras', {
      ...config,
      name: config.name || `ESP32-CAM (${config.streamUrl})`,
    });
    setCameras((prev) => [...prev, res.camera]);
    selectCamera(res.camera);
    setShowAddCam(false);
    setStatusMsg('Camera profile added to MongoDB.');
  }

  // Save settings persistently WITHOUT marking the camera connected
  async function saveDeviceConfig(e) {
    if (e) e.preventDefault();
    if (!selectedCamera) return null;
    setErrorMsg('');
    const res = await api.put(`/cameras/${selectedCamera._id}`, config);
    const updated = res.camera;
    setCameras((prev) => prev.map((c) => (c._id === updated._id ? updated : c)));
    setCameraReachability(updated.cameraReachability || 'unknown');
    setGatewayAvailability(updated.gatewayUrl ? updated.gatewayAvailability || 'unknown' : 'not_configured');
    setStreamPlayback('stopped');
    setStreamActive(false);
    setStatusMsg('Device settings saved to MongoDB. Click "Connect & Stream" to verify live playback.');
    return updated;
  }

  function buildEffectiveStreamUrl() {
    if (config.useProxy && selectedCamera) {
      const token = getToken();
      return `${API_BASE}/cameras/${selectedCamera._id}/proxy/stream?token=${encodeURIComponent(token || '')}&t=${Date.now()}`;
    }
    if (config.gatewayUrl && config.gatewayUrl.trim()) {
      const gw = config.gatewayUrl.trim();
      return `${gw}${gw.includes('?') ? '&' : '?'}t=${Date.now()}`;
    }
    const base = (config.streamUrl || 'http://10.214.29.45/').trim();
    return `${base}${base.includes('?') ? '&' : '?'}t=${Date.now()}`;
  }

  async function handleConnect() {
    setErrorMsg('');
    setStatusMsg('');
    setStreamPlayback('loading');

    try {
      const savedCam = await saveDeviceConfig();
      const camId = savedCam?._id || selectedCamera?._id;
      setStatusMsg('');

      const targetUrl = buildEffectiveStreamUrl();
      if (isHttpsPage && targetUrl.startsWith('http://')) {
        setCameraReachability('unknown');
        setStreamPlayback('error');
        setStreamActive(false);
        setErrorMsg(
          `HTTPS Mixed-Content Blocked: This browser page is served over HTTPS, so it cannot directly load "${config.streamUrl}". Enter a dedicated HTTPS Gateway URL above OR run SkillForge AI locally over HTTP (http://localhost:5173) on the same LAN as 10.214.29.45.`
        );
        return;
      }

      if (config.useProxy && camId) {
        try {
          const probe = await api.post(`/cameras/${camId}/test`, {});
          setCameras((prev) => prev.map((c) => (c._id === probe.camera._id ? probe.camera : c)));
          setCameraReachability(probe.cameraReachability || 'unknown');
          setGatewayAvailability(probe.gatewayAvailability || 'not_configured');
        } catch (probeErr) {
          const data = probeErr.data || {};
          if (data.cameraReachability) setCameraReachability(data.cameraReachability);
          if (data.gatewayAvailability) setGatewayAvailability(data.gatewayAvailability);
          throw new Error(probeErr.message || 'Stream probe failed');
        }
      } else if (config.gatewayUrl && config.gatewayUrl.trim()) {
        setGatewayAvailability('unknown');
      }

      setStreamUrlActive(targetUrl);
      setStreamActive(true);
    } catch (err) {
      setStreamPlayback('error');
      setStreamActive(false);
      setErrorMsg(err.message);
    }
  }

  async function handleDisconnect() {
    if (recording) stopRecording();
    setStreamActive(false);
    setStreamUrlActive('');
    setStreamPlayback('stopped');
    setErrorMsg('');
    if (selectedCamera) {
      const res = await api.post(`/cameras/${selectedCamera._id}/disconnect`, {});
      setCameras((prev) => prev.map((c) => (c._id === res.camera._id ? res.camera : c)));
    }
    setStatusMsg('Camera stream stopped.');
  }

  async function handleStartSession() {
    const res = await api.post('/cameras/sessions', {
      title: `Live Lab: ${config.name}`,
      topic: 'First-Person Industrial Inspection & Guided Repair',
      cameraId: selectedCamera?._id,
      cameraName: config.name,
      deviceType: config.deviceType || 'smart_glasses',
    });
    setSession(res.session);
    setElapsed(0);
    setSessionNotes('');
    setStatusMsg('Authenticated training session started.');
  }

  async function handleSaveAndStopSession() {
    if (!session) return;
    const res = await api.put(`/cameras/sessions/${session._id}`, {
      status: 'completed',
      sessionNotes,
    });
    setSession(res.session);
    setStatusMsg('Training session saved to MongoDB.');
    loadPastSessions();
  }

  async function handleSaveSessionNotes() {
    if (!session) return;
    const res = await api.put(`/cameras/sessions/${session._id}`, { sessionNotes });
    setSession(res.session);
    setStatusMsg('Session notes saved.');
  }

  async function handleAddObservation(e) {
    e.preventDefault();
    if (!session || !observationText.trim()) return;
    const res = await api.put(`/cameras/sessions/${session._id}`, {
      observation: { timestampSeconds: elapsed, note: observationText.trim() },
    });
    setSession(res.session);
    setObservationText('');
  }

  async function handleSendInstruction(e) {
    e.preventDefault();
    if (!session || !instructionText.trim()) return;
    const res = await api.put(`/cameras/sessions/${session._id}`, {
      repairInstruction: instructionText.trim(),
    });
    setSession(res.session);
    setInstructionText('');
  }

  async function captureSnapshot() {
    setErrorMsg('');
    try {
      let blob = null;
      const hasSnapshotEndpoint = Boolean((config.snapshotUrl || '').trim());

      if (hasSnapshotEndpoint && config.useProxy && selectedCamera) {
        const token = getToken();
        const resp = await fetch(`${API_BASE}/cameras/${selectedCamera._id}/proxy/snapshot`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!resp.ok) {
          const data = await resp.json().catch(() => ({}));
          throw new Error(data.message || `Snapshot endpoint returned HTTP ${resp.status}`);
        }
        blob = await resp.blob();
      } else if (hasSnapshotEndpoint && !config.useProxy) {
        const resp = await fetch(config.snapshotUrl.trim(), { mode: 'cors' });
        if (!resp.ok) throw new Error(`Snapshot endpoint returned HTTP ${resp.status}`);
        blob = await resp.blob();
      } else {
        if (!streamActive || streamPlayback !== 'playing' || !imgRef.current) {
          throw new Error(
            'Snapshot endpoint is not implemented yet on the camera. Start the live MJPEG stream first to capture a frame.'
          );
        }
        const canvas = canvasRef.current;
        canvas.width = imgRef.current.naturalWidth || 640;
        canvas.height = imgRef.current.naturalHeight || 480;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(imgRef.current, 0, 0, canvas.width, canvas.height);
        blob = await new Promise((resolve, reject) =>
          canvas.toBlob(
            (b) =>
              b
                ? resolve(b)
                : reject(
                    new Error(
                      'Browser blocked exporting cross-origin MJPEG frame. Route through HTTPS Gateway/Proxy or implement a CORS-enabled snapshot endpoint.'
                    )
                  ),
            'image/jpeg',
            0.92
          )
        );
      }

      const fd = new FormData();
      fd.append('snapshot', blob, `smart-glasses-${Date.now()}.jpg`);
      const saved = await api.post('/cameras/snapshots/save', fd);
      setSnapshots((prev) => [saved.snapshotUrl, ...prev]);
      setSelectedSnapshot(saved.snapshotUrl);

      if (session) {
        const updated = await api.put(`/cameras/sessions/${session._id}`, { snapshotUrl: saved.snapshotUrl });
        setSession(updated.session);
      }
      setStatusMsg('Frame captured and saved.');
    } catch (err) {
      setErrorMsg(`Snapshot capture failed: ${err.message}`);
    }
  }

  function startRecording() {
    if (!streamActive || streamPlayback !== 'playing' || !imgRef.current) {
      setErrorMsg('Start live MJPEG stream playback before recording.');
      return;
    }
    try {
      const canvas = canvasRef.current;
      canvas.width = imgRef.current.naturalWidth || 640;
      canvas.height = imgRef.current.naturalHeight || 480;
      const ctx = canvas.getContext('2d');

      drawIntervalRef.current = setInterval(() => {
        if (imgRef.current && imgRef.current.complete) {
          try {
            ctx.drawImage(imgRef.current, 0, 0, canvas.width, canvas.height);
          } catch {
            // cross-origin guard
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
      setErrorMsg(`Recording failed: ${err.message}`);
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

  async function saveRecordingToMongo(e) {
    e.preventDefault();
    if (!recordedBlob) return;
    setSavingVideo(true);
    try {
      const fd = new FormData();
      fd.append('video', recordedBlob, `esp32-rec-${Date.now()}.webm`);
      fd.append('title', saveTitle || `Smart Glasses Recording (${new Date().toLocaleTimeString()})`);
      fd.append('description', sessionNotes || 'Recorded live from ESP32-CAM Smart Glasses.');
      fd.append('machineCategory', saveCategory);
      fd.append('dataBankCategory', 'Repair Demonstrations');
      fd.append('sourceType', 'esp32_recording');

      const res = await api.post('/videos/upload', fd);
      if (session && res.video?.videoUrl) {
        const updated = await api.put(`/cameras/sessions/${session._id}`, { recordingUrl: res.video.videoUrl });
        setSession(updated.session);
      }
      setStatusMsg(res.message || 'Recording saved to Industrial Video Data Bank.');
      setRecordedBlob(null);
      setRecordedUrl('');
      setSaveTitle('');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSavingVideo(false);
    }
  }

  async function handleAnalyzeSnapshot(e) {
    e.preventDefault();
    if (!selectedSnapshot) {
      setErrorMsg('Capture or select a frame first to analyze with ForgeAI.');
      return;
    }
    setAiAnalyzing(true);
    setErrorMsg('');
    try {
      const res = await api.post('/ai/analyze-image', {
        imageUrl: selectedSnapshot,
        question: aiQuestion,
        mode: aiMode,
      });
      setAiResult(res.analysis);
    } catch (err) {
      setErrorMsg(`ForgeAI analysis failed: ${err.message}`);
    } finally {
      setAiAnalyzing(false);
    }
  }

  if (loadingInit) {
    return <div className="p-8 text-center text-muted">Loading Live &amp; Smart Glasses Lab...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink flex items-center gap-2.5">
            <Glasses className="w-6 h-6 text-ink" />
            Live &amp; Smart Glasses Training Lab
          </h1>
          <p className="text-sm text-muted mt-1">
            Unified ESP32-CAM Smart Glasses &amp; Bench Camera console with live MJPEG streaming, WebM recording, and ForgeAI vision.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('lab')}
            className={activeTab === 'lab' ? 'btn-primary text-xs' : 'btn-outline text-xs'}
          >
            <Camera className="w-4 h-4" /> Live Lab Console
          </button>
          <button
            onClick={() => setActiveTab('docs')}
            className={activeTab === 'docs' ? 'btn-primary text-xs' : 'btn-outline text-xs'}
          >
            <BookOpen className="w-4 h-4" /> ESP32-CAM Setup Guide
          </button>
        </div>
      </div>

      {activeTab === 'docs' ? (
        <ESP32SetupDocs />
      ) : (
        <>
          {/* Three Separate Status Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <StatusCard label="Camera Reachability" value={cameraReachability} />
            <StatusCard label="HTTPS Gateway Availability" value={gatewayAvailability} />
            <StatusCard label="Stream Playback" value={streamPlayback} />
          </div>

          {/* Network & Security Notice */}
          <div className="p-4 rounded-2xl bg-white border border-[#E5E5E2] text-xs text-ink flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-ink shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold">Authenticated Access &amp; Network Security</div>
              <p className="text-muted leading-relaxed">
                All camera sessions and gateway routes require JWT authentication, and Wi-Fi credentials are never exposed.
                {isHttpsPage
                  ? ' You are on HTTPS — browsers block direct http://10.214.29.45/ mixed content. Configure a persistent HTTPS Gateway URL below for remote access, or run locally over HTTP on the same LAN.'
                  : ' Local HTTP detected — direct LAN streaming connects straight to your configured MJPEG URL.'}
              </p>
            </div>
          </div>

          {isTempTunnel && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <strong>Temporary Tunnel Detected:</strong> Do not rely on temporary tunnel URLs as permanent production configuration; use a persistent authenticated gateway for production.
              </span>
            </div>
          )}

          {statusMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">{statusMsg}</div>
          )}
          {errorMsg && (
            <div className="p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger text-sm flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Left 2 Columns */}
            <div className="lg:col-span-2 space-y-5">
              {/* Camera Profile & Endpoint Config */}
              <form onSubmit={saveDeviceConfig} className="industrial-card p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedId}
                      onChange={(e) => {
                        const cam = cameras.find((c) => c._id === e.target.value);
                        if (cam) selectCamera(cam);
                      }}
                      className="input-field py-1.5 text-xs w-64 font-semibold"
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

                  <div className="flex items-center gap-2">
                    {config.controlUrl && !isHttpsPage && (
                      <a href={config.controlUrl} target="_blank" rel="noreferrer" className="btn-outline text-xs py-1.5 px-3">
                        Camera Tab <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button type="submit" className="btn-outline text-xs py-1.5 px-3">
                      <Save className="w-3.5 h-3.5" /> Save Settings
                    </button>
                  </div>
                </div>

                {showAddCam && (
                  <div className="p-3 rounded-xl bg-background border border-[#E5E5E2] flex flex-wrap gap-2 items-end">
                    <input
                      placeholder="Camera Name"
                      value={config.name}
                      onChange={(e) => setConfig({ ...config, name: e.target.value })}
                      className="input-field flex-1 min-w-[160px]"
                    />
                    <input
                      placeholder="Stream URL (e.g. http://10.214.29.45/)"
                      value={config.streamUrl}
                      onChange={(e) => setConfig({ ...config, streamUrl: e.target.value })}
                      className="input-field flex-1 min-w-[200px] font-mono"
                    />
                    <button type="button" onClick={handleAddCamera} className="btn-primary py-2 text-xs">
                      Add Camera
                    </button>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-semibold text-muted mb-1">MJPEG Stream URL (Port 80)</label>
                    <input
                      value={config.streamUrl}
                      onChange={(e) => setConfig({ ...config, streamUrl: e.target.value })}
                      placeholder="http://10.214.29.45/"
                      className="input-field font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-muted mb-1">
                      Snapshot Endpoint <span className="font-normal">(optional — blank if unimplemented)</span>
                    </label>
                    <input
                      value={config.snapshotUrl}
                      onChange={(e) => setConfig({ ...config, snapshotUrl: e.target.value })}
                      placeholder="Not implemented yet"
                      className="input-field font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-muted mb-1">
                      HTTPS Gateway URL <span className="font-normal">(for remote HTTPS streaming)</span>
                    </label>
                    <input
                      value={config.gatewayUrl}
                      onChange={(e) => setConfig({ ...config, gatewayUrl: e.target.value })}
                      placeholder="https://gateway.yourdomain.com/stream"
                      className="input-field font-mono"
                    />
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="inline-flex items-center gap-2 text-xs text-ink cursor-pointer">
                      <input
                        type="checkbox"
                        checked={config.useProxy}
                        onChange={(e) => setConfig({ ...config, useProxy: e.target.checked })}
                        className="accent-ink"
                      />
                      Stream through authenticated Backend Proxy
                    </label>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleConnect}
                    disabled={streamPlayback === 'loading'}
                    className="btn-primary text-xs py-2"
                  >
                    <Wifi className="w-4 h-4" />
                    {streamPlayback === 'loading' ? 'Connecting...' : 'Connect & Stream'}
                  </button>
                  <button type="button" onClick={handleDisconnect} className="btn-outline text-xs py-2">
                    <WifiOff className="w-4 h-4" /> Disconnect
                  </button>
                  {streamPlayback === 'error' && (
                    <button type="button" onClick={handleConnect} className="btn-accent text-xs py-2">
                      <RefreshCw className="w-4 h-4" /> Reconnect
                    </button>
                  )}
                </div>
              </form>

              {/* Live Video Viewer */}
              <div ref={viewerRef} className="industrial-card overflow-hidden bg-[#0A0A0A] text-white">
                <div className="aspect-video relative flex items-center justify-center">
                  {streamActive && streamUrlActive ? (
                    <>
                      {streamPlayback === 'loading' && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-10 text-xs font-mono">
                          <RefreshCw className="w-5 h-5 animate-spin mr-2" />
                          Loading MJPEG stream from {config.gatewayUrl || config.streamUrl}...
                        </div>
                      )}
                      <img
                        ref={imgRef}
                        src={streamUrlActive}
                        alt="Live ESP32-CAM MJPEG Feed"
                        onLoad={() => {
                          setStreamPlayback('playing');
                          if (config.gatewayUrl) setGatewayAvailability('available');
                          else setCameraReachability('reachable');
                        }}
                        onError={() => {
                          setStreamActive(false);
                          setStreamPlayback('error');
                          if (config.gatewayUrl) setGatewayAvailability('unavailable');
                          else setCameraReachability('unreachable');
                          setErrorMsg(
                            `Stream playback failed from ${config.gatewayUrl || config.streamUrl}. Confirm the ESP32-CAM is powered on, reachable on your network, and not locked by another browser tab.`
                          );
                        }}
                        className="w-full h-full object-contain"
                      />
                    </>
                  ) : (
                    <div className="p-8 text-center max-w-md space-y-3">
                      <Glasses className="w-12 h-12 mx-auto text-white/30" />
                      <div className="font-semibold text-base">
                        {streamPlayback === 'error' ? 'Stream Unavailable' : 'Stream Stopped'}
                      </div>
                      <p className="text-xs text-white/70 leading-relaxed">
                        Target MJPEG URL: <code className="text-white">{config.gatewayUrl || config.streamUrl}</code>.
                        Click <strong>Connect &amp; Stream</strong> to start live video. Simulated footage is never displayed.
                      </p>
                    </div>
                  )}

                  {recording && (
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-danger text-white text-xs font-mono flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-white animate-ping" /> REC
                    </div>
                  )}
                </div>

                {/* Viewer Controls */}
                <div className="p-3 bg-[#141414] border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={captureSnapshot}
                      className="px-3.5 py-2 rounded-full bg-white text-[#0A0A0A] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#EBEBE7]"
                    >
                      <Camera className="w-3.5 h-3.5" /> Capture Frame
                    </button>

                    {!recording ? (
                      <button
                        type="button"
                        onClick={startRecording}
                        disabled={streamPlayback !== 'playing'}
                        className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-medium flex items-center gap-1.5"
                      >
                        <CircleDot className="w-3.5 h-3.5 text-danger" /> Record WebM
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={stopRecording}
                        className="px-3.5 py-2 rounded-full bg-danger text-white text-xs font-medium flex items-center gap-1.5"
                      >
                        <Square className="w-3.5 h-3.5" /> Stop Recording
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => viewerRef.current?.requestFullscreen?.()}
                    className="p-2 rounded-full hover:bg-white/10 text-white/80"
                    title="Fullscreen"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <canvas ref={canvasRef} className="hidden" />

              {/* Save Recorded WebM Video */}
              {recordedUrl && (
                <form onSubmit={saveRecordingToMongo} className="industrial-card p-5 space-y-3 border-2 border-[#0A0A0A]">
                  <h3 className="font-bold text-ink">Save Recording to Video Data Bank</h3>
                  <video src={recordedUrl} controls className="w-full max-h-60 rounded-xl bg-black" />
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      required
                      placeholder="Recording Title"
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
                    <a href={recordedUrl} download={`esp32-rec-${Date.now()}.webm`} className="btn-outline text-xs">
                      <Download className="w-4 h-4" /> Download WebM
                    </a>
                    <button type="submit" disabled={savingVideo} className="btn-primary text-xs">
                      <Save className="w-4 h-4" /> {savingVideo ? 'Saving...' : 'Save to Video Data Bank'}
                    </button>
                  </div>
                </form>
              )}

              {/* Captured Snapshots Gallery */}
              {snapshots.length > 0 && (
                <div className="industrial-card p-4 space-y-3">
                  <h3 className="font-bold text-sm text-ink">Captured Session Frames ({snapshots.length})</h3>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {snapshots.map((url, idx) => (
                      <button
                        type="button"
                        key={idx}
                        onClick={() => setSelectedSnapshot(url)}
                        className={`rounded-xl overflow-hidden border-2 transition-all ${
                          selectedSnapshot === url ? 'border-[#0A0A0A] ring-2 ring-[#0A0A0A]/20' : 'border-[#E5E5E2]'
                        }`}
                      >
                        <img src={assetUrl(url)} alt={`Snapshot ${idx + 1}`} className="w-full aspect-video object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* ForgeAI Image Analysis Panel */}
              <div className="industrial-card p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-bold text-ink flex items-center gap-2">
                    <Bot className="w-5 h-5 text-ink" />
                    ForgeAI Image Inspection Assistant
                  </h2>
                  <select
                    value={aiMode}
                    onChange={(e) => setAiMode(e.target.value)}
                    className="input-field py-1 px-2.5 text-xs w-36"
                  >
                    <option value="beginner">Beginner Mode</option>
                    <option value="advanced">Advanced Mode</option>
                  </select>
                </div>

                <form onSubmit={handleAnalyzeSnapshot} className="space-y-3">
                  {selectedSnapshot ? (
                    <div className="flex items-center gap-3 p-2.5 rounded-xl bg-background border border-[#E5E5E2]">
                      <img src={assetUrl(selectedSnapshot)} alt="Selected" className="w-20 h-14 object-cover rounded-lg" />
                      <div className="text-xs text-muted">Selected frame ready for ForgeAI inspection.</div>
                    </div>
                  ) : (
                    <div className="text-xs text-muted">Capture a frame above to inspect it with ForgeAI.</div>
                  )}

                  <div className="flex gap-2">
                    <input
                      value={aiQuestion}
                      onChange={(e) => setAiQuestion(e.target.value)}
                      placeholder="Ask ForgeAI about the captured image or equipment..."
                      className="input-field text-xs"
                    />
                    <button type="submit" disabled={aiAnalyzing || !selectedSnapshot} className="btn-primary text-xs shrink-0">
                      {aiAnalyzing ? 'Analyzing...' : 'Analyze Frame'}
                    </button>
                  </div>
                </form>

                {aiResult && (
                  <div className="p-4 rounded-xl bg-background border border-[#DCDCD7] space-y-3">
                    <div className="whitespace-pre-wrap text-xs text-ink leading-relaxed">{aiResult.content}</div>
                    {aiResult.references && (
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E5E5E2]">
                        {(aiResult.references.machines || []).map((m) => (
                          <Link
                            key={m._id}
                            to={`/knowledge-bank/${m.slug}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#DCDCD7] text-ink text-xs font-medium"
                          >
                            <BookOpen className="w-3.5 h-3.5" /> {m.name}
                          </Link>
                        ))}
                        {(aiResult.references.videos || []).map((v) => (
                          <Link
                            key={v._id}
                            to={`/video-bank?video=${v._id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0A0A0A] text-white text-xs font-medium"
                          >
                            <Film className="w-3.5 h-3.5" /> {v.title}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Training Session, Instructions, Observations, History */}
            <div className="space-y-5">
              <div className="industrial-card p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-ink">Training Session Console</h2>
                  {!session || session.status === 'completed' ? (
                    <button onClick={handleStartSession} className="btn-primary text-xs py-1.5 px-3.5">
                      Start Session
                    </button>
                  ) : (
                    <button
                      onClick={handleSaveAndStopSession}
                      className="px-3.5 py-1.5 rounded-full bg-danger text-white text-xs font-semibold"
                    >
                      End &amp; Save ({Math.floor(elapsed / 60)}:{(elapsed % 60).toString().padStart(2, '0')})
                    </button>
                  )}
                </div>

                {!session ? (
                  <p className="text-xs text-muted">
                    Start an authenticated session to send live repair instructions, record timestamped observations, and save snapshots to MongoDB.
                  </p>
                ) : (
                  <div className="space-y-4 text-xs">
                    <div>
                      <div className="font-semibold text-ink mb-1.5">Live Repair Instructions</div>
                      <form onSubmit={handleSendInstruction} className="flex gap-1.5 mb-2">
                        <input
                          value={instructionText}
                          onChange={(e) => setInstructionText(e.target.value)}
                          placeholder="Send step instruction to worker..."
                          className="input-field py-1.5 text-xs"
                        />
                        <button type="submit" className="btn-primary py-1.5 px-3">
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </form>
                      <div className="space-y-1.5 max-h-36 overflow-y-auto">
                        {(session.repairInstructions || []).map((ri, i) => (
                          <div key={i} className="p-2.5 rounded-xl bg-background border border-[#DCDCD7] text-ink">
                            <span className="font-semibold">{ri.senderName}: </span>
                            {ri.instruction}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="font-semibold text-ink mb-1.5 flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-ink" /> Timestamped Observations
                      </div>
                      <form onSubmit={handleAddObservation} className="flex gap-1.5 mb-2">
                        <input
                          value={observationText}
                          onChange={(e) => setObservationText(e.target.value)}
                          placeholder="Add observation..."
                          className="input-field py-1.5 text-xs"
                        />
                        <button type="submit" className="btn-primary py-1.5 px-3">
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </form>
                      <div className="space-y-1.5 max-h-36 overflow-y-auto">
                        {(session.observations || []).map((obs, i) => (
                          <div key={i} className="p-2.5 rounded-xl bg-background border border-[#E5E5E2]">
                            <span className="font-mono text-ink font-semibold mr-2">
                              [{Math.floor(obs.timestampSeconds / 60)}:{(obs.timestampSeconds % 60).toString().padStart(2, '0')}]
                            </span>
                            <span>{obs.note}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="font-semibold text-ink">Session Notes</div>
                      <textarea
                        rows={3}
                        value={sessionNotes}
                        onChange={(e) => setSessionNotes(e.target.value)}
                        placeholder="Document repair findings and follow-up actions..."
                        className="input-field text-xs"
                      />
                      <button type="button" onClick={handleSaveSessionNotes} className="btn-outline w-full text-xs py-1.5">
                        <Save className="w-3.5 h-3.5" /> Save Session Notes
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Saved Session History */}
              <div className="industrial-card p-5 space-y-3">
                <h3 className="font-bold text-ink text-sm flex items-center gap-2">
                  <History className="w-4 h-4 text-ink" /> Saved Training Sessions
                </h3>
                {pastSessions.length === 0 ? (
                  <p className="text-xs text-muted">No saved sessions yet.</p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {pastSessions.map((ps) => (
                      <div key={ps._id} className="p-3 rounded-xl bg-background border border-[#E5E5E2] text-xs space-y-1">
                        <div className="font-semibold text-ink">{ps.title}</div>
                        <div className="text-muted font-mono">
                          {new Date(ps.startTime).toLocaleString()} • {ps.snapshotUrls?.length || 0} frames •{' '}
                          {ps.observations?.length || 0} notes
                        </div>
                      </div>
                    ))}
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

function StatusCard({ label, value }) {
  const isGood = ['reachable', 'available', 'playing'].includes(value);
  const isWarn = ['loading', 'unknown'].includes(value);
  const isBad = ['unreachable', 'unavailable', 'error'].includes(value);

  const badgeClass = isGood
    ? 'bg-emerald-100 text-emerald-800'
    : isBad
    ? 'bg-danger/15 text-danger'
    : isWarn
    ? 'bg-[#EBEBE7] text-ink'
    : 'bg-[#F4F4F2] text-muted';

  const dotClass = isGood
    ? 'bg-emerald-500'
    : isBad
    ? 'bg-danger'
    : isWarn
    ? 'bg-[#0A0A0A]'
    : 'bg-muted';

  return (
    <div className="industrial-card px-4 py-3 flex items-center justify-between gap-2">
      <span className="text-xs font-medium text-muted">{label}</span>
      <span className={`badge-pill font-mono uppercase text-[11px] ${badgeClass}`}>
        <span className={`w-2 h-2 rounded-full ${dotClass}`} />
        {value.replace('_', ' ')}
      </span>
    </div>
  );
}

function ESP32SetupDocs() {
  const steps = [
    {
      title: '1. Flash ESP32-CAM Firmware',
      body: 'Flash your AI Thinker ESP32-CAM sketch and configure your shop-floor Wi-Fi SSID and password (never hardcode or expose credentials in the web frontend).',
    },
    {
      title: '2. Identify Camera IP & MJPEG Port',
      body: 'Verify your ESP32-CAM IP address (e.g. 10.214.29.45) and confirm the MJPEG stream loads at http://10.214.29.45/ on HTTP port 80.',
    },
    {
      title: '3. Local-Network vs HTTPS Remote Gateway',
      body: 'Over local HTTP (http://localhost:5173), the browser streams http://10.214.29.45/ directly. On an HTTPS deployment, browsers block http:// mixed content — configure a persistent authenticated HTTPS Gateway URL.',
    },
    {
      title: '4. Capture Frames & Record WebM',
      body: 'If a dedicated snapshot endpoint is not implemented on the ESP32-CAM yet, use "Capture Frame" during live playback to export frames via canvas and save them to MongoDB.',
    },
  ];

  return (
    <div className="industrial-card p-6 space-y-4">
      <h2 className="text-xl font-bold text-ink">ESP32-CAM Smart Glasses Integration Guide</h2>
      <div className="grid md:grid-cols-2 gap-4">
        {steps.map((s) => (
          <div key={s.title} className="p-4 rounded-xl bg-background border border-[#E5E5E2] space-y-1.5">
            <h3 className="font-bold text-ink text-sm">{s.title}</h3>
            <p className="text-xs text-muted leading-relaxed">{s.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
