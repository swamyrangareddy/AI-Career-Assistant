import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ThemeProvider from './context/ThemeContext';
import { ToastProvider } from './components/Toasts';
import AnalysisProvider from './context/AnalysisContext';
import Header from './components/Header';
import Home from './pages/Home';
import Documents from './pages/Documents';
import Suggestions from './pages/Suggestions';
import Skills from './pages/Skills';
import BeforeAfter from './pages/BeforeAfter';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AnalysisProvider>
          <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
            <BrowserRouter>
              <Header />
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/documents" element={<Documents />} />
                <Route path="/suggestions" element={<Suggestions />} />
                <Route path="/skills" element={<Skills />} />
                <Route path="/before-after" element={<BeforeAfter />} />
              </Routes>
            </BrowserRouter>
          </div>
        </AnalysisProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
