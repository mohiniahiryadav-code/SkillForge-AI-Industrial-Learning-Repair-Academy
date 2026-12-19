const express = require('express');
const http = require('http');
const https = require('https');
const Camera = require('../models/Camera');
const TrainingSession = require('../models/TrainingSession');
const { protect, authorize } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const router = express.Router();

function resolveStreamUrl(camera) {
  if (camera.gatewayUrl && camera.gatewayUrl.trim()) {
    const gw = camera.gatewayUrl.trim().replace(/\/+$/, '');
    const ep = (camera.streamEndpoint || '/stream').startsWith('/') ? camera.streamEndpoint || '/stream' : `/${camera.streamEndpoint}`;
    return `${gw}${ep}`;
  }
  if (camera.streamUrl && camera.streamUrl.trim()) {
    return camera.streamUrl.trim();
  }
  const host = (camera.ipAddress || '').replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  const port = camera.port ? `:${camera.port}` : '';
  const ep = (camera.streamEndpoint || '/stream').startsWith('/') ? camera.streamEndpoint || '/stream' : `/${camera.streamEndpoint}`;
  return `http://${host}${port}${ep}`;
}

function resolveSnapshotUrl(camera) {
  if (camera.gatewayUrl && camera.gatewayUrl.trim()) {
    const gw = camera.gatewayUrl.trim().replace(/\/+$/, '');
    const ep = (camera.snapshotEndpoint || '/capture').startsWith('/') ? camera.snapshotEndpoint || '/capture' : `/${camera.snapshotEndpoint}`;
    return `${gw}${ep}`;
  }
  if (camera.snapshotUrl && camera.snapshotUrl.trim()) {
    return camera.snapshotUrl.trim();
  }
  const host = (camera.ipAddress || '').replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  const port = camera.port && camera.port !== 81 ? `:${camera.port}` : '';
  const ep = (camera.snapshotEndpoint || '/capture').startsWith('/') ? camera.snapshotEndpoint || '/capture' : `/${camera.snapshotEndpoint}`;
  return `http://${host}${port}${ep}`;
}

function isValidIpOrHost(value) {
  if (!value || typeof value !== 'string') return false;
  const cleaned = value.trim();
  return /^[a-zA-Z0-9.-]{3,100}$/.test(cleaned);
}

function sanitizeHttpUrl(urlStr) {
  if (!urlStr || typeof urlStr !== 'string') return '';
  const trimmed = urlStr.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (!['http:', 'https:'].includes(parsed.protocol)) return '';
    // Strip any embedded credentials
    parsed.username = '';
    parsed.password = '';
    return parsed.toString();
  } catch {
    return '';
  }
}

router.get('/', protect, async (req, res) => {
  try {
    const filter = {};
    if (req.query.deviceType) filter.deviceType = req.query.deviceType;
    const cameras = await Camera.find(filter).sort({ createdAt: 1 });
    res.json({ cameras });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load cameras', error: err.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const {
      name,
      deviceType,
      location,
      ipAddress,
      port,
      streamEndpoint,
      snapshotEndpoint,
      streamUrl,
      snapshotUrl,
      controlUrl,
      gatewayUrl,
      useProxy,
    } = req.body;

    let derivedIp = ipAddress;
    if (!derivedIp && streamUrl) {
      try {
        derivedIp = new URL(streamUrl).hostname;
      } catch {
        derivedIp = '';
      }
    }

    if (!name || !isValidIpOrHost(derivedIp)) {
      return res.status(400).json({ message: 'Valid camera name and IP address/hostname are required.' });
    }

    const camera = await Camera.create({
      name: name.trim(),
      deviceType: deviceType === 'smart_glasses' ? 'smart_glasses' : 'bench_cam',
      location: location || (deviceType === 'smart_glasses' ? 'Wearable Smart Glasses' : 'Shop Floor Lab'),
      ipAddress: derivedIp.trim(),
      port: Number(port) || 81,
      streamEndpoint: streamEndpoint || '/stream',
      snapshotEndpoint: snapshotEndpoint || '/capture',
      streamUrl: sanitizeHttpUrl(streamUrl),
      snapshotUrl: sanitizeHttpUrl(snapshotUrl),
      controlUrl: sanitizeHttpUrl(controlUrl),
      gatewayUrl: sanitizeHttpUrl(gatewayUrl),
      useProxy: useProxy !== false,
      status: 'disconnected',
      createdBy: req.user._id,
    });
    res.status(201).json({ camera });
  } catch (err) {
    res.status(400).json({ message: 'Failed to add camera', error: err.message });
  }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const {
      name,
      deviceType,
      location,
      ipAddress,
      port,
      streamEndpoint,
      snapshotEndpoint,
      streamUrl,
      snapshotUrl,
      controlUrl,
      gatewayUrl,
      useProxy,
    } = req.body;

    const camera = await Camera.findById(req.params.id);
    if (!camera) return res.status(404).json({ message: 'Camera not found.' });

    if (name) camera.name = name.trim();
    if (deviceType) camera.deviceType = deviceType === 'smart_glasses' ? 'smart_glasses' : 'bench_cam';
    if (location !== undefined) camera.location = location;
    if (streamUrl !== undefined) camera.streamUrl = sanitizeHttpUrl(streamUrl);
    if (snapshotUrl !== undefined) camera.snapshotUrl = sanitizeHttpUrl(snapshotUrl);
    if (controlUrl !== undefined) camera.controlUrl = sanitizeHttpUrl(controlUrl);
    if (gatewayUrl !== undefined) camera.gatewayUrl = sanitizeHttpUrl(gatewayUrl);

    if (ipAddress) {
      if (!isValidIpOrHost(ipAddress)) {
        return res.status(400).json({ message: 'Invalid IP address or hostname.' });
      }
      camera.ipAddress = ipAddress.trim();
    } else if (camera.streamUrl) {
      try {
        camera.ipAddress = new URL(camera.streamUrl).hostname;
      } catch {
        // ignore
      }
    }

    if (port !== undefined) camera.port = Number(port) || 81;
    if (streamEndpoint) camera.streamEndpoint = streamEndpoint;
    if (snapshotEndpoint) camera.snapshotEndpoint = snapshotEndpoint;
    if (useProxy !== undefined) camera.useProxy = Boolean(useProxy);

    await camera.save();
    res.json({ camera });
  } catch (err) {
    res.status(400).json({ message: 'Failed to update camera', error: err.message });
  }
});

