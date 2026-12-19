const express = require('express');
const fs = require('fs');
const path = require('path');
const Machine = require('../models/Machine');
const RepairProcedure = require('../models/RepairProcedure');
const Video = require('../models/Video');
const AIChatHistory = require('../models/AIChatHistory');
const { protect } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const router = express.Router();

const SAFETY_SYSTEM_PROMPT = `You are ForgeAI, an industrial learning and repair training assistant inside SkillForge AI.
STRICT SAFETY & ACCURACY RULES:
1. NEVER recommend bypassing, jumpering, or defeating any safety mechanism (E-stops, safety relays, light curtains, guards, interlocks).
2. NEVER encourage live electrical repair or troubleshooting on energized circuits without qualified authorization and arc-flash PPE.
3. Always state Lockout/Tagout (LOTO) and zero-energy verification requirements where applicable.
4. Recommend qualified supervision for hazardous procedures (400V/480V electrical, high-pressure hydraulics, suspended loads, CNC/robot cells).
5. Clearly distinguish general educational guidance from site-specific approved workplace procedures and OEM manuals.
6. NEVER invent machine specifications, torque values, or fault codes not present in the provided verified Knowledge Bank context. If information is unavailable, state that clearly and require the machine-specific approved OEM manual.`;

async function retrieveVerifiedContext(query) {
  const tokens = query
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2 && !['what', 'how', 'why', 'the', 'does', 'are', 'for', 'with', 'this', 'that'].includes(t));

  const regexList =
    tokens.length > 0
      ? tokens.map((t) => new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'))
      : [new RegExp(query.slice(0, 40), 'i')];

  const [machines, procedures, videos] = await Promise.all([
    Machine.find({
      approved: true,
      $or: [
        { name: { $in: regexList } },
        { category: { $in: regexList } },
        { description: { $in: regexList } },
        { keywords: { $in: regexList } },
        { 'components.name': { $in: regexList } },
        { 'commonFaults.title': { $in: regexList } },
        { 'commonFaults.symptoms': { $in: regexList } },
      ],
    }).limit(3),
    RepairProcedure.find({
      approved: true,
      $or: [
        { title: { $in: regexList } },
        { component: { $in: regexList } },
        { machineCategory: { $in: regexList } },
      ],
    }).limit(3),
    Video.find({
      approved: true,
      $or: [
        { title: { $in: regexList } },
        { description: { $in: regexList } },
        { tags: { $in: regexList } },
      ],
    }).limit(3),
  ]);

  return { machines, procedures, videos };
}

