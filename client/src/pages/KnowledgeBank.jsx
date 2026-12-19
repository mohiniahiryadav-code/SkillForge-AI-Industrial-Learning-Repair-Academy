import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, BookOpen, AlertTriangle, Wrench, Film, ArrowRight, ShieldAlert, Cpu } from 'lucide-react';
import { api, assetUrl } from '../api/client';

const QUICK_SEARCHES = [
  'Conveyor belt is not moving',
  'Motor overheating',
  'Low hydraulic pressure',
  'Servo following error',
  'LOTO zero energy',
];

export default function KnowledgeBank() {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [results, setResults] = useState({ machines: [], matchedFaults: [], relatedVideos: [], relatedProcedures: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/machines/categories').then((res) => setCategories(res.categories || [])).catch(console.error);
    runSearch('', '');
  }, []);

  async function runSearch(q = query, cat = selectedCategory) {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (cat) params.set('category', cat);
      const data = await api.get(`/machines/search?${params.toString()}`);
      setResults(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    runSearch(query, selectedCategory);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" />
            Industrial Knowledge Bank
          </h1>
          <p className="text-sm text-muted mt-1">
            Search by machine name, component, fault code, or symptom (e.g., &ldquo;Conveyor belt is not moving&rdquo;).
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="industrial-card p-5 space-y-4">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Describe a symptom, fault code (MTR-F01), component, or machine..."
              className="input-field pl-10 py-3"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              runSearch(query, e.target.value);
            }}
            className="input-field sm:w-64 py-3"
          >
            <option value="">All 12 Industrial Categories</option>
            {categories.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name} ({c.count})
              </option>
            ))}
          </select>
          <button type="submit" className="btn-primary px-6 py-3">
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-muted font-medium">Try diagnostic search:</span>
          {QUICK_SEARCHES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setQuery(s);
                runSearch(s, selectedCategory);
              }}
              className="px-2.5 py-1 rounded-full bg-background border border-[#D4DBD3] hover:border-primary text-ink transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-center text-muted">Searching verified industrial knowledge base...</div>
      ) : (
        <div className="space-y-6">
          {/* Matched Diagnostic Faults (highlighted when searching symptoms) */}
          {query.trim() && results.matchedFaults?.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-ink flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-accent" />
                Diagnostic Fault Matches ({results.matchedFaults.length})
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                {results.matchedFaults.map((item, idx) => (
                  <div key={idx} className="industrial-card p-5 border-l-4 border-l-accent space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-mono text-primary font-semibold">{item.fault.faultCode}</span>
                        <h3 className="font-bold text-ink text-base">{item.fault.title}</h3>
                        <Link to={`/knowledge-bank/${item.machineSlug}`} className="text-xs text-primary hover:underline">
                          {item.machineName} • {item.machineCategory}
                        </Link>
                      </div>
                      <span className="badge-pill bg-danger/10 text-danger">{item.fault.severity}</span>
                    </div>

                    <div className="text-xs space-y-2">
                      <div>
                        <span className="font-semibold text-ink">Possible Causes: </span>
                        <span className="text-muted">{(item.fault.possibleCauses || []).join(' • ')}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-ink">Diagnostic Steps: </span>
                        <span className="text-muted">{(item.fault.diagnosticProcedure || []).join(' → ')}</span>
                      </div>
                      {item.safetyRequirements?.[0] && (
                        <div className="p-2.5 rounded-lg bg-danger/5 border border-danger/20 text-danger flex items-start gap-2">
                          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>{item.safetyRequirements[0]}</span>
                        </div>
                      )}
                    </div>

                    <div className="pt-1 flex justify-end">
                      <Link
                        to={`/knowledge-bank/${item.machineSlug}`}
                        className="text-xs font-semibold text-primary flex items-center gap-1 hover:underline"
                      >
                        Open Full Machine Guide <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Machines Grid */}
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-ink flex items-center gap-2">
              <Cpu className="w-5 h-5 text-primary" />
              Machines & Equipment ({results.machines?.length || 0})
            </h2>
            {results.machines?.length === 0 ? (
              <div className="industrial-card p-8 text-center text-muted">
                No matching machines found. Try clearing your filter or searching another keyword.
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {results.machines.map((m, i) => (
                  <motion.div
                    key={m._id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.04, 0.3) }}
                    whileHover={{ y: -4 }}
                  >
                    <Link
                      to={`/knowledge-bank/${m.slug}`}
                      className="industrial-card overflow-hidden hover:border-[#0A0A0A] transition-all flex flex-col h-full"
                    >
                    <div className="aspect-[2/1] bg-[#EDF0EA] border-b border-[#E2E6DF] overflow-hidden">
                      {m.imageUrl && (
                        <img src={assetUrl(m.imageUrl)} alt={m.name} className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <span className="badge-pill bg-primary/10 text-primary mb-2">{m.category}</span>
                        <h3 className="font-bold text-ink">{m.name}</h3>
                        <p className="text-xs text-muted mt-1 line-clamp-2">{m.description}</p>
                      </div>
                      <div className="flex items-center justify-between text-xs font-mono text-muted pt-2 border-t border-[#EEF1EC]">
                        <span>{m.components?.length || 0} components</span>
                        <span>{m.commonFaults?.length || 0} faults</span>
                      </div>
                    </div>
                  </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Related Procedures & Videos */}
          {(results.relatedProcedures?.length > 0 || results.relatedVideos?.length > 0) && (
            <div className="grid md:grid-cols-2 gap-6">
              {results.relatedProcedures?.length > 0 && (
                <div className="industrial-card p-5 space-y-3">
                  <h3 className="font-bold text-ink flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-primary" />
                    Related Repair Procedures
                  </h3>
                  <div className="space-y-2">
                    {results.relatedProcedures.map((p) => (
                      <div key={p._id} className="p-3 rounded-lg bg-background border border-[#E6EBE4]">
                        <div className="text-xs font-mono text-primary">{p.faultCode || p.machineCategory}</div>
                        <div className="text-sm font-semibold text-ink">{p.title}</div>
                        <div className="text-xs text-muted mt-0.5">
                          {p.steps?.length || 0} steps • {p.estimatedMinutes} min • {p.difficulty}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {results.relatedVideos?.length > 0 && (
                <div className="industrial-card p-5 space-y-3">
                  <h3 className="font-bold text-ink flex items-center gap-2">
                    <Film className="w-4 h-4 text-primary" />
                    Related Training Videos
                  </h3>
                  <div className="space-y-2">
                    {results.relatedVideos.map((v) => (
                      <Link
                        key={v._id}
                        to={`/video-bank?video=${v._id}`}
                        className="block p-3 rounded-lg bg-background border border-[#E6EBE4] hover:border-primary"
                      >
                        <div className="text-xs font-mono text-primary">{v.dataBankCategory}</div>
                        <div className="text-sm font-semibold text-ink">{v.title}</div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
