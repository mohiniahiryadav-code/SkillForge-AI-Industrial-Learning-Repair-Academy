import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldAlert,
  Wrench,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  Film,
  HelpCircle,
  Cpu,
} from 'lucide-react';
import { api, assetUrl } from '../api/client';

export default function MachineDetail() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/machines/${slug}`)
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="p-8 text-center text-muted">Loading machine knowledge page...</div>;
  if (!data?.machine) return <div className="p-8 text-center text-danger">Machine record not found.</div>;

  const { machine, relatedVideos = [], relatedProcedures = [] } = data;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link to="/knowledge-bank" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
          <ArrowLeft className="w-4 h-4" />
          Back to Knowledge Bank
        </Link>
        {machine.interactiveType !== 'general' && (
          <Link to={`/machines?type=${machine.interactiveType}`} className="btn-accent text-xs py-2">
            <Cpu className="w-4 h-4" />
            Launch Interactive 3D Model
          </Link>
        )}
      </div>

      {/* Header + Diagram */}
      <div className="industrial-card overflow-hidden grid lg:grid-cols-5">
        <div className="lg:col-span-2 bg-[#EDF0EA] border-b lg:border-b-0 lg:border-r border-[#E2E6DF] flex items-center justify-center p-3">
          <img src={assetUrl(machine.imageUrl)} alt={machine.name} className="w-full rounded-lg border border-[#D4DBD3]" />
        </div>
        <div className="lg:col-span-3 p-6 space-y-4">
          <div>
            <span className="badge-pill bg-primary/10 text-primary mb-2">{machine.category}</span>
            <h1 className="text-2xl font-bold text-ink">{machine.name}</h1>
            <p className="text-sm text-muted mt-2 leading-relaxed">{machine.description}</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 pt-2">
            <div className="p-3.5 rounded-lg bg-background border border-[#E6EBE4]">
              <div className="text-xs font-mono uppercase text-primary font-semibold mb-1">Purpose & Applications</div>
              <p className="text-xs text-ink leading-relaxed">{machine.purposeAndApplications}</p>
            </div>
            <div className="p-3.5 rounded-lg bg-background border border-[#E6EBE4]">
              <div className="text-xs font-mono uppercase text-primary font-semibold mb-1">Working Principle</div>
              <p className="text-xs text-ink leading-relaxed">{machine.workingPrinciple}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Safety Requirements & Required Tools */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="industrial-card p-5 border-l-4 border-l-danger space-y-3">
          <h2 className="font-bold text-danger flex items-center gap-2">
            <ShieldAlert className="w-5 h-5" />
            Mandatory Safety & PPE Requirements
          </h2>
          <ul className="space-y-2 text-sm text-ink">
            {(machine.safetyRequirements || []).map((s, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-danger mt-2 shrink-0" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="industrial-card p-5 space-y-3">
          <h2 className="font-bold text-ink flex items-center gap-2">
            <Wrench className="w-5 h-5 text-primary" />
            Required Tools & Test Instruments
          </h2>
          <div className="flex flex-wrap gap-2">
            {(machine.requiredTools || []).map((t, i) => (
              <span key={i} className="px-3 py-1.5 rounded-lg bg-background border border-[#D4DBD3] text-xs font-medium text-ink">
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Main Components */}
      <div className="industrial-card p-6 space-y-4">
        <h2 className="text-lg font-bold text-ink">Main Components & Inspection Points</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(machine.components || []).map((c) => (
            <div key={c._id} className="p-4 rounded-xl bg-background border border-[#E6EBE4] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-primary">{c.code}</span>
                <span className="text-[11px] text-muted">{c.location}</span>
              </div>
              <h3 className="font-bold text-ink text-sm">{c.name}</h3>
              <p className="text-xs text-muted">{c.role}</p>
              {c.inspectionPoints?.length > 0 && (
                <ul className="pt-2 border-t border-[#E6EBE4] space-y-1 text-[11px] text-ink">
                  {c.inspectionPoints.map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Operating Instructions & Maintenance Requirements */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="industrial-card p-5 space-y-3">
          <h2 className="font-bold text-ink">Operating Instructions</h2>
          <ol className="space-y-2 text-sm text-ink list-decimal list-inside">
            {(machine.operatingInstructions || []).map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>
        <div className="industrial-card p-5 space-y-3">
          <h2 className="font-bold text-ink">Preventive Maintenance Schedule</h2>
          <ul className="space-y-2 text-sm text-ink">
            {(machine.maintenanceRequirements || []).map((m, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>{m}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Common Faults, Symptoms, Diagnostics & Repair */}
      <div className="industrial-card p-6 space-y-4">
        <h2 className="text-lg font-bold text-ink flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-accent" />
          Common Faults, Symptoms & Diagnostic Procedures
        </h2>
        <div className="space-y-4">
          {(machine.commonFaults || []).map((f) => (
            <div key={f._id} className="p-4 rounded-xl border border-[#D4DBD3] bg-background space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-mono font-bold text-primary mr-2">{f.faultCode}</span>
                  <span className="font-bold text-ink">{f.title}</span>
                </div>
                <span className="badge-pill bg-danger/10 text-danger">{f.severity} Severity</span>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-white border border-[#E6EBE4]">
                  <div className="font-semibold text-ink mb-1">Symptoms</div>
                  <ul className="list-disc list-inside text-muted space-y-1">
                    {(f.symptoms || []).map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                <div className="p-3 rounded-lg bg-white border border-[#E6EBE4]">
                  <div className="font-semibold text-ink mb-1">Possible Causes</div>
                  <ul className="list-disc list-inside text-muted space-y-1">
                    {(f.possibleCauses || []).map((c, i) => <li key={i}>{c}</li>)}
                  </ul>
                </div>
                <div className="p-3 rounded-lg bg-white border border-[#E6EBE4]">
                  <div className="font-semibold text-ink mb-1">Diagnostic Procedure</div>
                  <ol className="list-decimal list-inside text-muted space-y-1">
                    {(f.diagnosticProcedure || []).map((d, i) => <li key={i}>{d}</li>)}
                  </ol>
                </div>
                <div className="p-3 rounded-lg bg-white border border-[#E6EBE4]">
                  <div className="font-semibold text-ink mb-1">Repair Procedure</div>
                  <ol className="list-decimal list-inside text-muted space-y-1">
                    {(f.repairProcedure || []).map((r, i) => <li key={i}>{r}</li>)}
                  </ol>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Related Videos, Manuals, FAQs */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="industrial-card p-5 space-y-3">
          <h3 className="font-bold text-ink flex items-center gap-2">
            <Film className="w-4 h-4 text-primary" /> Related Videos ({relatedVideos.length})
          </h3>
          {relatedVideos.length === 0 ? (
            <p className="text-xs text-muted">No videos linked yet.</p>
          ) : (
            <div className="space-y-2">
              {relatedVideos.map((v) => (
                <Link key={v._id} to={`/video-bank?video=${v._id}`} className="block p-3 rounded-lg bg-background border border-[#E6EBE4] hover:border-primary text-xs">
                  <div className="font-semibold text-ink">{v.title}</div>
                  <div className="text-muted mt-0.5">{v.dataBankCategory}</div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="industrial-card p-5 space-y-3">
          <h3 className="font-bold text-ink flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-primary" /> Manuals & Procedures
          </h3>
          {(machine.relatedManuals || []).map((man, i) => (
            <div key={i} className="p-3 rounded-lg bg-background border border-[#E6EBE4] text-xs">
              <div className="font-semibold text-ink">{man.title} ({man.version})</div>
              <div className="text-muted mt-0.5">{man.summary}</div>
            </div>
          ))}
          {relatedProcedures.map((rp) => (
            <div key={rp._id} className="p-3 rounded-lg bg-primary/5 border border-primary/20 text-xs">
              <div className="font-semibold text-primary">SOP: {rp.title}</div>
              <div className="text-muted mt-0.5">{rp.steps?.length || 0} verified steps</div>
            </div>
          ))}
        </div>

        <div className="industrial-card p-5 space-y-3">
          <h3 className="font-bold text-ink flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-primary" /> Frequently Asked Questions
          </h3>
          {(machine.faqs || []).map((faq, i) => (
            <div key={i} className="p-3 rounded-lg bg-background border border-[#E6EBE4] text-xs space-y-1">
              <div className="font-semibold text-ink">{faq.question}</div>
              <div className="text-muted">{faq.answer}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
