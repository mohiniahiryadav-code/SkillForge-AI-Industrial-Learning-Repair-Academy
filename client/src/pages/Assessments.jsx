import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ClipboardCheck, Clock, CheckCircle2, XCircle, Award, ArrowLeft } from 'lucide-react';
import { api } from '../api/client';

export default function Assessments() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [assessments, setAssessments] = useState([]);
  const [activeTest, setActiveTest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadList();
  }, []);

  useEffect(() => {
    const id = searchParams.get('id');
    if (id && (!activeTest || activeTest._id !== id)) {
      startAssessment(id);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!activeTest || result) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeTest, result]);

  async function loadList() {
    setLoading(true);
    try {
      const res = await api.get('/assessments');
      setAssessments(res.assessments || []);
    } finally {
      setLoading(false);
    }
  }

  async function startAssessment(id) {
    const res = await api.get(`/assessments/${id}`);
    setActiveTest(res.assessment);
    setAnswers({});
    setResult(null);
    setSecondsLeft((res.assessment.timeLimitMinutes || 15) * 60);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!activeTest) return;
    const payload = {
      answers: Object.entries(answers).map(([questionId, selectedIndex]) => ({
        questionId,
        selectedIndex,
      })),
      timeSpentSeconds: (activeTest.timeLimitMinutes || 15) * 60 - secondsLeft,
    };
    const res = await api.post(`/assessments/${activeTest._id}/submit`, payload);
    setResult(res);
    loadList();
  }

  if (loading) return <div className="p-8 text-center text-muted">Loading assessments...</div>;

  if (activeTest) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <button
          onClick={() => {
            setActiveTest(null);
            setResult(null);
            setSearchParams({});
          }}
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Assessments
        </button>

        <div className="industrial-card p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="badge-pill bg-primary/10 text-primary mb-1">{activeTest.category}</span>
            <h1 className="text-xl font-bold text-ink">{activeTest.title}</h1>
            <p className="text-xs text-muted mt-1">{activeTest.description}</p>
          </div>
          {!result && (
            <div className="px-4 py-2 rounded-xl bg-secondary text-white font-mono text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 text-accent" />
              {Math.floor(secondsLeft / 60)}:{(secondsLeft % 60).toString().padStart(2, '0')}
            </div>
          )}
        </div>

        {result ? (
          <div className="space-y-5">
            <div
              className={`industrial-card p-6 border-l-4 ${
                result.passed ? 'border-l-emerald-500' : 'border-l-danger'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-mono uppercase text-muted">Assessment Result</div>
                  <h2 className="text-2xl font-bold text-ink mt-1">
                    Score: {result.score}% — {result.passed ? 'PASSED' : 'NEEDS REVIEW'}
                  </h2>
                  <p className="text-xs text-muted mt-1">Passing score required: {result.passingScore}%</p>
                </div>
                {result.certificate && (
                  <Link to="/certificates" className="btn-accent">
                    <Award className="w-4 h-4" /> View Earned Certificate
                  </Link>
                )}
              </div>
            </div>

            <div className="space-y-3">
              {result.review.map((r, idx) => (
                <div key={r.questionId} className="industrial-card p-5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-sm text-ink">
                      {idx + 1}. {r.prompt}
                    </h3>
                    {r.isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-danger shrink-0" />
                    )}
                  </div>
                  <div className="text-xs text-muted">
                    Your answer:{' '}
                    <strong className={r.isCorrect ? 'text-emerald-700' : 'text-danger'}>
                      {r.selectedIndex >= 0 ? r.options[r.selectedIndex] : 'Unanswered'}
                    </strong>
                    {!r.isCorrect && (
                      <span className="ml-3">
                        Correct: <strong className="text-emerald-700">{r.options[r.correctIndex]}</strong>
                      </span>
                    )}
                  </div>
                  <div className="p-2.5 rounded-lg bg-background text-xs text-ink">{r.explanation}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {activeTest.questions.map((q, idx) => (
              <div key={q._id} className="industrial-card p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-primary uppercase">{q.questionType.replace('_', ' ')}</span>
                  <span className="text-xs font-mono text-muted">{q.points} pts</span>
                </div>
                <h3 className="font-semibold text-ink">
                  {idx + 1}. {q.prompt}
                </h3>
                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => (
                    <label
                      key={optIdx}
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer text-sm transition-colors ${
                        answers[q._id] === optIdx
                          ? 'bg-primary/10 border-primary text-ink font-medium'
                          : 'bg-background border-[#E2E6DF] hover:border-primary'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q-${q._id}`}
                        checked={answers[q._id] === optIdx}
                        onChange={() => setAnswers({ ...answers, [q._id]: optIdx })}
                        className="accent-primary"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
            <button type="submit" className="btn-primary w-full py-3 text-base">
              Submit Assessment &amp; Grade
            </button>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
          <ClipboardCheck className="w-6 h-6 text-primary" />
          Skill Assessments &amp; Certification Exams
        </h1>
        <p className="text-sm text-muted mt-1">
          Complete timed technical and safety assessments to earn SkillForge AI training-completion certificates.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {assessments.map((a) => (
          <div key={a._id} className="industrial-card p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="badge-pill bg-primary/10 text-primary">{a.category}</span>
                {a.bestAttempt && (
                  <span
                    className={`badge-pill font-mono ${
                      a.bestAttempt.passed ? 'bg-emerald-100 text-emerald-700' : 'bg-accent/20 text-ink'
                    }`}
                  >
                    Best: {a.bestAttempt.score}%
                  </span>
                )}
              </div>
              <h2 className="font-bold text-ink text-lg">{a.title}</h2>
              <p className="text-xs text-muted">{a.description}</p>
              <div className="text-xs font-mono text-muted pt-1">
                {a.questionCount} questions • {a.timeLimitMinutes} min • Pass {a.passingScore}%
              </div>
            </div>
            <button onClick={() => setSearchParams({ id: a._id })} className="btn-primary w-full">
              {a.bestAttempt ? 'Retake Assessment' : 'Start Assessment'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
