import React, { createContext, useContext, useState, useCallback } from 'react';
import { analyzeResume } from '../services/api';
import { useToasts } from '../components/Toasts';

const AnalysisCtx = createContext(null);

export function useAnalysis() {
  return useContext(AnalysisCtx);
}

export default function AnalysisProvider({ children }) {
  const { addToast } = useToasts();
  const [mode, setMode] = useState('Resume + Job Description');
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);
  const [progress, setProgress] = useState(0);
  const [progressMsg, setProgressMsg] = useState('');

  const analyze = useCallback(async () => {
    setError('');
    setLoading(true);
    setData(null);
    try {
      if (!file) {
        setError('Please upload a resume file.');
        addToast('error', 'Please upload a resume file.');
        setLoading(false);
        return;
      }
      if (mode === 'Resume + Job Description' && !jobDescription.trim()) {
        setError('Please paste a job description for the selected mode.');
        addToast('error', 'Please paste a job description for the selected mode.');
        setLoading(false);
        return;
      }
      setProgress(10); setProgressMsg('Uploading & extracting resume...');
      const staged = [
        { t: 600, p: 30, m: 'Extracting structured details...' },
        { t: 1100, p: 55, m: mode === 'Resume + Job Description' ? 'Generating cover letter & tailored resume...' : 'Analyzing skills recommendations...' },
        { t: 1700, p: 75, m: mode === 'Resume + Job Description' ? 'Evaluating resume vs job description...' : 'Preparing learning paths...' },
        { t: 2300, p: 90, m: 'Finalizing results...' },
      ];
      const timers = staged.map(s => setTimeout(() => { setProgress(s.p); setProgressMsg(s.m); }, s.t));

      const res = await analyzeResume({ file, resumeText: '', jobDescription, mode });
      setData(res);
      addToast('success', 'Analysis complete!');
      setProgress(100); setProgressMsg('Done');
      setTimeout(()=>{ timers.forEach(clearTimeout); setProgress(0); setProgressMsg(''); }, 800);
    } catch (e) {
      setError(e?.response?.data?.error || e.message || 'Failed to analyze.');
      addToast('error', e?.response?.data?.error || e.message || 'Failed to analyze.');
    } finally {
      setLoading(false);
    }
  }, [file, jobDescription, mode, addToast]);

  const value = {
    mode, setMode,
    file, setFile,
    jobDescription, setJobDescription,
    loading, error, data,
    progress, progressMsg,
    analyze,
  };

  return (
    <AnalysisCtx.Provider value={value}>{children}</AnalysisCtx.Provider>
  );
}
