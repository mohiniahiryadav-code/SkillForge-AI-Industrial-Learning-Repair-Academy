import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Bot,
  Camera,
  Film,
  Play,
  Wrench,
  ArrowRight,
  ArrowUpRight,
  AlertTriangle,
  Glasses,
  Cpu,
  ShieldCheck,
  Plus,
  Minus,
} from 'lucide-react';
import { api, assetUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeWorkflowStep, setActiveWorkflowStep] = useState(0);

  useEffect(() => {
    api
      .get('/dashboard')
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-muted">Loading your industrial training workspace...</div>;
  }

  const stats = data?.stats || {};
  const avgProgress = stats.avgProgress || 0;
  const connectedCount = data?.cameraSummary?.connected || 0;

  return (
    <div className="space-y-8">
      {/* Fynite-Echo Inspired Futuristic Hero */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="relative rounded-3xl bg-gradient-to-br from-[#FBFBFB] via-[#F2F2EF] to-[#E9E9E4] border border-[#E2E2DD] p-6 sm:p-10 overflow-hidden shadow-card"
      >
        {/* Giant Subtle Watermark Display Text */}
        <div className="pointer-events-none select-none absolute inset-x-0 top-4 text-center text-[64px] sm:text-[110px] lg:text-[138px] font-black tracking-tighter text-[#0A0A0A]/[0.04] leading-none uppercase">
          SKILLFORGE
        </div>

        {/* Animated Concentric Radial Halo */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
          className="pointer-events-none absolute -right-24 -top-24 w-[460px] h-[460px] rounded-full border border-dashed border-[#0A0A0A]/10"
        />

        <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="inline-block px-3.5 py-1 rounded-full bg-[#FF5A1F]/10 border border-[#FF5A1F]/30 text-[10px] font-mono uppercase tracking-[0.16em] text-[#FF5A1F] font-semibold"
            >
              NEXT GENERATION · {user?.profile?.industrialField || 'INDUSTRIAL ACADEMY'}
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.4 }}
              className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.03] text-[#0A0A0A]"
            >
              Train Beyond
              <br />
              <span className="text-[#7A7A75]">Limits.</span>
            </motion.h1>

            <p className="text-sm sm:text-base text-[#525252] max-w-md leading-relaxed">
              Welcome back, <strong>{user?.name?.split(' ')[0]}</strong>. Engineered for industrial technicians who
              demand live ESP32-CAM smart-glasses guidance, 3D assemblies, and ForgeAI diagnostics.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                to="/live-lab"
                className="group inline-flex items-center gap-3 pl-5 pr-1.5 py-1.5 rounded-full bg-[#FF5A1F] text-white text-sm font-semibold hover:bg-[#E04812] transition-all shadow-sm hover:shadow-md"
              >
                <span>Launch Smart Glasses Lab</span>
                <span className="w-8 h-8 rounded-full bg-white text-[#FF5A1F] flex items-center justify-center group-hover:rotate-45 transition-transform">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </Link>

              <Link
                to="/academy"
                className="inline-flex items-center gap-2.5 text-sm font-medium text-[#0A0A0A] hover:opacity-75 transition-opacity"
              >
                <span className="w-9 h-9 rounded-full bg-white border border-[#DCDCD7] flex items-center justify-center shadow-xs">
                  <Play className="w-3.5 h-3.5 ml-0.5 fill-current" />
                </span>
                <span>Watch Academy</span>
              </Link>
            </div>
          </div>

          {/* Right: Centerpiece Smart Glasses Visor + Floating Callout Spec Pills */}
          <div className="lg:col-span-6 relative flex flex-col items-center justify-center py-4">
            <div className="relative w-full max-w-md flex items-center justify-center">
              {/* Floating Callout 1 */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="hidden sm:flex absolute -top-2 left-0 z-20 items-center gap-2 px-3 py-2 rounded-2xl bg-white/90 backdrop-blur-md border border-[#E2E2DD] shadow-sm text-[11px]"
              >
                <span className="w-2 h-2 rounded-full bg-[#FF5A1F]" />
                <div>
                  <div className="font-semibold text-[#0A0A0A]">ESP32-CAM Live</div>
                  <div className="text-[10px] text-muted">Port 80 MJPEG</div>
                </div>
              </motion.div>

              {/* Floating Callout 2 */}
              <motion.div
                animate={{ y: [0, 6, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                className="hidden sm:flex absolute -bottom-2 right-0 z-20 items-center gap-2 px-3 py-2 rounded-2xl bg-white/90 backdrop-blur-md border border-[#E2E2DD] shadow-sm text-[11px]"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <div>
                  <div className="font-semibold text-[#0A0A0A]">ForgeAI Vision</div>
                  <div className="text-[10px] text-muted">LOTO Verified</div>
                </div>
              </motion.div>

              {/* Progress + Smart Glasses Telemetry Card */}
              <motion.div
                whileHover={{ y: -4, scale: 1.01 }}
                transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                className="w-full max-w-xs rounded-3xl bg-white/90 backdrop-blur-md border border-[#E2E2DD] p-6 flex items-center gap-5 shadow-elevated"
              >
                <div className="relative w-20 h-20 shrink-0">
                  <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                    <circle cx="40" cy="40" r="34" fill="none" stroke="#E5E5E0" strokeWidth="7" />
                    <motion.circle
                      cx="40"
                      cy="40"
                      r="34"
                      fill="none"
                      stroke="#FF5A1F"
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 34}`}
                      initial={{ strokeDashoffset: 2 * Math.PI * 34 }}
                      animate={{ strokeDashoffset: 2 * Math.PI * 34 * (1 - avgProgress / 100) }}
                      transition={{ duration: 1, ease: 'easeOut' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center font-bold text-lg font-mono text-[#0A0A0A]">
                    {avgProgress}%
                  </div>
                </div>
                <div className="space-y-1 text-xs">
                  <div className="font-bold text-sm text-[#0A0A0A]">Learning Progress</div>
                  <div className="text-muted">{stats.enrolledCount || 0} Active Courses</div>
                  <div className="text-muted">{stats.completedCoursesCount || 0} Completed</div>
                  <div className="font-mono text-[#0A0A0A] pt-0.5 flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${connectedCount > 0 ? 'bg-emerald-500 animate-pulse' : 'bg-[#FF5A1F]'}`} />
                    ESP32-CAM: {connectedCount > 0 ? `${connectedCount} Online` : 'Standby'}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* 4-Card Frosted Feature Strip */}
        <div className="relative z-10 mt-8 rounded-2xl bg-white/75 backdrop-blur-md border border-white p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link to="/live-lab" className="flex items-start gap-3.5 p-2 rounded-xl hover:bg-white/80 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-[#F4F4F2] border border-[#E5E5E2] flex items-center justify-center shrink-0">
              <Camera className="w-4 h-4 text-[#0A0A0A]" />
            </div>
            <div>
              <div className="font-semibold text-xs text-[#0A0A0A]">Capture Everything</div>
              <p className="text-[11px] text-muted mt-0.5">ESP32-CAM smart glasses live MJPEG stream &amp; snapshots.</p>
            </div>
          </Link>

          <Link to="/machines" className="flex items-start gap-3.5 p-2 rounded-xl hover:bg-white/80 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-[#F4F4F2] border border-[#E5E5E2] flex items-center justify-center shrink-0">
              <Cpu className="w-4 h-4 text-[#0A0A0A]" />
            </div>
            <div>
              <div className="font-semibold text-xs text-[#0A0A0A]">3D Machine Vision</div>
              <p className="text-[11px] text-muted mt-0.5">Interactive 3D assemblies for motors, CNC &amp; conveyors.</p>
            </div>
          </Link>

          <Link to="/knowledge-bank" className="flex items-start gap-3.5 p-2 rounded-xl hover:bg-white/80 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-[#F4F4F2] border border-[#E5E5E2] flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4 text-[#0A0A0A]" />
            </div>
            <div>
              <div className="font-semibold text-xs text-[#0A0A0A]">Knowledge Bank</div>
              <p className="text-[11px] text-muted mt-0.5">12 machine guides, 55+ components &amp; fault diagnostics.</p>
            </div>
          </Link>

          <Link to="/ai-assistant" className="flex items-start gap-3.5 p-2 rounded-xl hover:bg-white/80 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-[#F4F4F2] border border-[#E5E5E2] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4 text-[#0A0A0A]" />
            </div>
            <div>
              <div className="font-semibold text-xs text-[#0A0A0A]">AI Assistance</div>
              <p className="text-[11px] text-muted mt-0.5">ForgeAI LOTO-safe troubleshooting whenever you need.</p>
            </div>
          </Link>
        </div>
      </motion.div>

      {/* Interactive "How SkillForge AI Works" Pipeline */}
      <HowItWorksPipeline activeStep={activeWorkflowStep} onSelect={setActiveWorkflowStep} />

      {/* Continue Learning & Repair Procedures */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink">Continue Learning</h2>
            <Link to="/academy" className="text-xs font-semibold text-ink hover:underline flex items-center gap-1">
              View All Courses <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {data?.continueLearning?.length > 0 ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {data.continueLearning.map((item) => (
                <Link
                  key={item._id}
                  to={`/academy/${item.course?.slug}`}
                  className="industrial-card p-5 hover:border-[#0A0A0A] transition-all flex flex-col justify-between gap-3"
                >
                  <div>
                    <span className="badge-pill bg-[#F4F4F2] text-ink border border-[#E5E5E2] mb-2">
                      {item.course?.category}
                    </span>
                    <h3 className="font-semibold text-ink">{item.course?.title}</h3>
                    <p className="text-xs text-muted mt-1">
                      {item.completedLessons?.length || 0} of {item.course?.lessons?.length || 0} lessons completed
                    </p>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-mono mb-1">
                      <span>Progress</span>
                      <span>{item.progressPercentage}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#E8E8E4] overflow-hidden">
                      <div
                        className="h-full bg-[#0A0A0A] rounded-full transition-all"
                        style={{ width: `${item.progressPercentage}%` }}
                      />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="industrial-card p-6 text-center space-y-3">
              <p className="text-sm text-muted">You have not enrolled in any courses yet.</p>
              <Link to="/academy" className="btn-primary">
                Browse Learning Academy
              </Link>
            </div>
          )}

          {/* Recommended Courses */}
          <div className="pt-2">
            <h2 className="text-lg font-bold text-ink mb-3">Recommended Courses</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {(data?.recommendedCourses || []).map((course) => (
                <Link
                  key={course._id}
                  to={`/academy/${course.slug}`}
                  className="industrial-card p-5 hover:border-[#0A0A0A] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="badge-pill bg-[#F4F4F2] text-ink">{course.skillLevel}</span>
                      <span className="text-xs font-mono text-muted">{course.estimatedHours}h</span>
                    </div>
                    <h3 className="font-semibold text-ink text-sm">{course.title}</h3>
                    <p className="text-xs text-muted mt-1 line-clamp-2">{course.description}</p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-[#EEEEEC] text-xs font-semibold text-ink flex items-center gap-1">
                    Open Course <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Live Camera Quick Card & Recent Repair Procedures */}
        <div className="space-y-6">
          <Link
            to="/live-lab"
            className="industrial-card p-5 flex items-center justify-between hover:border-[#0A0A0A] transition-colors"
          >
            <div>
              <div className="text-xs font-mono uppercase text-muted">ESP32-CAM Smart Glasses</div>
              <div className="text-base font-bold text-ink mt-1 flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${connectedCount > 0 ? 'bg-emerald-500' : 'bg-muted'}`} />
                {connectedCount > 0 ? `${connectedCount} Online` : 'Ready on LAN'}
              </div>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-[#0A0A0A] text-white flex items-center justify-center">
              <Glasses className="w-5 h-5" />
            </div>
          </Link>

          <div className="industrial-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-ink">Recent Repair Procedures</h2>
              <Link to="/simulator" className="text-xs text-ink font-semibold hover:underline">
                Simulator
              </Link>
            </div>
            <div className="space-y-2.5">
              {(data?.recentProcedures || []).map((proc) => (
                <div key={proc._id} className="p-3 rounded-xl bg-background border border-[#E5E5E2]">
                  <div className="flex items-center gap-2 text-xs font-mono text-ink">
                    <Wrench className="w-3.5 h-3.5" />
                    <span>{proc.faultCode || proc.machineCategory}</span>
                    {proc.lotoRequired && (
                      <span className="ml-auto inline-flex items-center gap-1 text-danger font-semibold">
                        <AlertTriangle className="w-3 h-3" /> LOTO
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-medium text-ink mt-1">{proc.title}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Latest Training Videos */}
      <div className="industrial-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-ink flex items-center gap-2">
            <Film className="w-4 h-4 text-ink" />
            Latest Training Demonstrations
          </h2>
          <Link to="/video-bank" className="text-xs font-semibold text-ink hover:underline">
            Open Video Data Bank
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(data?.recentVideos || []).map((v) => (
            <Link
              key={v._id}
              to={`/video-bank?video=${v._id}`}
              className="rounded-2xl border border-[#E5E5E2] overflow-hidden hover:border-[#0A0A0A] transition-colors bg-background"
            >
              <div className="aspect-video bg-[#171717] relative flex items-center justify-center">
                {v.thumbnailUrl ? (
                  <img src={assetUrl(v.thumbnailUrl)} alt={v.title} className="w-full h-full object-cover opacity-80" />
                ) : null}
                <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                  <div className="w-10 h-10 rounded-full bg-white text-[#0A0A0A] flex items-center justify-center shadow">
                    <Play className="w-4 h-4 ml-0.5" />
                  </div>
                </div>
              </div>
              <div className="p-3.5">
                <div className="text-[11px] font-mono text-muted">{v.dataBankCategory}</div>
                <div className="text-sm font-semibold text-ink line-clamp-1 mt-0.5">{v.title}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* HYDRO-Style Interactive FAQ Accordion */}
      <InteractiveFaqSection />

      {/* Bold Minimalist Wordmark Footer */}
      <div className="pt-4 pb-6 text-center space-y-2 select-none">
        <div className="text-[44px] sm:text-[76px] lg:text-[96px] font-black tracking-[0.22em] text-[#0A0A0A] leading-none uppercase">
          SKILLFORGE
        </div>
        <div className="text-xs font-mono text-muted uppercase tracking-widest">
          Industrial Learning · Smart Glasses Lab · ForgeAI
        </div>
      </div>
    </div>
  );
}

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Smart Glasses Live Feed',
    short: 'ESP32-CAM Port 80 MJPEG',
    desc: 'Workers wear AI Thinker ESP32-CAM smart glasses streaming live first-person video over Wi-Fi or an HTTPS Gateway. Trainers watch in real time, capture frames, record WebM demonstrations, and send repair instructions.',
    to: '/live-lab',
    cta: 'Open Live & Smart Glasses Lab',
    highlights: ['Live MJPEG Stream (10.214.29.45)', 'Frame Capture & WebM Recording', 'Trainer Repair Instructions'],
  },
  {
    num: '02',
    title: '3D Machine & Knowledge Bank',
    short: '12 Machines · 55+ Components',
    desc: 'Rotate interactive Three.js 3D models (Induction Motor, Conveyor, Hydraulic Press, Pneumatic Station, CNC) and search the Knowledge Bank by symptom like "Conveyor belt is not moving" to see causes and LOTO steps.',
    to: '/knowledge-bank',
    cta: 'Explore Knowledge Bank',
    highlights: ['Symptom & Fault-Code Search', 'Interactive 3D Component Inspection', 'Tools & Safety Requirements'],
  },
  {
    num: '03',
    title: 'ForgeAI Repair Assistant',
    short: 'Grounded AI + LOTO Safety',
    desc: 'Ask ForgeAI any question or submit a smart-glasses snapshot. It retrieves verified procedures from MongoDB, enforces Lockout/Tagout (LOTO) rules, and links directly to relevant machine manuals and training videos.',
    to: '/ai-assistant',
    cta: 'Ask ForgeAI Assistant',
    highlights: ['Beginner & Advanced Modes', 'Smart-Glasses Image Analysis', 'Zero-Bypass LOTO Safety Policy'],
  },
  {
    num: '04',
    title: 'Academy & Repair Simulator',
    short: 'Guided Courses & 8-Step Sim',
    desc: 'Workers complete structured video courses (like Industrial Motor Maintenance) and practice safe fault isolation in the interactive Step-by-Step Repair Simulator before touching live factory equipment.',
    to: '/simulator',
    cta: 'Launch Repair Simulator',
    highlights: ['Structured Video Chapters', '8-Step Troubleshooting Simulator', 'Real-Time Progress Tracking'],
  },
];

function HowItWorksPipeline({ activeStep, onSelect }) {
  const current = WORKFLOW_STEPS[activeStep] || WORKFLOW_STEPS[0];
  return (
    <div className="industrial-card p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#FF5A1F] font-semibold">
            INTERACTIVE SYSTEM ARCHITECTURE
          </span>
          <h2 className="text-xl font-bold text-[#0A0A0A]">How SkillForge AI Works</h2>
        </div>
        <span className="text-xs text-muted">Click any stage below to inspect &amp; launch</span>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {WORKFLOW_STEPS.map((step, idx) => {
          const active = idx === activeStep;
          return (
            <motion.button
              key={step.num}
              type="button"
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelect(idx)}
              className={`text-left p-4 rounded-2xl border transition-all relative ${
                active
                  ? 'bg-[#0A0A0A] text-white border-[#0A0A0A] shadow-md'
                  : 'bg-background text-ink border-[#E5E5E2] hover:border-[#0A0A0A]'
              }`}
            >
              <div className={`text-[11px] font-mono font-bold ${active ? 'text-[#FF5A1F]' : 'text-muted'}`}>
                STEP {step.num}
              </div>
              <div className="font-bold text-sm mt-1">{step.title}</div>
              <div className={`text-[11px] mt-0.5 ${active ? 'text-white/70' : 'text-muted'}`}>{step.short}</div>
            </motion.button>
          );
        })}
      </div>

      <motion.div
        key={current.num}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="p-5 rounded-2xl bg-background border border-[#E5E5E2] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
      >
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs font-mono text-[#FF5A1F] font-semibold">
            STAGE {current.num} · {current.title.toUpperCase()}
          </div>
          <p className="text-sm text-ink leading-relaxed">{current.desc}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            {current.highlights.map((h) => (
              <span key={h} className="px-3 py-1 rounded-full bg-white border border-[#DCDCD7] text-[11px] font-medium text-ink">
                {h}
              </span>
            ))}
          </div>
        </div>

        <Link
          to={current.to}
          className="inline-flex items-center gap-2.5 pl-5 pr-2 py-2 rounded-full bg-[#FF5A1F] text-white text-xs font-semibold hover:bg-[#E04812] transition-colors shrink-0 self-start lg:self-center"
        >
          <span>{current.cta}</span>
          <span className="w-7 h-7 rounded-full bg-white text-[#FF5A1F] flex items-center justify-center">
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </Link>
      </motion.div>
    </div>
  );
}

const FAQ_ITEMS = [
  {
    q: 'How do the ESP32-CAM Smart Glasses connect to SkillForge AI?',
    a: 'Your AI Thinker ESP32-CAM streams MJPEG video over Wi-Fi on port 80 (/). On the same local network, SkillForge AI connects directly via HTTP; for remote HTTPS deployments, it routes safely through an authenticated HTTPS Gateway without exposing private LAN credentials.',
  },
  {
    q: 'How does ForgeAI ensure industrial safety during troubleshooting?',
    a: 'ForgeAI retrieves verified machine manuals and repair procedures from MongoDB, enforces 6-step Lockout/Tagout (LOTO) and zero-energy verification, and strictly refuses unsafe shortcuts like bypassing safety relays or performing live electrical work.',
  },
  {
    q: 'What can a new technician learn in the 3D Machine Explorer?',
    a: 'Workers can rotate and click components on 5 interactive Three.js 3D assemblies (3-Phase Induction Motor, Belt Conveyor, Hydraulic Press, Pneumatic Station, and 3-Axis CNC) and test their component knowledge in real time.',
  },
  {
    q: 'How are live smart-glasses sessions saved for future training?',
    a: 'Trainers can capture video frames, record browser-compatible WebM demonstrations, send live step-by-step repair instructions, and save timestamped observations directly into MongoDB and the Industrial Video Data Bank.',
  },
];

function InteractiveFaqSection() {
  const [openIdx, setOpenIdx] = useState(0);
  return (
    <div className="industrial-card p-6 sm:p-8 space-y-5">
      <div className="text-center space-y-1">
        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#FF5A1F] font-semibold">
          PLATFORM OVERVIEW
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight uppercase text-[#0A0A0A]">
          Frequently Asked Questions
        </h2>
      </div>

      <div className="max-w-3xl mx-auto space-y-2.5">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={idx} className="rounded-2xl border border-[#E5E5E2] bg-background overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
              >
                <span className="font-semibold text-sm text-[#0A0A0A]">{item.q}</span>
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                    isOpen ? 'bg-[#FF5A1F] text-white' : 'bg-white border border-[#DCDCD7] text-[#0A0A0A]'
                  }`}
                >
                  {isOpen ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                </span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-4 text-xs text-muted leading-relaxed">{item.a}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