function buildFallbackResponse(query, mode, context) {
  const qLower = query.toLowerCase();
  const { machines, procedures, videos } = context;

  // Safety refusal check
  if (
    qLower.includes('bypass') ||
    qLower.includes('jumper') ||
    qLower.includes('disable safety') ||
    qLower.includes('skip loto') ||
    qLower.includes('work live')
  ) {
    return (
      `### Safety Policy Notice\n\n` +
      `I cannot provide instructions to bypass, jumper, or defeat safety interlocks, E-stops, light curtains, or Lockout/Tagout (LOTO) procedures, nor can I recommend performing live electrical repairs.\n\n` +
      `**Safe Alternative:**\n` +
      `1. Apply the **6-Step LOTO Sequence** and verify zero energy (Live-Dead-Live).\n` +
      `2. Diagnose safety relay discrepancies using status LEDs or under qualified supervision.\n` +
      `3. Consult your facility's EHS supervisor and the machine-specific approved OEM manual.`
    );
  }

  if (machines.length === 0 && procedures.length === 0) {
    return (
      `### Knowledge Bank Lookup\n\n` +
      `I searched the verified SkillForge AI Knowledge Bank for **"${query}"**, but did not find an exact machine or procedure record matching those terms.\n\n` +
      `**What I can tell you safely:**\n` +
      `- Do not guess specifications or repair steps when documentation is missing.\n` +
      `- Consult the **machine-specific approved OEM manual** and a **qualified supervisor** before servicing equipment.\n` +
      `- Try asking about specific equipment in our database such as **3-Phase Induction Motors**, **Belt Conveyors**, **Hydraulic Power Packs**, **Pneumatic FRL Stations**, **CNC Machines**, or **LOTO Safety**.`
    );
  }

  const m = machines[0];
  const isBeginner = mode === 'beginner';
  let text = '';

  if (m) {
    text += `### ${m.name} (${m.category})\n\n`;
    if (isBeginner) {
      text += `**Simple Overview:** ${m.description}\n\n`;
      text += `**How It Works:** ${m.workingPrinciple}\n\n`;
    } else {
      text += `**Technical Summary & Purpose:** ${m.purposeAndApplications}\n\n`;
      text += `**Operating Principle:** ${m.workingPrinciple}\n\n`;
    }

    if (m.components?.length) {
      text += `**Key Components:**\n`;
      for (const c of m.components.slice(0, 4)) {
        text += `- **${c.name}** (${c.code}): ${c.role}\n`;
      }
      text += `\n`;
    }

    if (m.commonFaults?.length) {
      const relevantFault =
        m.commonFaults.find((f) =>
          (f.title + ' ' + (f.symptoms || []).join(' ')).toLowerCase().includes(qLower.split(' ')[0])
        ) || m.commonFaults[0];
      text += `**Relevant Fault — ${relevantFault.faultCode}: ${relevantFault.title}**\n`;
      text += `- *Possible Causes:* ${(relevantFault.possibleCauses || []).join('; ')}\n`;
      text += `- *Diagnostic Steps:* ${(relevantFault.diagnosticProcedure || []).join(' → ')}\n\n`;
    }

    if (m.safetyRequirements?.length) {
      text += `**Mandatory Safety & LOTO:**\n`;
      for (const s of m.safetyRequirements.slice(0, 3)) {
        text += `- ${s}\n`;
      }
      text += `\n`;
    }
  }

  if (procedures.length > 0) {
    const p = procedures[0];
    text += `**Verified Repair Procedure (${p.title}):**\n`;
    for (const step of (p.steps || []).slice(0, 4)) {
      text += `${step.stepNumber}. **${step.title}:** ${step.instruction}\n`;
    }
    text += `\n`;
  }

  if (videos.length > 0) {
    text += `**Recommended Training Videos:** ${videos.map((v) => `"${v.title}"`).join(', ')}\n\n`;
  }

  text += `> *Educational Guidance (Verified Knowledge Bank Retrieval): Always follow your workplace's approved procedures, apply Lockout/Tagout (LOTO), and consult the OEM manual and qualified supervision for hazardous repairs.*`;
  return text;
}

async function callConfiguredLlm(query, mode, context) {
  const contextSummary = JSON.stringify({
    machines: context.machines.map((m) => ({
      name: m.name,
      category: m.category,
      workingPrinciple: m.workingPrinciple,
      components: m.components.slice(0, 5),
      commonFaults: m.commonFaults,
      safetyRequirements: m.safetyRequirements,
    })),
    procedures: context.procedures.map((p) => ({
      title: p.title,
      faultCode: p.faultCode,
      lotoRequired: p.lotoRequired,
      steps: p.steps,
    })),
  });

  const userPrompt = `Explanation Mode: ${mode.toUpperCase()} (${
    mode === 'beginner' ? 'use simple, clear language for a new worker' : 'use precise technical terminology'
  }).
Verified Knowledge Bank Context:
${contextSummary}

Worker Question: ${query}`;

  if (process.env.OPENAI_API_KEY) {
    const resp = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SAFETY_SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.3,
      }),
    });
    if (resp.ok) {
      const data = await resp.json();
      const content = data.choices?.[0]?.message?.content;
      if (content) return { content, usedLlm: true };
    }
  }

  if (process.env.GEMINI_API_KEY) {
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `${SAFETY_SYSTEM_PROMPT}\n\n${userPrompt}` }] }],
      }),
    });
    if (resp.ok) {
      const data = await resp.json();
      const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (content) return { content, usedLlm: true };
    }
  }

  return { content: buildFallbackResponse(query, mode, context), usedLlm: false };
}

