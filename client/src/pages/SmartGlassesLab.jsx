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

export default function SmartGlassesLab() {
  const [device, setDevice] = useState(null);
  const [config, setConfig] = useState(DEFAULT_GLASSES_CONFIG);
  const [loadingInit, setLoadingInit] = useState(true);

  // Three separate, genuine statuses (never faked)
  const [cameraReachability, setCameraReachability] = useState('unknown'); // unknown | reachable | unreachable
  const [gatewayAvailability, setGatewayAvailability] = useState('not_configured'); // not_configured | unknown | available | unavailable
  const [streamPlayback, setStreamPlayback] = useState('stopped'); // stopped | loading | playing | error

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
    'Identify the equipment components in this smart-glasses view and list safety/LOTO checks.'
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

  useEffect(() => {
    initSmartGlasses();
    loadPastSessions();
    return () => stopRecordingCleanup();
  }, []);

  useEffect(() => {
    if (!session || session.status !== 'active') return;
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [session]);

  async function initSmartGlasses() {
    setLoadingInit(true);
    try {
      const res = await api.get('/cameras?deviceType=smart_glasses');
      let cam = (res.cameras || [])[0];
      if (!cam) {
        const created = await api.post('/cameras', DEFAULT_GLASSES_CONFIG);
        cam = created.camera;
      } else if (cam.streamUrl === 'http://10.214.29.45:81/stream') {
        // Migrate legacy :81/stream record to actual port 80 http://10.214.29.45/ hardware config
        const migrated = await api.put(`/cameras/${cam._id}`, {
          ...DEFAULT_GLASSES_CONFIG,
          gatewayUrl: cam.gatewayUrl || '',
        });
        cam = migrated.camera;
      }

      setDevice(cam);
      setConfig({
        name: cam.name || DEFAULT_GLASSES_CONFIG.name,
        deviceType: 'smart_glasses',
        location: cam.location || DEFAULT_GLASSES_CONFIG.location,
        ipAddress: cam.ipAddress || '10.214.29.45',
        port: cam.port || 80,
        streamEndpoint: cam.streamEndpoint || '/',
        snapshotEndpoint: cam.snapshotEndpoint || '',
        streamUrl: cam.streamUrl || 'http://10.214.29.45/',
        snapshotUrl: cam.snapshotUrl || '',
        controlUrl: cam.controlUrl || 'http://10.214.29.45/',
        gatewayUrl: cam.gatewayUrl || '',
        useProxy: Boolean(cam.useProxy),
      });
      setCameraReachability(cam.cameraReachability || 'unknown');
      setGatewayAvailability(cam.gatewayUrl ? cam.gatewayAvailability || 'unknown' : 'not_configured');
      setStreamPlayback('stopped');
    } catch (err) {
      setErrorMsg(`Failed to load smart glasses config: ${err.message}`);
    } finally {
      setLoadingInit(false);
    }
  }

  async function loadPastSessions() {
    try {
      const res = await api.get('/cameras/sessions/list?deviceType=smart_glasses');
      setPastSessions(res.sessions || []);
    } catch {
      // non-fatal
    }
  }

  // Save configuration persistently WITHOUT marking the camera connected!
  async function saveDeviceConfig(e) {
    if (e) e.preventDefault();
    if (!device) return null;
    setErrorMsg('');
    const res = await api.put(`/cameras/${device._id}`, config);
    const updated = res.camera;
    setDevice(updated);
    setCameraReachability(updated.cameraReachability || 'unknown');
    setGatewayAvailability(updated.gatewayUrl ? updated.gatewayAvailability || 'unknown' : 'not_configured');
    setStreamPlayback('stopped');
    setStreamActive(false);
    setStatusMsg('Device settings saved to MongoDB. Click "Connect & Stream" to verify live reachability.');
    return updated;
  }

  function buildEffectiveStreamUrl() {
    if (config.useProxy && device) {
      const token = getToken();
      return `${API_BASE}/cameras/${device._id}/proxy/stream?token=${encodeURIComponent(token || '')}&t=${Date.now()}`;
    }
    if (config.gatewayUrl && config.gatewayUrl.trim()) {
      const gw = config.gatewayUrl.trim();
      const sep = gw.includes('?') ? '&' : '?';
      return `${gw}${sep}t=${Date.now()}`;
    }
    const base = (config.streamUrl || 'http://10.214.29.45/').trim();
    const sep = base.includes('?') ? '&' : '?';
    return `${base}${sep}t=${Date.now()}`;
  }

  async function handleConnect() {
    setErrorMsg('');
    setStatusMsg('');
    setStreamPlayback('loading');

    try {
      const savedCam = await saveDeviceConfig();
      const camId = savedCam?._id || device?._id;
      setStatusMsg('');

      // Check mixed-content restriction before attempting direct http:// stream on HTTPS page
      const targetUrl = buildEffectiveStreamUrl();
      if (isHttpsPage && targetUrl.startsWith('http://')) {
        setCameraReachability('unknown');
        setStreamPlayback('error');
        setStreamActive(false);
        setErrorMsg(
          `HTTPS Mixed-Content Blocked: This browser page is served over HTTPS, so it cannot directly load "${config.streamUrl}" over insecure HTTP. Configure an authenticated HTTPS Gateway URL above (e.g. a reverse proxy on your LAN) OR open SkillForge AI locally over HTTP (http://localhost:5173) on the same network as 10.214.29.45.`
        );
        return;
      }

      // If using backend proxy or gateway probe, run server-side reachability check
      if (config.useProxy && camId) {
        try {
          const probe = await api.post(`/cameras/${camId}/test`, {});
          setDevice(probe.camera);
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
    if (device) {
      const res = await api.post(`/cameras/${device._id}/disconnect`, {});
      setDevice(res.camera);
    }
    setStatusMsg('Smart glasses stream stopped.');
  }

  async function handleStartSession() {
    const res = await api.post('/cameras/sessions', {
      title: `Smart Glasses Session (${new Date().toLocaleTimeString()})`,
      topic: 'First-Person Industrial Inspection & Guided Repair',
      cameraId: device?._id,
      cameraName: config.name,
      deviceType: 'smart_glasses',
    });
    setSession(res.session);
    setElapsed(0);
    setSessionNotes('');
    setStatusMsg('Authenticated smart-glasses training session started.');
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

      if (hasSnapshotEndpoint && config.useProxy && device) {
        const token = getToken();
        const resp = await fetch(`${API_BASE}/cameras/${device._id}/proxy/snapshot`, {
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
        // Snapshot endpoint not implemented yet on ESP32-CAM: capture current live MJPEG frame via canvas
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
                      'Browser blocked exporting the cross-origin MJPEG frame. Route stream through the HTTPS Gateway/Proxy or implement a CORS-enabled snapshot endpoint.'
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
      setStatusMsg('Snapshot captured and saved.');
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
            // cross-origin frame guard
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
      fd.append('video', recordedBlob, `smart-glasses-rec-${Date.now()}.webm`);
      fd.append('title', saveTitle || `Smart Glasses Recording (${new Date().toLocaleTimeString()})`);
      fd.append('description', sessionNotes || 'First-person repair recording from AI Thinker ESP32-CAM Smart Glasses.');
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
      setErrorMsg('Capture or select a snapshot first to analyze with ForgeAI.');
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
    return <div className="p-8 text-center text-muted">Loading Smart Glasses Lab...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
            <Glasses className="w-6 h-6 text-primary" />
            Smart Glasses Lab (AI Thinker ESP32-CAM)
          </h1>
          <p className="text-sm text-muted mt-1">
            First-person wireless ESP32-CAM MJPEG streaming, trainer guidance, and ForgeAI inspection.
          </p>
        </div>

        {config.controlUrl && !isHttpsPage && (
          <a href={config.controlUrl} target="_blank" rel="noreferrer" className="btn-outline text-xs py-1.5 px-3">
            Open Camera Feed Tab <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {/* Separate Status Telemetry Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatusCard label="Camera Reachability" value={cameraReachability} />
        <StatusCard label="HTTPS Gateway Availability" value={gatewayAvailability} />
        <StatusCard label="Stream Playback" value={streamPlayback} />
      </div>

      {/* Security & Network Handling Notice */}
      <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 text-xs text-ink flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold">Authenticated Access &amp; Network Security</div>
          <p className="text-muted leading-relaxed">
            All Smart Glasses sessions and gateway proxy routes require authenticated JWT access, and Wi-Fi credentials are never exposed.
            {isHttpsPage
              ? ' Because this site is running over HTTPS, browsers block direct http://10.214.29.45/ mixed content. Configure a dedicated HTTPS Gateway URL below for remote streaming, or run locally over HTTP on the same LAN.'
              : ' Local HTTP detected — direct LAN streaming connects to your configured MJPEG URL.'}
          </p>
        </div>
      </div>

      {isTempTunnel && (
        <div className="p-3 rounded-lg bg-accent/20 border border-accent text-ink text-xs flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            <strong>Temporary Tunnel Detected:</strong> Avoid relying on temporary tunnel URLs as permanent production configuration; use a persistent authenticated reverse proxy/gateway for production deployments.
          </span>
        </div>
      )}

      {statusMsg && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">{statusMsg}</div>
      )}
      {errorMsg && (
        <div className="p-3 rounded-lg bg-danger/10 border border-danger/30 text-danger text-sm flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-5">
          {/* Device Configuration Card */}
          <form onSubmit={saveDeviceConfig} className="industrial-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold text-ink text-sm">ESP32-CAM Smart Glasses Configuration</h2>
              <button type="submit" className="btn-outline text-xs py-1.5 px-3">
                <Save className="w-3.5 h-3.5" /> Save Settings
              </button>
            </div>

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
                  Snapshot Endpoint <span className="font-normal">(optional — leave blank if unimplemented)</span>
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
                    className="accent-primary"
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
          <div ref={viewerRef} className="industrial-card overflow-hidden bg-[#0B1713] text-white">
            <div className="aspect-video relative flex items-center justify-center">
              {streamActive && streamUrlActive ? (
                <>
                  {streamPlayback === 'loading' && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-10 text-xs font-mono">
                      <RefreshCw className="w-5 h-5 animate-spin mr-2 text-accent" />
                      Loading MJPEG stream from {config.gatewayUrl || config.streamUrl}...
                    </div>
                  )}
                  <img
                    ref={imgRef}
                    src={streamUrlActive}
                    alt="Smart Glasses Live MJPEG Feed"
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
                        `Stream playback failed from ${config.gatewayUrl || config.streamUrl}. Verify the ESP32-CAM is powered on, on a reachable network, and not locked by another open browser tab.`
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
                    Target MJPEG URL: <code className="text-accent">{config.gatewayUrl || config.streamUrl}</code>.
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
            <div className="p-3 bg-[#10221C] border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={captureSnapshot}
                  className="px-3 py-2 rounded-lg bg-accent text-ink text-xs font-semibold flex items-center gap-1.5 hover:brightness-95"
                >
                  <Camera className="w-3.5 h-3.5" /> Capture Frame
                </button>

                {!recording ? (
                  <button
                    type="button"
                    onClick={startRecording}
                    disabled={streamPlayback !== 'playing'}
                    className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-medium flex items-center gap-1.5"
                  >
                    <CircleDot className="w-3.5 h-3.5 text-danger" /> Record WebM
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="px-3 py-2 rounded-lg bg-danger text-white text-xs font-medium flex items-center gap-1.5"
                  >
                    <Square className="w-3.5 h-3.5" /> Stop Recording
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => viewerRef.current?.requestFullscreen?.()}
                className="p-2 rounded-lg hover:bg-white/10 text-white/80"
                title="Fullscreen"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <canvas ref={canvasRef} className="hidden" />

          {/* Save Recorded WebM Video */}
          {recordedUrl && (
            <form onSubmit={saveRecordingToMongo} className="industrial-card p-5 space-y-3 border-2 border-accent">
              <h3 className="font-bold text-ink">Save Smart-Glasses Recording</h3>
              <video src={recordedUrl} controls className="w-full max-h-60 rounded-lg bg-black" />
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
                <a href={recordedUrl} download={`smart-glasses-${Date.now()}.webm`} className="btn-outline text-xs">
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
                    className={`rounded-lg overflow-hidden border-2 transition-all ${
                      selectedSnapshot === url ? 'border-primary ring-2 ring-primary/30' : 'border-[#D4DBD3]'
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
                <Bot className="w-5 h-5 text-primary" />
                ForgeAI Smart-Glasses Image Assistant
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
                <div className="flex items-center gap-3 p-2.5 rounded-lg bg-background border border-[#E6EBE4]">
                  <img src={assetUrl(selectedSnapshot)} alt="Selected" className="w-20 h-14 object-cover rounded" />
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
                  {aiAnalyzing ? 'Analyzing...' : 'Analyze with ForgeAI'}
                </button>
              </div>
            </form>

            {aiResult && (
              <div className="p-4 rounded-xl bg-background border border-[#D4DBD3] space-y-3">
                <div className="whitespace-pre-wrap text-xs text-ink leading-relaxed">{aiResult.content}</div>
                {aiResult.references && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E2E6DF]">
                    {(aiResult.references.machines || []).map((m) => (
                      <Link
                        key={m._id}
                        to={`/knowledge-bank/${m.slug}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-primary/10 text-primary text-xs font-medium"
                      >
                        <BookOpen className="w-3.5 h-3.5" /> {m.name}
                      </Link>
                    ))}
                    {(aiResult.references.videos || []).map((v) => (
                      <Link
                        key={v._id}
                        to={`/video-bank?video=${v._id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-accent/20 text-ink text-xs font-medium"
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
                <button onClick={handleStartSession} className="btn-accent text-xs py-1.5 px-3">
                  Start Session
                </button>
              ) : (
                <button
                  onClick={handleSaveAndStopSession}
                  className="px-3 py-1.5 rounded-lg bg-danger text-white text-xs font-semibold"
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
                      <div key={i} className="p-2 rounded bg-accent/15 border border-accent/40 text-ink">
                        <span className="font-semibold">{ri.senderName}: </span>
                        {ri.instruction}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-ink mb-1.5 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-primary" /> Timestamped Observations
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
                      <div key={i} className="p-2 rounded bg-background border border-[#E6EBE4]">
                        <span className="font-mono text-primary font-semibold mr-2">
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
              <History className="w-4 h-4 text-primary" /> Saved Smart-Glasses Sessions
            </h3>
            {pastSessions.length === 0 ? (
              <p className="text-xs text-muted">No saved smart-glasses sessions yet.</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {pastSessions.map((ps) => (
                  <div key={ps._id} className="p-3 rounded-lg bg-background border border-[#E6EBE4] text-xs space-y-1">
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
    ? 'bg-accent/25 text-ink'
    : 'bg-[#E6EBE4] text-muted';

  const dotClass = isGood
    ? 'bg-emerald-500'
    : isBad
    ? 'bg-danger'
    : isWarn
    ? 'bg-accent'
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
