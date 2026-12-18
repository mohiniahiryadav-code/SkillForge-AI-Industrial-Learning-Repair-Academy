import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, ShieldCheck, Printer } from 'lucide-react';
import { api } from '../api/client';

export default function Certificates() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/assessments/my/certificates')
      .then((res) => setCertificates(res.certificates || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center text-muted">Loading certificates...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
            <Award className="w-6 h-6 text-primary" />
            Training-Completion Certificates
          </h1>
          <p className="text-sm text-muted mt-1">
            Platform certificates earned by passing SkillForge AI course assessments.
          </p>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 text-xs text-ink flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
        <span>
          <strong>Qualification Notice:</strong> Certificates issued by SkillForge AI verify completion of platform
          educational modules and are <strong>not government, OSHA, or statutory industrial licenses</strong>.
        </span>
      </div>

      {certificates.length === 0 ? (
        <div className="industrial-card p-8 text-center space-y-3">
          <Award className="w-12 h-12 text-muted mx-auto" />
          <h2 className="font-bold text-ink">No Certificates Earned Yet</h2>
          <p className="text-sm text-muted">Pass any course assessment to receive your training-completion certificate.</p>
          <Link to="/assessments" className="btn-primary">
            Go to Assessments
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {certificates.map((cert) => (
            <div
              key={cert._id}
              className="industrial-card p-6 border-2 border-primary bg-gradient-to-br from-white to-[#F5F6F2] space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#E2E6DF] pb-3">
                <div className="text-xs font-mono uppercase tracking-wider text-primary font-bold">
                  SkillForge AI • Training-Completion Certificate
                </div>
                <button onClick={() => window.print()} className="btn-outline py-1 px-2.5 text-xs">
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
              </div>

              <div className="space-y-1">
                <div className="text-xs text-muted">Awarded to</div>
                <div className="text-2xl font-bold text-ink">{cert.learner?.name}</div>
                <div className="text-xs text-muted pt-2">For successfully completing</div>
                <div className="text-lg font-bold text-primary">{cert.course?.title}</div>
              </div>

              <div className="flex flex-wrap justify-between gap-2 text-xs font-mono text-muted pt-2 border-t border-[#E2E6DF]">
                <span>Score: {cert.score}%</span>
                <span>ID: {cert.certificateCode}</span>
                <span>Issued: {new Date(cert.issuedAt).toLocaleDateString()}</span>
              </div>

              <p className="text-[11px] text-muted leading-relaxed">{cert.disclaimer}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
