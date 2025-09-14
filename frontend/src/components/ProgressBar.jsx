import React from 'react';

export default function ProgressBar({ value = 0, label = '' }) {
  return (
    <div className="w-full">
      {label ? <div className="mb-1 text-xs text-slate-600 dark:text-slate-300">{label}</div> : null}
      <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded">
        <div className="h-2 bg-blue-600 rounded transition-all" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
      </div>
    </div>
  );
}