router.delete('/:id', protect, authorize('trainer', 'admin'), async (req, res) => {
  try {
    await Camera.findByIdAndDelete(req.params.id);
    res.json({ message: 'Camera configuration removed.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete camera', error: err.message });
  }
});

// Genuine connectivity probe — tests snapshot & stream availability before marking connected
router.post('/:id/test', protect, async (req, res) => {
  try {
    const camera = await Camera.findById(req.params.id);
    if (!camera) return res.status(404).json({ message: 'Camera not found.' });

    const snapUrl = resolveSnapshotUrl(camera);
    const streamUrl = resolveStreamUrl(camera);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);

    try {
      const response = await fetch(snapUrl, { method: 'GET', signal: controller.signal });
      clearTimeout(timeout);

      if (!response.ok) {
        camera.status = 'error';
        camera.lastError = `ESP32-CAM responded with HTTP ${response.status} at ${snapUrl}`;
        await camera.save();
        return res.status(502).json({
          connected: false,
          camera,
          message: camera.lastError,
        });
      }

      if (response.body && typeof response.body.cancel === 'function') {
        response.body.cancel().catch(() => {});
      }

      camera.status = 'connected';
      camera.lastConnected = new Date();
      camera.lastError = '';
      await camera.save();

      return res.json({
        connected: true,
        camera,
        resolvedStreamUrl: streamUrl,
        resolvedSnapshotUrl: snapUrl,
        message: `Connected to ${camera.name} (${camera.ipAddress})`,
      });
    } catch (netErr) {
      clearTimeout(timeout);
      const reason =
        netErr.name === 'AbortError'
          ? `Connection timed out after 3.5s reaching ${snapUrl}. Ensure the ESP32-CAM is powered on and on the same reachable network (or configure a Secure Gateway URL for cloud deployments).`
          : `Unreachable (${netErr.message}) at ${snapUrl}. Ensure the server/browser and camera are on a reachable network.`;

      camera.status = 'error';
      camera.lastError = reason;
      await camera.save();

      return res.status(502).json({
        connected: false,
        camera,
        message: reason,
      });
    }
  } catch (err) {
    res.status(500).json({ message: 'Camera test failed', error: err.message });
  }
});

router.post('/:id/disconnect', protect, async (req, res) => {
  try {
    const camera = await Camera.findByIdAndUpdate(
      req.params.id,
      { status: 'disconnected', lastError: '' },
      { new: true }
    );
    if (!camera) return res.status(404).json({ message: 'Camera not found.' });
    res.json({ camera });
  } catch (err) {
    res.status(500).json({ message: 'Disconnect failed', error: err.message });
  }
});

// Backend MJPEG stream proxy to solve CORS, hide private IP, & handle HTTPS mixed-content
router.get('/:id/proxy/stream', protect, async (req, res) => {
  try {
    const camera = await Camera.findById(req.params.id);
    if (!camera) return res.status(404).json({ message: 'Camera not found.' });

    const targetUrl = resolveStreamUrl(camera);
    const client = targetUrl.startsWith('https') ? https : http;

    const proxyReq = client.get(targetUrl, { timeout: 5000 }, (proxyRes) => {
      if (proxyRes.statusCode && proxyRes.statusCode >= 400) {
        res.status(502).json({ message: `ESP32-CAM stream error: HTTP ${proxyRes.statusCode}` });
        return;
      }

      res.writeHead(200, {
        'Content-Type': proxyRes.headers['content-type'] || 'multipart/x-mixed-replace; boundary=frame',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Connection: 'keep-alive',
      });

      proxyRes.pipe(res);
    });

    proxyReq.on('timeout', () => {
      proxyReq.destroy();
      if (!res.headersSent) {
        res.status(504).json({ message: `Timed out connecting to ESP32-CAM stream.` });
      }
    });

    proxyReq.on('error', (err) => {
      if (!res.headersSent) {
        res.status(502).json({ message: `Cannot reach ESP32-CAM stream: ${err.message}` });
      }
    });

    req.on('close', () => {
      proxyReq.destroy();
    });
  } catch (err) {
    if (!res.headersSent) {
      res.status(500).json({ message: 'Proxy stream failed', error: err.message });
    }
  }
});

