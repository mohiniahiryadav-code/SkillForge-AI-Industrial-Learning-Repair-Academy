import React, { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  CheckCircle2,
  Circle,
  Clock,
  BookOpen,
  Plus,
  ArrowLeft,
  Award,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import DemoVideoPlayer from '../components/DemoVideoPlayer';

export default function LearningAcademy() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [progress, setProgress] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showNewCourse, setShowNewCourse] = useState(false);
  const [newCourse, setNewCourse] = useState({
    title: '',
    description: '',
    category: 'Motors and Drives',
    skillLevel: 'Beginner',
    estimatedHours: 2,
  });

  const isTrainerOrAdmin = user && ['trainer', 'admin'].includes(user.role);

  useEffect(() => {
    if (slug) {
      loadCourseDetail(slug);
    } else {
      loadCourses();
    }
  }, [slug]);

  async function loadCourses() {
    setLoading(true);
    try {
      const data = await api.get('/courses');
      setCourses(data.courses || []);
      setSelectedCourse(null);
    } finally {
      setLoading(false);
    }
  }

  async function loadCourseDetail(courseSlug) {
    setLoading(true);
    try {
      const data = await api.get(`/courses/${courseSlug}`);
      setSelectedCourse(data.course);
      setProgress(data.progress);
      setActiveLesson(data.course?.lessons?.[0] || null);
    } finally {
      setLoading(false);
    }
  }

  async function handleEnroll(courseId) {
    await api.post(`/courses/${courseId}/enroll`, {});
    if (selectedCourse) {
      loadCourseDetail(selectedCourse.slug);
    } else {
      loadCourses();
    }
  }

  async function toggleLessonComplete(lessonId, completed) {
    if (!selectedCourse) return;
    const data = await api.post(`/courses/${selectedCourse._id}/lessons/${lessonId}/progress`, {
      completed,
    });
    setProgress(data.progress);
  }

  async function saveTimestamp(lessonId, lastSecond) {
    if (!selectedCourse) return;
    try {
      await api.post(`/courses/${selectedCourse._id}/lessons/${lessonId}/progress`, {
        lastSecond,
      });
    } catch {
      // silent background checkpoint
    }
  }

  async function handleCreateCourse(e) {
    e.preventDefault();
    const res = await api.post('/courses', newCourse);
    setShowNewCourse(false);
    setNewCourse({ title: '', description: '', category: 'Motors and Drives', skillLevel: 'Beginner', estimatedHours: 2 });
    navigate(`/academy/${res.course.slug}`);
  }

  if (loading) {
    return <div className="p-8 text-center text-muted">Loading Learning Academy...</div>;
  }

  // Course Detail & Lesson Player View
  if (selectedCourse) {
    const completedIds = new Set((progress?.completedLessons || []).map(String));
    const isCompleted = activeLesson && completedIds.has(String(activeLesson._id));
    const savedTime =
      activeLesson && progress?.lessonTimestamps ? progress.lessonTimestamps[activeLesson._id] || 0 : 0;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/academy" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
            <ArrowLeft className="w-4 h-4" /> All Courses
          </Link>
          <div className="flex items-center gap-3">
            {!progress ? (
              <button onClick={() => handleEnroll(selectedCourse._id)} className="btn-accent text-xs py-2">
                Enroll in Course
              </button>
            ) : (
              <span className="badge-pill bg-primary/10 text-primary font-mono">
                Progress: {progress.progressPercentage}%
              </span>
            )}
            <Link to="/assessments" className="btn-outline text-xs py-2">
              <Award className="w-4 h-4 text-accent" /> Take Course Assessment
            </Link>
          </div>
        </div>

        <div className="industrial-card p-5">
          <span className="badge-pill bg-primary/10 text-primary mb-2">{selectedCourse.category}</span>
          <h1 className="text-2xl font-bold text-ink">{selectedCourse.title}</h1>
          <p className="text-sm text-muted mt-1">{selectedCourse.description}</p>
          <div className="flex flex-wrap gap-4 text-xs text-muted mt-3 font-mono">
            <span>Instructor: {selectedCourse.instructorName}</span>
            <span>Level: {selectedCourse.skillLevel}</span>
            <span>{selectedCourse.lessons?.length || 0} Lessons</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left: Video Player & Lesson Info */}
          <div className="lg:col-span-2 space-y-4">
            {activeLesson ? (
              <>
                <DemoVideoPlayer
                  videoUrl={activeLesson.videoUrl}
                  title={activeLesson.title}
                  durationSeconds={activeLesson.durationSeconds}
                  chapters={activeLesson.chapters}
                  captionsText={activeLesson.captionsText}
                  initialTime={savedTime}
                  onProgressTick={(sec) => saveTimestamp(activeLesson._id, sec)}
                  onComplete={() => toggleLessonComplete(activeLesson._id, true)}
                />

                <div className="industrial-card p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-bold text-ink">{activeLesson.title}</h2>
                      <p className="text-sm text-muted mt-1">{activeLesson.description}</p>
                    </div>
                    <button
                      onClick={() => toggleLessonComplete(activeLesson._id, !isCompleted)}
                      className={isCompleted ? 'btn-outline text-emerald-700 border-emerald-300' : 'btn-primary'}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {isCompleted ? 'Completed' : 'Mark Lesson Complete'}
                    </button>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-[#EEF1EC]">
                    <div>
                      <h3 className="text-xs font-mono uppercase text-primary font-semibold mb-2">
                        Learning Objectives
                      </h3>
                      <ul className="space-y-1.5 text-xs text-ink">
                        {(activeLesson.learningObjectives || []).map((obj, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                            <span>{obj}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-xs font-mono uppercase text-primary font-semibold mb-2">
                        Key Takeaways
                      </h3>
                      <ul className="space-y-1.5 text-xs text-ink">
                        {(activeLesson.keyTakeaways || []).map((tk, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
                            <span>{tk}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="industrial-card p-8 text-center text-muted">No lessons in this course yet.</div>
            )}
          </div>

          {/* Right: Curriculum Sidebar */}
          <div className="industrial-card p-4 space-y-3 h-fit">
            <h3 className="font-bold text-ink flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary" /> Course Curriculum
            </h3>
            <div className="space-y-2">
              {(selectedCourse.lessons || []).map((lesson) => {
                const done = completedIds.has(String(lesson._id));
                const active = activeLesson?._id === lesson._id;
                return (
                  <button
                    key={lesson._id}
                    onClick={() => setActiveLesson(lesson)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors flex items-start gap-3 ${
                      active
                        ? 'bg-primary text-white border-primary'
                        : 'bg-background border-[#E6EBE4] hover:border-primary text-ink'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${active ? 'text-accent' : 'text-emerald-600'}`} />
                    ) : (
                      <Circle className={`w-4 h-4 shrink-0 mt-0.5 ${active ? 'text-white/60' : 'text-muted'}`} />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold leading-snug">{lesson.title}</div>
                      <div className={`text-[11px] font-mono mt-1 ${active ? 'text-white/75' : 'text-muted'}`}>
                        {Math.ceil((lesson.durationSeconds || 180) / 60)} min
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Courses Catalog View
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-primary" />
            Video Learning Academy
          </h1>
          <p className="text-sm text-muted mt-1">
            Structured industrial maintenance courses with step-by-step lessons, objectives, and progress tracking.
          </p>
        </div>
        {isTrainerOrAdmin && (
          <button onClick={() => setShowNewCourse((s) => !s)} className="btn-primary">
            <Plus className="w-4 h-4" /> Create Course
          </button>
        )}
      </div>

      {showNewCourse && (
        <form onSubmit={handleCreateCourse} className="industrial-card p-5 space-y-4">
          <h3 className="font-bold text-ink">Create New Training Course</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="Course Title"
              value={newCourse.title}
              onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
              className="input-field"
            />
            <input
              required
              placeholder="Category (e.g. Motors and Drives)"
              value={newCourse.category}
              onChange={(e) => setNewCourse({ ...newCourse, category: e.target.value })}
              className="input-field"
            />
            <select
              value={newCourse.skillLevel}
              onChange={(e) => setNewCourse({ ...newCourse, skillLevel: e.target.value })}
              className="input-field"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
            <input
              type="number"
              min="1"
              step="0.5"
              value={newCourse.estimatedHours}
              onChange={(e) => setNewCourse({ ...newCourse, estimatedHours: e.target.value })}
              className="input-field"
              placeholder="Estimated Hours"
            />
          </div>
          <textarea
            required
            rows={2}
            placeholder="Course description..."
            value={newCourse.description}
            onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
            className="input-field"
          />
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setShowNewCourse(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Publish Course
            </button>
          </div>
        </form>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {courses.map((c) => {
          const pct = c.userProgress?.progressPercentage || 0;
          return (
            <div key={c._id} className="industrial-card overflow-hidden flex flex-col justify-between">
              <div>
                <div className="aspect-[2/1] bg-[#EDF0EA] border-b border-[#E2E6DF] overflow-hidden">
                  {c.thumbnailUrl && (
                    <img src={c.thumbnailUrl} alt={c.title} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="badge-pill bg-primary/10 text-primary">{c.category}</span>
                    <span className="badge-pill bg-accent/20 text-ink">{c.skillLevel}</span>
                  </div>
                  <h2 className="font-bold text-ink text-lg leading-snug">{c.title}</h2>
                  <p className="text-xs text-muted line-clamp-2">{c.description}</p>
                  <div className="flex items-center gap-4 text-xs text-muted font-mono pt-1">
                    <span className="flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" /> {c.lessons?.length || 0} lessons
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {c.estimatedHours}h
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0 space-y-3">
                {c.userProgress && (
                  <div>
                    <div className="flex justify-between text-xs font-mono mb-1">
                      <span>Progress</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#E6EBE4] overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )}
                <Link to={`/academy/${c.slug}`} className="btn-primary w-full">
                  {c.userProgress ? 'Continue Course' : 'Start Learning'}
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
