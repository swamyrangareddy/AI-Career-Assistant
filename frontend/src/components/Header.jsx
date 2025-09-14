import React from 'react';
import { NavLink } from 'react-router-dom';
import { Sparkles, LayoutGrid, FileText, GraduationCap, BarChart3 } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function Header() {
  const { theme, toggle } = useTheme();
  const linkClass = ({ isActive }) => `inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
    isActive ? 'bg-white text-blue-600 shadow-lg border-2 border-white' : 'bg-white/80 backdrop-blur border border-white/50 text-gray-700 hover:bg-white hover:shadow-md hover:border-white'
  }`;

  return (
    <header className="bg-gradient-to-r from-blue-600 to-indigo-600">
      <div className="max-w-6xl mx-auto px-4 py-6 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center border border-white/20">
              <Sparkles size={18} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">AI Career Assistant</h1>
              <p className="text-sm text-blue-100">Tailor your documents and skills to land your dream job.</p>
            </div>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <NavLink to="/" end className={linkClass}><LayoutGrid size={16}/> <span>Home / Input</span></NavLink>
          <NavLink to="/documents" className={linkClass}><FileText size={16}/> <span>Cover Letter / Resume</span></NavLink>
          <NavLink to="/suggestions" className={linkClass}><Sparkles size={16}/> <span>Resume Suggestions</span></NavLink>
          <NavLink to="/skills" className={linkClass}><GraduationCap size={16}/> <span>Skills to Learn</span></NavLink>
          <NavLink to="/before-after" className={linkClass}><BarChart3 size={16}/> <span>Before & After</span></NavLink>
        </div>
      </div>
    </header>
  );
}