// Backend snapshot proxy (uses port 80 /capture by default on AI Thinker ESP32-CAM)
router.get('/:id/proxy/snapshot', protect, async (req, res) => {
  try {
    const camera = await Camera.findById(req.params.id);
    if (!camera) return res.status(404).json({ message: 'Camera not found.' });

    const targetUrl = resolveSnapshotUrl(camera);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);

    const response = await fetch(targetUrl, { signal: controller.signal });
    clearTimeout(timeout);

    if (!response.ok) {
      return res.status(502).json({ message: `Snapshot failed: HTTP ${response.status}` });
    }

    const arrayBuf = await response.arrayBuffer();
    res.set('Content-Type', response.headers.get('content-type') || 'image/jpeg');
    res.send(Buffer.from(arrayBuf));
  } catch (err) {
    res.status(502).json({ message: `Snapshot unreachable: ${err.message}` });
  }
});

// Save a captured snapshot image from browser
router.post('/snapshots/save', protect, upload.single('snapshot'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Snapshot image file required.' });
    }
    res.status(201).json({
      snapshotUrl: `/uploads/snapshots/${req.file.filename}`,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to save snapshot', error: err.message });
  }
});

// Live Training Sessions
router.get('/sessions/list', protect, async (req, res) => {
  try {
    const filter = {};
    if (req.query.deviceType) filter.deviceType = req.query.deviceType;
    const sessions = await TrainingSession.find(filter)
      .populate('camera', 'name deviceType')
      .populate('trainer', 'name')
      .sort({ startTime: -1 })
      .limit(30);
    res.json({ sessions });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load sessions', error: err.message });
  }
});

router.post('/sessions', protect, async (req, res) => {
  try {
    const { title, topic, cameraId, cameraName, deviceType, instructions, warnings, checklist } = req.body;
    const session = await TrainingSession.create({
      title: title || 'Live Training Session',
      topic: topic || 'Equipment Inspection & Fault Walkthrough',
      learner: req.user.role === 'learner' ? req.user._id : undefined,
      trainer: req.user.role !== 'learner' ? req.user._id : undefined,
      camera: cameraId || undefined,
      cameraName: cameraName || 'ESP32-CAM Unit',
      deviceType: deviceType === 'smart_glasses' ? 'smart_glasses' : 'bench_cam',
      instructions: Array.isArray(instructions)
        ? instructions
        : [
            'Verify Lockout/Tagout (LOTO) before bringing camera near rotating parts.',
            'Position ESP32-CAM 25–40 cm from target component with steady lighting.',
            'Inspect terminal lugs, belt tension, or bearing housing for anomalies.',
            'Capture snapshot or record demonstration for the Industrial Video Data Bank.',
          ],
      warnings: Array.isArray(warnings)
        ? warnings
        : ['Keep wireless camera housing clear of live 400V busbars and pinch points.'],
      checklist: Array.isArray(checklist)
        ? checklist
        : [
            { item: 'Area clear and PPE verified', completed: false },
            { item: 'Camera stream focused and stable', completed: false },
            { item: 'Target component inspected', completed: false },
            { item: 'Observations logged with timestamps', completed: false },
          ],
    });
    res.status(201).json({ session });
  } catch (err) {
    res.status(400).json({ message: 'Failed to start training session', error: err.message });
  }
});

router.put('/sessions/:sessionId', protect, async (req, res) => {
  try {
    const session = await TrainingSession.findById(req.params.sessionId);
    if (!session) return res.status(404).json({ message: 'Training session not found.' });

    const { status, sessionNotes, checklist, observation, repairInstruction, snapshotUrl, recordingUrl } = req.body;
    if (status) {
      session.status = status;
      if (status === 'completed' && !session.endTime) session.endTime = new Date();
    }
    if (sessionNotes !== undefined) session.sessionNotes = sessionNotes;
    if (Array.isArray(checklist)) session.checklist = checklist;
    if (observation && observation.note) {
      session.observations.push({
        timestampSeconds: Number(observation.timestampSeconds) || 0,
        note: observation.note,
        authorName: req.user.name,
      });
    }
    if (repairInstruction && repairInstruction.trim()) {
      session.repairInstructions.push({
        instruction: repairInstruction.trim(),
        senderName: req.user.name,
        sentAt: new Date(),
      });
    }
    if (snapshotUrl) session.snapshotUrls.push(snapshotUrl);
    if (recordingUrl) session.recordingUrl = recordingUrl;

    await session.save();
    res.json({ session });
  } catch (err) {
    res.status(400).json({ message: 'Failed to update session', error: err.message });
  }
});

module.exports = router;
