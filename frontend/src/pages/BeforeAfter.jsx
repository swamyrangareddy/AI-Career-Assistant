import React from 'react';
import { TrendingUp, TrendingDown, CheckCircle, XCircle, Target, Award } from 'lucide-react';
import { useAnalysis } from '../context/AnalysisContext';

export default function BeforeAfter() {
  const { data: analysisData, loading, progress, progressMsg, mode } = useAnalysis();

  // Debug logging
  console.log('BeforeAfter - analysisData:', analysisData);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="text-center">
          <div className="text-gray-500 text-lg mb-4">Analyzing your resume...</div>
          <div className="text-gray-400 text-sm">{progressMsg || 'Please wait while we process your data.'}</div>
        </div>
      </div>
    );
  }

  if (!analysisData) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="text-center">
          <div className="text-gray-500 text-lg mb-4">No analysis data available.</div>
          <div className="text-gray-400 text-sm">Please go to the Home page and run an analysis first.</div>
          <div className="mt-4">
            <a href="/" className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Go to Home
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Check if the analysis was done in the correct mode
  if (mode !== 'Resume + Job Description') {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="text-center">
          <div className="text-gray-500 text-lg mb-4">Before & After analysis requires job description.</div>
          <div className="text-gray-400 text-sm mb-2">Please run a "Resume + Job Description" analysis to see before/after comparison.</div>
          <div className="text-gray-400 text-sm mb-4">Current mode: {mode}</div>
          <div className="mt-4">
            <a href="/" className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Go to Home
            </a>
          </div>
        </div>
      </div>
    );
  }

  const { resume_suggestions, extracted_data } = analysisData;
  
  // Debug logging for resume_suggestions
  console.log('BeforeAfter - resume_suggestions:', resume_suggestions);
  
  if (!resume_suggestions) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="text-center">
          <div className="text-gray-500 text-lg mb-4">No resume suggestions available.</div>
          <div className="text-gray-400 text-sm mb-2">Please run a "Resume + Job Description" analysis to see before/after comparison.</div>
          <div className="text-gray-400 text-sm mb-4">Current mode: {mode}</div>
          <div className="mt-4">
            <a href="/" className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Go to Home
            </a>
          </div>
        </div>
      </div>
    );
  }

  const matchScore = resume_suggestions?.original_score || resume_suggestions?.match_score || 0;
  const scoreBreakdown = resume_suggestions?.score_breakdown || {};
  const missingKeywords = resume_suggestions?.missing_keywords || [];
  const achievementSuggestions = resume_suggestions?.quantified_achievements_suggestions || [];
  const formattingSuggestions = resume_suggestions?.formatting_suggestions || [];

  // Calculate theoretical improved score (assuming all suggestions are implemented)
  const improvedScore = Math.min(100, matchScore + 25); // Conservative improvement estimate
  const scoreImprovement = improvedScore - matchScore;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Before & After Analysis</h1>
        <p className="text-gray-600 dark:text-gray-300">
          See how your resume improves with our AI-powered suggestions
        </p>
      </div>

      {/* Score Comparison */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {/* Before Score */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-slate-700">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
              <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Before Optimization</h2>
          </div>
          
          <div className="text-center mb-6">
            <div className="text-5xl font-bold text-red-600 dark:text-red-400 mb-2">{matchScore}</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">ATS Match Score</div>
            <div className="text-sm text-red-600 dark:text-red-400 font-medium">
              {matchScore < 50 ? 'Needs Improvement' : matchScore < 70 ? 'Fair Match' : 'Good Match'}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-300">Skills Analysis</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {resume_suggestions?.original_skills_score || scoreBreakdown.skills_score || 0}/100
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-2">
              <div 
                className="bg-red-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${resume_suggestions?.original_skills_score || scoreBreakdown.skills_score || 0}%` }}
              ></div>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-300">Experience Analysis</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {resume_suggestions?.original_experience_score || scoreBreakdown.experience_score || 0}/100
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-2">
              <div 
                className="bg-red-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${resume_suggestions?.original_experience_score || scoreBreakdown.experience_score || 0}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* After Score */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-slate-700">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
              <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">After Optimization</h2>
          </div>
          
          <div className="text-center mb-6">
            <div className="text-5xl font-bold text-green-600 dark:text-green-400 mb-2">{improvedScore}</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">ATS Match Score</div>
            <div className="text-sm text-green-600 dark:text-green-400 font-medium">
              {improvedScore >= 80 ? 'Excellent Match' : improvedScore >= 70 ? 'Good Match' : 'Fair Match'}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-300">Skills Analysis</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {Math.min(100, (scoreBreakdown.skills_score || 0) + 15)}/100
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-2">
              <div 
                className="bg-green-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (scoreBreakdown.skills_score || 0) + 15)}%` }}
              ></div>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-300">Experience Analysis</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {Math.min(100, (scoreBreakdown.experience_score || 0) + 10)}/100
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-2">
              <div 
                className="bg-green-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (scoreBreakdown.experience_score || 0) + 10)}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Improvement Summary */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/10 dark:to-blue-900/10 rounded-2xl p-6 mb-8 border border-green-200 dark:border-green-800">
        <div className="flex items-center gap-3 mb-4">
          <div className="h-10 w-10 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
            <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Improvement Summary</h2>
        </div>
        
        <div className="grid md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-1">+{scoreImprovement}</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">Points Improvement</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">{missingKeywords.length}</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">Keywords to Add</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-1">{achievementSuggestions.length}</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">Achievement Suggestions</div>
          </div>
        </div>
      </div>

      {/* Detailed Improvements */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Missing Keywords */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-slate-700">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-8 w-8 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
              <Target className="h-4 w-4 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Missing Keywords</h3>
          </div>
          
          <div className="space-y-2">
            {missingKeywords.length > 0 ? (
              missingKeywords.map((keyword, index) => (
                <div key={index} className="flex items-center gap-2">
                  <XCircle className="h-4 w-4 text-red-500 flex-shrink-0" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">{keyword}</span>
                </div>
              ))
            ) : (
              <div className="text-sm text-gray-500 dark:text-gray-400">No missing keywords identified</div>
            )}
          </div>
        </div>

        {/* Achievement Suggestions */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-slate-700">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-8 w-8 rounded-full bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center">
              <Award className="h-4 w-4 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Achievement Suggestions</h3>
          </div>
          
          <div className="space-y-3">
            {achievementSuggestions.length > 0 ? (
              achievementSuggestions.slice(0, 5).map((suggestion, index) => (
                <div key={index} className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">{suggestion}</span>
                </div>
              ))
            ) : (
              <div className="text-sm text-gray-500 dark:text-gray-400">No achievement suggestions available</div>
            )}
          </div>
        </div>
      </div>

      {/* Implementation Guide */}
      <div className="mt-8 bg-blue-50 dark:bg-blue-900/10 rounded-2xl p-6 border border-blue-200 dark:border-blue-800">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">How to Implement These Improvements</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">1. Add Missing Keywords</h4>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Incorporate the missing keywords naturally into your resume sections, especially in your summary, skills, and experience descriptions.
            </p>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">2. Quantify Your Achievements</h4>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Use the achievement suggestions to add specific numbers, percentages, and measurable outcomes to your experience bullet points.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
