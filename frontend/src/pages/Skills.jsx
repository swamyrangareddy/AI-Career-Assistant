import React from 'react';
import { useAnalysis } from '../context/AnalysisContext';
import ProgressBar from '../components/ProgressBar';
import Skeleton from '../components/Skeleton';

export default function Skills() {
  const { mode, loading, data, progress, progressMsg } = useAnalysis();
  const extracted = data?.extracted_data || {};
  const haveSkills = extracted?.skills || [];

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Skills to Learn</h2>
        <p className="text-sm text-gray-600 dark:text-slate-300">Based on your resume {mode === 'Resume + Job Description' ? 'and the job description' : ''}.</p>

        {loading && (
          <div className="space-y-3">
            <ProgressBar value={progress} label={progressMsg || 'Preparing skill insights...'} />
            <div className="grid md:grid-cols-2 gap-6">
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
            </div>
            <Skeleton className="h-6 w-64" />
            <Skeleton className="h-24" />
          </div>
        )}

        {!loading && data?.skills ? (
          <div className="space-y-8">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-gradient-to-br from-emerald-50 to-green-50 dark:from-slate-800 dark:to-slate-700 border border-emerald-200 dark:border-slate-600 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                <h3 className="font-semibold text-emerald-900 dark:text-emerald-100 mb-4 flex items-center gap-2">
                  <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                  You Have Skills
                </h3>
                <div className="flex flex-wrap gap-2">
                  {haveSkills.length > 0 ? (
                    haveSkills.map((s, i) => (
                      <span key={i} className="px-3 py-1.5 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 rounded-full text-sm font-medium border border-emerald-200 dark:border-emerald-800">{s}</span>
                    ))
                  ) : (
                    <span className="text-sm text-gray-500 dark:text-slate-300 italic">No skills detected.</span>
                  )}
                </div>
              </div>
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-slate-800 dark:to-slate-700 border border-amber-200 dark:border-slate-600 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                <h3 className="font-semibold text-amber-900 dark:text-amber-100 mb-4 flex items-center gap-2">
                  <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
                  Need to Learn {mode === 'Resume + Job Description' ? 'for this role' : ''}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(data.skills.missing_skills || data.skills.recommended_skills || []).length > 0 ? (
                    (data.skills.missing_skills || data.skills.recommended_skills || []).map((s, i) => (
                      <span key={i} className="px-3 py-1.5 bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 rounded-full text-sm font-medium border border-amber-200 dark:border-amber-800">{s}</span>
                    ))
                  ) : (
                    <span className="text-sm text-gray-500 dark:text-slate-300 italic">No gaps identified.</span>
                  )}
                </div>
              </div>
            </div>

            {/* Learning Skills for Job Section */}
            {mode === 'Resume + Job Description' && data?.skills?.job_skills && (
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-slate-800 dark:to-slate-700 border border-purple-200 dark:border-slate-600 rounded-xl p-6 shadow-sm">
                <h3 className="font-semibold text-purple-900 dark:text-purple-100 mb-6 flex items-center gap-2">
                  <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                  Learning Skills for This Job
                </h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {data.skills.job_skills.map((skill, idx) => (
                    <div key={idx} className="bg-white dark:bg-slate-700 border border-purple-200 dark:border-slate-600 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                      <h4 className="font-semibold text-purple-900 dark:text-purple-100 mb-2 text-lg">{skill.name || 'Skill'}</h4>
                      <div className="text-sm text-gray-700 dark:text-slate-300 mb-3">{skill.description || ''}</div>
                      {skill.importance && (
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-medium text-purple-600 dark:text-purple-400">Importance:</span>
                          <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map((level) => (
                              <div
                                key={level}
                                className={`w-2 h-2 rounded-full ${
                                  level <= (skill.importance || 0)
                                    ? 'bg-purple-500'
                                    : 'bg-gray-300 dark:bg-gray-600'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                      {skill.resources && skill.resources.length > 0 && (
                        <div className="space-y-1">
                          <h5 className="text-xs font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wide">Resources</h5>
                          {skill.resources.map((resource, i) => (
                            <a
                              key={i}
                              href={resource.startsWith('http') ? resource : `https://${resource}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block text-xs text-purple-700 dark:text-purple-300 hover:text-purple-900 dark:hover:text-purple-100 break-all"
                              onClick={(e) => {
                                e.preventDefault();
                                window.open(resource.startsWith('http') ? resource : `https://${resource}`, '_blank', 'noopener,noreferrer');
                              }}
                            >
                              {resource}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700 border border-blue-200 dark:border-slate-600 rounded-xl p-6 shadow-sm">
              <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-6 flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                Recommended Learning Paths
              </h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(data.skills.learning_paths || []).map((lp, idx) => (
                  <div key={idx} className="bg-white dark:bg-slate-700 border border-blue-200 dark:border-slate-600 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow h-fit">
                    <div className="mb-3">
                      <h4 className="font-semibold text-blue-900 dark:text-blue-100 text-lg">{lp.skill || 'Skill'}</h4>
                      {mode === 'Resume + Job Description' && (
                        <p className="text-xs text-blue-600 dark:text-blue-400 font-medium mt-1">
                          Learn this skill for this role
                        </p>
                      )}
                    </div>
                    
                    {/* Skills to Learn Tags */}
                    {lp.skills_to_learn && lp.skills_to_learn.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs font-medium text-gray-600 dark:text-slate-400 mb-2">Skills to Learn:</p>
                        <div className="flex flex-wrap gap-1">
                          {lp.skills_to_learn.map((skill, skillIdx) => (
                            <span 
                              key={skillIdx} 
                              className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-xs font-medium border border-blue-200 dark:border-blue-800"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div className="text-sm text-gray-700 dark:text-slate-300 mb-3 leading-relaxed">{lp.quick_start || ''}</div>
                    <div className="space-y-2">
                      <h5 className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wide">Resources</h5>
                      <div className="space-y-1">
                        {(lp.resources||[]).map((r, i) => (
                          <div key={i} className="text-sm text-blue-700 dark:text-blue-300">
                            <a 
                              href={r.startsWith('http') ? r : `https://${r}`}
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="block p-2 bg-blue-50 dark:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors break-all"
                              onClick={(e) => {
                                e.preventDefault();
                                window.open(r.startsWith('http') ? r : `https://${r}`, '_blank', 'noopener,noreferrer');
                              }}
                            >
                              {r}
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (!loading ? (
          <div className="p-4 bg-white dark:bg-slate-800 border dark:border-slate-700 rounded text-sm text-gray-600 dark:text-slate-300">Run analysis to see skills.</div>
        ) : null)}
      </div>
    </main>
  );
}
