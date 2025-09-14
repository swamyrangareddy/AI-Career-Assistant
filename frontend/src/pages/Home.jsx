import React, { useRef, useCallback } from 'react';
import { UploadCloud, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { useAnalysis } from '../context/AnalysisContext';
import ProgressBar from '../components/ProgressBar';
import Skeleton from '../components/Skeleton';

export default function Home() {
  const { mode, setMode, file, setFile, jobDescription, setJobDescription, loading, error, data, progress, progressMsg, analyze } = useAnalysis();
  const dropRef = useRef(null);

  const onDrop = useCallback((e) => {
    e.preventDefault(); e.stopPropagation();
    const f = e.dataTransfer.files?.[0];
    if (f) setFile(f);
  }, [setFile]);

  const onDragOver = useCallback((e) => { e.preventDefault(); e.stopPropagation(); }, []);

  const extracted = data?.extracted_data || {};
  const haveSkills = extracted?.skills || [];

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">1. Upload your Resume & Job Description</h2>
        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 text-red-700 rounded">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}
        <div className="space-y-4">
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-200">Mode</label>
            <div className="flex gap-3">
              <label className="inline-flex items-center gap-2">
                <input type="radio" name="mode" value="Resume + Job Description" checked={mode === 'Resume + Job Description'} onChange={(e)=>setMode(e.target.value)} />
                <span className="text-sm">Resume + Job Description</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input type="radio" name="mode" value="Only Resume (Skills Tab Only)" checked={mode === 'Only Resume (Skills Tab Only)'} onChange={(e)=>setMode(e.target.value)} />
                <span className="text-sm">Only Resume (Skills Tab Only)</span>
              </label>
            </div>

            <label className="block text-sm font-medium text-gray-700 dark:text-slate-200">Upload Resume (PDF/DOCX)</label>
            <div ref={dropRef} onDrop={onDrop} onDragOver={onDragOver} className="group relative border-2 border-dashed border-blue-300 dark:border-blue-600 rounded-xl p-8 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700 hover:from-blue-100 hover:to-indigo-100 dark:hover:from-slate-700 dark:hover:to-slate-600 transition-all duration-200 hover:shadow-lg">
              <input type="file" accept=".pdf,.docx,.doc,.txt" onChange={(e)=>setFile(e.target.files?.[0] || null)} className="absolute inset-0 opacity-0 cursor-pointer" title="Drop or click to upload" />
              <div className="pointer-events-none flex flex-col items-center gap-3 text-center text-slate-600 dark:text-slate-300">
                <UploadCloud className="text-blue-600 dark:text-blue-400" size={32} />
                <div className="text-sm">
                  {file ? (
                    <span className="inline-flex items-center gap-2 text-green-700 dark:text-green-400 font-medium"><CheckCircle2 size={18}/> {file.name}</span>
                  ) : (
                    <>
                      <span className="font-semibold text-slate-900 dark:text-white text-base">Drop file</span> or <span className="font-semibold text-blue-600 dark:text-blue-400">click to upload</span>
                    </>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 bg-white/50 dark:bg-slate-600/50 px-3 py-1 rounded-full">PDF, DOCX, DOC or TXT</p>
              </div>
            </div>

            {mode === 'Resume + Job Description' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-200">Job Description</label>
                <textarea className="mt-1 w-full border border-gray-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-800 dark:border-slate-700" rows={10} value={jobDescription} onChange={(e)=>setJobDescription(e.target.value)} placeholder="Paste the Job Description here" />
              </div>
            )}

            <button onClick={analyze} disabled={loading} className="mt-4 inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 shadow-lg hover:shadow-xl transition-all duration-200 font-medium">
              {loading ? (
                <span className="inline-flex items-center gap-2"><span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" /> Analyzing…</span>
              ) : (
                <span className="inline-flex items-center gap-2">Generate & Analyze <ArrowRight size={18}/></span>
              )}
            </button>
          </div>

          {/* Results directly below the button */}
          <div className="space-y-4">
            {loading && (
              <div className="space-y-3">
                <ProgressBar value={progress} label={progressMsg} />
                <div className="grid grid-cols-3 gap-3">
                  <Skeleton className="h-14" />
                  <Skeleton className="h-14" />
                  <Skeleton className="h-14" />
                </div>
                <Skeleton className="h-10" />
                <Skeleton className="h-32" />
              </div>
            )}

            {data && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Extracted Details Preview</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-gradient-to-br from-white to-blue-50 dark:from-slate-800 dark:to-slate-700 border border-blue-200 dark:border-slate-600 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                    <div className="text-xs text-blue-600 dark:text-blue-400 font-medium uppercase tracking-wide">Name</div>
                    <div className="font-semibold text-gray-900 dark:text-white mt-1">{extracted.name || '-'}</div>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-white to-indigo-50 dark:from-slate-800 dark:to-slate-700 border border-indigo-200 dark:border-slate-600 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                    <div className="text-xs text-indigo-600 dark:text-indigo-400 font-medium uppercase tracking-wide">Email</div>
                    <div className="font-semibold text-gray-900 dark:text-white mt-1">{extracted.email || '-'}</div>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-white to-purple-50 dark:from-slate-800 dark:to-slate-700 border border-purple-200 dark:border-slate-600 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                    <div className="text-xs text-purple-600 dark:text-purple-400 font-medium uppercase tracking-wide">Phone</div>
                    <div className="font-semibold text-gray-900 dark:text-white mt-1">{extracted.phone || '-'}</div>
                  </div>
                </div>
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700 border border-blue-200 dark:border-slate-600 rounded-xl p-4 shadow-sm">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2 flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    Experience Summary
                  </h4>
                  <p className="text-sm text-gray-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">{extracted.experience || '-'}</p>
                </div>

                {Array.isArray(extracted.work_experience) && extracted.work_experience.length > 0 && (
                  <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-slate-800 dark:to-slate-700 border border-amber-200 dark:border-slate-600 rounded-xl p-4 shadow-sm">
                    <h4 className="font-semibold text-amber-900 dark:text-amber-100 mb-4 flex items-center gap-2">
                      <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                      Work Experience
                    </h4>
                    <div className="space-y-4">
                      {extracted.work_experience.map((job, idx) => (
                        <div key={idx} className="bg-white dark:bg-slate-700 border border-amber-200 dark:border-slate-600 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                          <div className="flex items-center justify-between mb-3">
                            <div className="font-semibold text-gray-900 dark:text-white">{job.title || 'Title'} · <span className="text-amber-700 dark:text-amber-400">{job.company || 'Company'}</span></div>
                            <div className="text-xs text-amber-600 dark:text-amber-400 font-medium bg-amber-100 dark:bg-amber-900/30 px-2 py-1 rounded-full">{job.start || '?'} — {job.end || 'Present'}</div>
                          </div>
                          <ul className="space-y-1 text-sm text-gray-700 dark:text-slate-300">
                            {(job.responsibilities || []).map((r,i)=> <li key={i} className="flex items-start gap-2"><span className="text-amber-500 mt-1">•</span><span>{r}</span></li>)}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-slate-800 dark:to-slate-700 border border-emerald-200 dark:border-slate-600 rounded-xl p-4 shadow-sm">
                  <h4 className="font-semibold text-emerald-900 dark:text-emerald-100 mb-3 flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                    Skills
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {(haveSkills).map((s, i) => (
                      <span key={i} className="px-3 py-1.5 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 rounded-full text-sm font-medium border border-emerald-200 dark:border-emerald-800">{s}</span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
