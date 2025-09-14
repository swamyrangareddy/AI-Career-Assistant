import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:5000';

export async function analyzeResume({ file, resumeText, jobDescription, mode }) {
  const form = new FormData();
  if (file) form.append('file', file);
  if (resumeText) form.append('resume_text', resumeText);
  if (jobDescription) form.append('job_description', jobDescription);
  form.append('mode', mode === 'Only Resume (Skills Tab Only)' ? 'resume_only' : 'resume_and_jd');

  const url = `${API_BASE}/analyze`;
  const res = await axios.post(url, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}
