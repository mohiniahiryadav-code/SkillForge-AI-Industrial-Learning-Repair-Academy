import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Bot,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Film,
  GraduationCap,
  Play,
  Wrench,
  ArrowRight,
  AlertTriangle,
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
    return <div className="p-8 text-center text-muted">Loading your industrial training dashboard...</div>;
  }

  const stats = data?.stats || {};
  const avgProgress = stats.avgProgress || 0;

  return (
    <div className="space-y-6">
      {/* Hero / Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl bg-gradient-to-r from-secondary via-primary to-[#1B5347] text-white p-6 sm:p-8 shadow-elevated flex flex-col lg:flex-row lg:items-center justify-between gap-6"
      >
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-accent text-xs font-mono">
            <span>{user?.profile?.industrialField || 'Industrial Maintenance'}</span>
            <span>•</span>
            <span>{user?.profile?.experienceLevel || 'Beginner'} Track</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-sm text-white/80">
            Continue your practical equipment training, explore the Knowledge Bank, or launch ForgeAI for safe step-by-step repair guidance.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/ai-assistant" className="btn-accent">
              <Bot className="w-4 h-4" />
              Ask ForgeAI Assistant
            </Link>
            <Link to="/knowledge-bank" className="btn-outline bg-white/10 border-white/25 text-white hover:bg-white/20">
              <BookOpen className="w-4 h-4" />
              Search Knowledge Bank
            </Link>
          </div>
        </div>

        {/* Visual Learning Progress Indicator */}
        <div className="bg-black/20 border border-white/15 rounded-xl p-5 min-w-[240px] flex items-center gap-4">
          <div className="relative w-20 h-20 shrink-0">
            <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="8" />
              <circle
                cx="40"
                cy="40"
                r="34"
                fill="none"
                stroke="#E3B341"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 34}`}
                strokeDashoffset={`${2 * Math.PI * 34 * (1 - avgProgress / 100)}`}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center font-bold text-lg font-mono">
              {avgProgress}%
            </div>
          </div>
          <div className="space-y-1 text-xs">
            <div className="font-semibold text-sm">Overall Progress</div>
            <div className="text-white/75">{stats.enrolledCount || 0} Active Courses</div>
            <div className="text-white/75">{stats.completedCoursesCount || 0} Completed</div>
            <div className="text-accent font-mono">{stats.certificatesCount || 0} Certificates</div>
          </div>
        </div>
      </motion.div>

      {/* Quick KPI Row + Live Camera Status */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="industrial-card p-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-muted">Courses Enrolled</div>
            <div className="text-2xl font-bold text-ink mt-1">{stats.enrolledCount || 0}</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
            <GraduationCap className="w-5 h-5" />
          </div>
        </div>

        <div className="industrial-card p-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-muted">Assessments Passed</div>
            <div className="text-2xl font-bold text-ink mt-1">{stats.assessmentsPassed || 0}</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-accent/20 text-ink flex items-center justify-center">
            <ClipboardCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="industrial-card p-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-muted">Completed Training</div>
            <div className="text-2xl font-bold text-ink mt-1">{stats.completedCoursesCount || 0}</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <Link to="/live-lab" className="industrial-card p-4 flex items-center justify-between hover:border-primary transition-colors">
          <div>
            <div className="text-xs font-medium text-muted">ESP32-CAM Live Lab</div>
            <div className="text-sm font-bold text-ink mt-1 flex items-center gap-2">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  (data?.cameraSummary?.connected || 0) > 0 ? 'bg-emerald-500' : 'bg-muted'
                }`}
              />
              {(data?.cameraSummary?.connected || 0) > 0
                ? `${data.cameraSummary.connected} Online`
                : 'Offline / Standby'}
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
            <Camera className="w-5 h-5" />
          </div>
        </Link>
      </div>

      {/* Continue Learning & Upcoming Assessments */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink">Continue Learning</h2>
            <Link to="/academy" className="text-xs font-semibold text-primary hover:underline flex items-center gap-1">
              View All Courses <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {data?.continueLearning?.length > 0 ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {data.continueLearning.map((item) => (
                <Link
                  key={item._id}
                  to={`/academy/${item.course?.slug}`}
                  className="industrial-card p-4 hover:border-primary transition-all flex flex-col justify-between gap-3"
                >
                  <div>
                    <span className="badge-pill bg-primary/10 text-primary mb-2">{item.course?.category}</span>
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
                    <div className="w-full h-2 rounded-full bg-[#E6EBE4] overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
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
                  className="industrial-card p-4 hover:border-primary transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="badge-pill bg-accent/20 text-ink">{course.skillLevel}</span>
                      <span className="text-xs font-mono text-muted">{course.estimatedHours}h</span>
                    </div>
                    <h3 className="font-semibold text-ink text-sm">{course.title}</h3>
                    <p className="text-xs text-muted mt-1 line-clamp-2">{course.description}</p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-[#EEF1EC] text-xs font-semibold text-primary flex items-center gap-1">
                    Open Course <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Upcoming Assessments & Repair Procedures */}
        <div className="space-y-6">
          <div className="industrial-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-ink">Upcoming Assessments</h2>
              <Link to="/assessments" className="text-xs text-primary font-semibold hover:underline">
                All Tests
              </Link>
            </div>
            <div className="space-y-2.5">
              {(data?.upcomingAssessments || []).map((a) => (
                <Link
                  key={a._id}
                  to={`/assessments?id=${a._id}`}
                  className="block p-3 rounded-lg border border-[#E6EBE4] hover:border-primary transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-ink line-clamp-1">{a.title}</span>
                    {a.completed ? (
                      <span className="badge-pill bg-emerald-100 text-emerald-700 shrink-0">Passed</span>
                    ) : (
                      <span className="badge-pill bg-accent/20 text-ink shrink-0">Pending</span>
                    )}
                  </div>
                  <div className="text-xs text-muted mt-1 font-mono">
                    {a.questionCount} questions • Pass {a.passingScore}%
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="industrial-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-ink">Recent Repair Procedures</h2>
              <Link to="/simulator" className="text-xs text-primary font-semibold hover:underline">
                Simulator
              </Link>
            </div>
            <div className="space-y-2.5">
              {(data?.recentProcedures || []).map((proc) => (
                <div key={proc._id} className="p-3 rounded-lg bg-background border border-[#E6EBE4]">
                  <div className="flex items-center gap-2 text-xs font-mono text-primary">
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

      {/* Recently Watched / Latest Video Data Bank */}
      <div className="industrial-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-ink flex items-center gap-2">
            <Film className="w-4 h-4 text-primary" />
            {data?.recentlyWatched?.length > 0 ? 'Recently Watched & Latest Demonstrations' : 'Latest Training Videos'}
          </h2>
          <Link to="/video-bank" className="text-xs font-semibold text-primary hover:underline">
            Open Video Data Bank
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(data?.recentVideos || []).map((v) => (
            <Link
              key={v._id}
              to={`/video-bank?video=${v._id}`}
              className="rounded-xl border border-[#E6EBE4] overflow-hidden hover:border-primary transition-colors bg-background"
            >
              <div className="aspect-video bg-secondary/90 relative flex items-center justify-center">
                {v.thumbnailUrl ? (
                  <img src={v.thumbnailUrl} alt={v.title} className="w-full h-full object-cover opacity-80" />
                ) : null}
                <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                  <div className="w-10 h-10 rounded-full bg-accent text-ink flex items-center justify-center shadow">
                    <Play className="w-4 h-4 ml-0.5" />
                  </div>
                </div>
              </div>
              <div className="p-3">
                <div className="text-[11px] font-mono text-primary">{v.dataBankCategory}</div>
                <div className="text-sm font-semibold text-ink line-clamp-1 mt-0.5">{v.title}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
