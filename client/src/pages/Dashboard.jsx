import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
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
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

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
      {/* LOMAN-Inspired Futuristic Monochrome Hero */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative rounded-3xl bg-gradient-to-br from-[#F9F9F8] via-[#F0F0ED] to-[#E6E6E2] border border-[#E2E2DD] p-6 sm:p-10 overflow-hidden shadow-card"
      >
        {/* Subtle Radial Halo */}
        <div className="pointer-events-none absolute -right-16 -top-16 w-[420px] h-[420px] rounded-full border border-white/80 bg-gradient-to-b from-white/70 to-transparent blur-[1px]" />

        <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-block px-3.5 py-1 rounded-full bg-white border border-[#DCDCD7] text-[10px] font-mono uppercase tracking-[0.16em] text-muted">
              NEXT GENERATION · {user?.profile?.industrialField || 'INDUSTRIAL ACADEMY'}
            </span>

            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.02] text-[#0A0A0A] uppercase">
              VISION.
              <br />
              REIMAGINED.
              <br />
              <span className="text-[#7A7A75]">FUTURE.</span>
            </h1>

            <div className="w-12 h-0.5 bg-[#0A0A0A]" />

            <p className="text-sm sm:text-base text-[#525252] max-w-md leading-relaxed">
              Welcome back, <strong>{user?.name?.split(' ')[0]}</strong>. Stream live ESP32-CAM smart glasses, inspect
              3D machinery, and diagnose industrial faults with ForgeAI.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                to="/live-lab"
                className="inline-flex items-center gap-3 pl-5 pr-1.5 py-1.5 rounded-full bg-[#0A0A0A] text-white text-sm font-medium hover:bg-[#262626] transition-colors shadow-sm"
              >
                <span>Launch Smart Glasses Lab</span>
                <span className="w-8 h-8 rounded-full bg-white text-[#0A0A0A] flex items-center justify-center">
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

          {/* Right Visual Progress & Smart Glasses Status Ring */}
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-center justify-center gap-4">
            <div className="w-full max-w-xs rounded-2xl bg-white/80 backdrop-blur-md border border-[#E2E2DD] p-6 flex items-center gap-5 shadow-sm">
              <div className="relative w-20 h-20 shrink-0">
                <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r="34" fill="none" stroke="#E5E5E0" strokeWidth="7" />
                  <circle
                    cx="40"
                    cy="40"
                    r="34"
                    fill="none"
                    stroke="#0A0A0A"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 34}`}
                    strokeDashoffset={`${2 * Math.PI * 34 * (1 - avgProgress / 100)}`}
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
                <div className="font-mono text-[#0A0A0A] pt-0.5">
                  ESP32-CAM: {connectedCount > 0 ? `${connectedCount} Online` : 'Standby'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Card Frosted Feature Strip (matching reference image bottom bar) */}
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
                  <img src={v.thumbnailUrl} alt={v.title} className="w-full h-full object-cover opacity-80" />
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
    </div>
  );
}
