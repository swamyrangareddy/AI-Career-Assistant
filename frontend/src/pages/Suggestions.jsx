import React from 'react';
import { useAnalysis } from '../context/AnalysisContext';
import ProgressBar from '../components/ProgressBar';
import Skeleton from '../components/Skeleton';

export default function Suggestions() {
  const { loading, data, progress, progressMsg } = useAnalysis();

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Resume Improvement Suggestions</h2>
        {loading && (
          <div className="space-y-3">
            <ProgressBar value={progress} label={progressMsg || 'Analyzing resume & JD...'} />
            <div className="grid grid-cols-3 gap-3">
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
            </div>
            <Skeleton className="h-6" />
            <Skeleton className="h-6" />
            <Skeleton className="h-6" />
          </div>
        )}
        {!loading && data?.resume_suggestions ? (
          <div className="space-y-6">
            {/* Overall Match Score */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700 border border-blue-200 dark:border-slate-600 rounded-xl p-6 shadow-sm">
              <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-4 flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                ATS Match Score
                {data.resume_suggestions.job_type && (
                  <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-full ml-2">
                    {data.resume_suggestions.job_type.charAt(0).toUpperCase() + data.resume_suggestions.job_type.slice(1)} Role
                  </span>
                )}
              </h3>
              <div className="text-center">
                <div className="font-bold text-4xl text-blue-900 dark:text-blue-100 mb-2">
                  {data.resume_suggestions.match_score ?? 0} / 100
                </div>
                <div className="text-sm text-blue-600 dark:text-blue-400 mb-2">
                  {data.resume_suggestions.match_score >= 80 ? 'Excellent Match' : 
                   data.resume_suggestions.match_score >= 60 ? 'Good Match' : 
                   data.resume_suggestions.match_score >= 40 ? 'Fair Match' : 'Needs Improvement'}
                </div>
                <div className="text-xs text-blue-500 dark:text-blue-400">
                  ATS-Optimized Scoring • Job-Type Specific Analysis
                </div>
              </div>
            </div>

            {/* Score Breakdown */}
            {data.resume_suggestions.score_breakdown && (
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-slate-800 dark:to-slate-700 border border-purple-200 dark:border-slate-600 rounded-xl p-6 shadow-sm">
                <h3 className="font-semibold text-purple-900 dark:text-purple-100 mb-4 flex items-center gap-2">
                  <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                  Score Breakdown
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Skills Analysis */}
                  <div className="bg-white dark:bg-slate-700 border border-purple-200 dark:border-slate-600 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-purple-700 dark:text-purple-300">Skills Analysis</span>
                      <span className="text-xs text-purple-600 dark:text-purple-400">50% weight</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                        <div 
                          className="bg-purple-500 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${data.resume_suggestions.score_breakdown.skills_score}%` }}
                        ></div>
                      </div>
                      <span className="text-lg font-bold text-purple-900 dark:text-purple-100">
                        {data.resume_suggestions.score_breakdown.skills_score}
                      </span>
                    </div>
                  </div>

                  {/* Experience Analysis */}
                  <div className="bg-white dark:bg-slate-700 border border-purple-200 dark:border-slate-600 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-purple-700 dark:text-purple-300">Experience Analysis</span>
                      <span className="text-xs text-purple-600 dark:text-purple-400">50% weight</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                        <div 
                          className="bg-purple-500 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${data.resume_suggestions.score_breakdown.experience_score}%` }}
                        ></div>
                      </div>
                      <span className="text-lg font-bold text-purple-900 dark:text-purple-100">
                        {data.resume_suggestions.score_breakdown.experience_score}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-slate-800 dark:to-slate-700 border border-amber-200 dark:border-slate-600 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                <div className="text-xs text-amber-600 dark:text-amber-400 font-medium uppercase tracking-wide">Missing Keywords</div>
                <div className="font-bold text-2xl text-amber-900 dark:text-amber-100 mt-1">{(data.resume_suggestions.missing_keywords||[]).length}</div>
              </div>
              <div className="p-4 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-slate-800 dark:to-slate-700 border border-emerald-200 dark:border-slate-600 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium uppercase tracking-wide">Action Items</div>
                <div className="font-bold text-2xl text-emerald-900 dark:text-emerald-100 mt-1">{(data.resume_suggestions.quantified_achievements_suggestions||[]).length + (data.resume_suggestions.formatting_suggestions||[]).length}</div>
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-red-50 to-pink-50 dark:from-slate-800 dark:to-slate-700 border border-red-200 dark:border-slate-600 rounded-xl p-6 shadow-sm">
              <h3 className="font-semibold text-red-900 dark:text-red-100 mb-4 flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                Missing Keywords
              </h3>
              <div className="flex flex-wrap gap-2">
                {(data.resume_suggestions.missing_keywords||[]).map((x,i)=>(
                  <span key={i} className="px-3 py-1.5 bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 rounded-full text-sm font-medium border border-red-200 dark:border-red-800">{x}</span>
                ))}
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-purple-50 to-violet-50 dark:from-slate-800 dark:to-slate-700 border border-purple-200 dark:border-slate-600 rounded-xl p-6 shadow-sm">
              <h3 className="font-semibold text-purple-900 dark:text-purple-100 mb-4 flex items-center gap-2">
                <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                Achievement Suggestions
              </h3>
              <ul className="space-y-2">
                {(data.resume_suggestions.quantified_achievements_suggestions||[]).map((x,i)=>(
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-slate-300">
                    <span className="text-purple-500 mt-1">•</span>
                    <span>{x}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-slate-800 dark:to-slate-700 border border-cyan-200 dark:border-slate-600 rounded-xl p-6 shadow-sm">
              <h3 className="font-semibold text-cyan-900 dark:text-cyan-100 mb-4 flex items-center gap-2">
                <div className="w-3 h-3 bg-cyan-500 rounded-full"></div>
                Formatting Suggestions
              </h3>
              <ul className="space-y-2">
                {(data.resume_suggestions.formatting_suggestions||[]).map((x,i)=>(
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-slate-300">
                    <span className="text-cyan-500 mt-1">•</span>
                    <span>{x}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (!loading ? (
          <div className="p-4 bg-white dark:bg-slate-800 border dark:border-slate-700 rounded text-sm text-gray-600 dark:text-slate-300">Run analysis with Job Description mode to see suggestions.</div>
        ) : null)}
      </div>
    </main>
  );
}