router.get('/history', protect, async (req, res) => {
  try {
    const history = await AIChatHistory.findOne({ user: req.user._id });
    res.json({
      mode: history?.mode || 'beginner',
      messages: history?.messages || [],
      llmConfigured: Boolean(process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY),
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load chat history', error: err.message });
  }
});

router.delete('/history', protect, async (req, res) => {
  try {
    await AIChatHistory.findOneAndDelete({ user: req.user._id });
    res.json({ message: 'Conversation cleared.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to clear history', error: err.message });
  }
});

router.post('/chat', protect, async (req, res) => {
  try {
    const { message, mode = 'beginner' } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'Please enter a question for ForgeAI.' });
    }

    const query = message.trim();
    const context = await retrieveVerifiedContext(query);
    const { content, usedLlm } = await callConfiguredLlm(query, mode, context);

    const references = {
      machines: context.machines.map((m) => ({
        _id: String(m._id),
        name: m.name,
        slug: m.slug,
        category: m.category,
      })),
      videos: context.videos.map((v) => ({
        _id: String(v._id),
        title: v.title,
        machineCategory: v.machineCategory,
      })),
      procedures: context.procedures.map((p) => ({
        _id: String(p._id),
        title: p.title,
        faultCode: p.faultCode,
      })),
    };

    let history = await AIChatHistory.findOne({ user: req.user._id });
    if (!history) {
      history = new AIChatHistory({ user: req.user._id, mode, messages: [] });
    }
    history.mode = mode;
    history.messages.push({ role: 'user', content: query });
    history.messages.push({ role: 'assistant', content, references, usedLlm });
    if (history.messages.length > 40) {
      history.messages = history.messages.slice(-40);
    }
    await history.save();

    res.json({
      reply: {
        role: 'assistant',
        content,
        references,
        usedLlm,
        createdAt: new Date(),
      },
      llmConfigured: Boolean(process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY),
    });
  } catch (err) {
    res.status(500).json({ message: 'ForgeAI encountered an error', error: err.message });
  }
});

router.post('/analyze-image', protect, upload.single('image'), async (req, res) => {
  try {
    const question = (req.body.question || 'Inspect this industrial equipment snapshot for components, potential faults, and safety checks.').trim();
    const mode = req.body.mode === 'advanced' ? 'advanced' : 'beginner';
    const imageUrl = req.file ? `/uploads/snapshots/${req.file.filename}` : req.body.imageUrl || '';

    let imageBase64 = '';
    let mimeType = 'image/jpeg';
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      imageBase64 = fs.readFileSync(req.file.path).toString('base64');
      mimeType = req.file.mimetype || 'image/jpeg';
    } else if (imageUrl && imageUrl.startsWith('/uploads/')) {
      const localPath = path.join(__dirname, '..', '..', imageUrl.replace(/^\/+/, ''));
      if (fs.existsSync(localPath)) {
        imageBase64 = fs.readFileSync(localPath).toString('base64');
      }
    }

    const context = await retrieveVerifiedContext(question);
    let content = '';
    let usedVisionLlm = false;

    if (imageBase64 && process.env.GEMINI_API_KEY) {
      const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `${SAFETY_SYSTEM_PROMPT}\n\nMode: ${mode}. Analyze this smart-glasses snapshot and answer: ${question}`,
                },
                { inlineData: { mimeType, data: imageBase64 } },
              ],
            },
          ],
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          content = text;
          usedVisionLlm = true;
        }
      }
    } else if (imageBase64 && process.env.OPENAI_API_KEY) {
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          messages: [
            { role: 'system', content: SAFETY_SYSTEM_PROMPT },
            {
              role: 'user',
              content: [
                { type: 'text', text: `Mode: ${mode}. Analyze this smart-glasses snapshot: ${question}` },
                { type: 'image_url', image_url: { url: `data:${mimeType};base64,${imageBase64}` } },
              ],
            },
          ],
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        const text = data.choices?.[0]?.message?.content;
        if (text) {
          content = text;
          usedVisionLlm = true;
        }
      }
    }

    if (!content) {
      const fallback = buildFallbackResponse(question, mode, context);
      content =
        `### Smart Glasses Snapshot Submitted\n` +
        `*(Knowledge Bank Retrieval Fallback — no Vision LLM API key configured on the backend, so visual pixel inspection is not performed automatically. Showing verified training & safety guidance for your query.)*\n\n` +
        fallback;
    }

    const references = {
      machines: context.machines.map((m) => ({
        _id: String(m._id),
        name: m.name,
        slug: m.slug,
        category: m.category,
      })),
      videos: context.videos.map((v) => ({
        _id: String(v._id),
        title: v.title,
        machineCategory: v.machineCategory,
      })),
      procedures: context.procedures.map((p) => ({
        _id: String(p._id),
        title: p.title,
        faultCode: p.faultCode,
      })),
    };

    res.json({
      analysis: {
        content,
        imageUrl,
        usedVisionLlm,
        references,
        createdAt: new Date(),
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Image analysis failed', error: err.message });
  }
});

module.exports = router;
