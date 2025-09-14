import React, { useState } from 'react';
import { useAnalysis } from '../context/AnalysisContext';
import ProgressBar from '../components/ProgressBar';
import Skeleton from '../components/Skeleton';
import { Edit3, Download, Save, X, FileText } from 'lucide-react';
import jsPDF from 'jspdf';

export default function Documents() {
  const { loading, data, progress, progressMsg, setData } = useAnalysis();
  const [isEditingResume, setIsEditingResume] = useState(false);
  const [editedResume, setEditedResume] = useState('');
  const [isEditingCoverLetter, setIsEditingCoverLetter] = useState(false);
  const [editedCoverLetter, setEditedCoverLetter] = useState('');

  // Initialize edited content when data changes
  React.useEffect(() => {
    if (data?.tailored_resume && !editedResume) {
      setEditedResume(data.tailored_resume);
    }
    if (data?.cover_letter && !editedCoverLetter) {
      setEditedCoverLetter(data.cover_letter);
    }
  }, [data, editedResume, editedCoverLetter]);

  const handleSaveResume = () => {
    // Save edited resume to context
    if (data) {
      setData({
        ...data,
        tailored_resume: editedResume
      });
    }
    setIsEditingResume(false);
  };

  const handleSaveCoverLetter = () => {
    // Save edited cover letter to context
    if (data) {
      setData({
        ...data,
        cover_letter: editedCoverLetter
      });
    }
    setIsEditingCoverLetter(false);
  };

  const handleDownloadResume = (format = 'txt') => {
    const content = editedResume || data?.tailored_resume || '';
    
    if (format === 'pdf') {
      const doc = new jsPDF();
      
      // Set up fonts and styling
      doc.setFont('helvetica');
      doc.setFontSize(12);
      
      // Parse the resume content to extract structured information
      const lines = content.split('\n').filter(line => line.trim());
      let yPosition = 20;
      const pageWidth = doc.internal.pageSize.width;
      const margin = 20;
      const contentWidth = pageWidth - (margin * 2);
      
      // Helper function to add text with proper formatting
      const addText = (text, fontSize = 12, isBold = false, color = [0, 0, 0], alignment = 'left') => {
        doc.setFontSize(fontSize);
        doc.setFont('helvetica', isBold ? 'bold' : 'normal');
        doc.setTextColor(color[0], color[1], color[2]);
        
        const lines = doc.splitTextToSize(text, contentWidth);
        const xPos = alignment === 'center' ? pageWidth / 2 : margin;
        doc.text(lines, xPos, yPosition, { align: alignment });
        yPosition += (lines.length * fontSize * 0.4) + 5;
      };
      
      // Helper function to add a section header
      const addSectionHeader = (title) => {
        yPosition += 10;
        addText(title, 14, true, [0, 0, 0]);
        // Add underline
        doc.setLineWidth(0.5);
        doc.line(margin, yPosition - 2, pageWidth - margin, yPosition - 2);
        yPosition += 5;
      };
      
      // Helper function to add contact info
      const addContactInfo = (text) => {
        addText(text, 11, false, [0, 100, 200], 'center');
      };
      
      // Process each line and format accordingly
      let isFirstLine = true;
      let currentSection = '';
      
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        
        // Check if we need a new page
        if (yPosition > 280) {
          doc.addPage();
          yPosition = 20;
        }
        
        // Skip empty lines
        if (!line) continue;
        
        // Detect section headers (common resume sections)
        const sectionHeaders = [
          'PROFESSIONAL SUMMARY', 'SUMMARY', 'EXPERIENCE', 'WORK EXPERIENCE', 
          'EDUCATION', 'SKILLS', 'TECHNICAL SKILLS', 'CERTIFICATIONS', 
          'PROJECTS', 'ACHIEVEMENTS', 'CONTACT', 'PERSONAL INFORMATION'
        ];
        
        const isSectionHeader = sectionHeaders.some(header => 
          line.toUpperCase().includes(header.toUpperCase())
        );
        
        if (isSectionHeader) {
          currentSection = line.toUpperCase();
          addSectionHeader(currentSection);
        } else if (isFirstLine && line.length < 100) {
          // First line is likely the name
          addText(line, 18, true, [0, 0, 0], 'center');
          isFirstLine = false;
        } else if (line.includes('@') && line.includes('.')) {
          // Email addresses
          addContactInfo(line);
        } else if (line.match(/^\d{10,}$/) || line.match(/\(\d{3}\)\s*\d{3}-\d{4}/)) {
          // Phone numbers
          addContactInfo(line);
        } else if (line.includes('•') || line.startsWith('-') || line.match(/^\d+\./)) {
          // Bullet points or numbered lists
          addText(`• ${line.replace(/^[•\-\d+\.\s]+/, '')}`, 11, false, [50, 50, 50]);
        } else if (line.includes(' at ') || line.includes(' - ') || line.includes(' | ')) {
          // Job titles or company names
          addText(line, 12, true, [0, 0, 0]);
        } else if (line.match(/\d{4}.*\d{4}/) || line.match(/\d{4}.*Present/)) {
          // Date ranges
          addText(line, 10, false, [100, 100, 100]);
        } else if (currentSection === 'SKILLS' || currentSection === 'TECHNICAL SKILLS') {
          // Skills section - format as tags
          const skills = line.split(',').map(skill => skill.trim()).filter(skill => skill);
          if (skills.length > 1) {
            addText(skills.join(' • '), 11, false, [0, 100, 200]);
          } else {
            addText(line, 11, false, [0, 100, 200]);
          }
        } else {
          // Regular paragraph text
          addText(line, 11, false, [30, 30, 30]);
        }
      }
      
      doc.save('tailored_resume.pdf');
    } else {
      const element = document.createElement('a');
      const file = new Blob([content], { type: 'text/plain' });
      element.href = URL.createObjectURL(file);
      element.download = 'tailored_resume.txt';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }
  };

  const handleDownloadCoverLetter = (format = 'txt') => {
    const content = editedCoverLetter || data?.cover_letter || '';
    
    if (format === 'pdf') {
      const doc = new jsPDF();
      
      // Set up fonts and styling
      doc.setFont('helvetica');
      doc.setFontSize(12);
      
      // Parse the cover letter content
      const lines = content.split('\n').filter(line => line.trim());
      let yPosition = 20;
      const pageWidth = doc.internal.pageSize.width;
      const margin = 20;
      const contentWidth = pageWidth - (margin * 2);
      
      // Helper function to add text with proper formatting
      const addText = (text, fontSize = 12, isBold = false, color = [0, 0, 0]) => {
        doc.setFontSize(fontSize);
        doc.setFont('helvetica', isBold ? 'bold' : 'normal');
        doc.setTextColor(color[0], color[1], color[2]);
        
        const lines = doc.splitTextToSize(text, contentWidth);
        doc.text(lines, margin, yPosition);
        yPosition += (lines.length * fontSize * 0.4) + 5;
      };
      
      // Process each line and format accordingly
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        
        // Check if we need a new page
        if (yPosition > 280) {
          doc.addPage();
          yPosition = 20;
        }
        
        // Skip empty lines
        if (!line) continue;
        
        // Detect greeting and closing
        if (line.match(/^(Dear|To Whom It May Concern|Hiring Manager)/i)) {
          addText(line, 12, true, [0, 0, 0]);
        } else if (line.match(/^(Sincerely|Best regards|Thank you|Respectfully)/i)) {
          yPosition += 10;
          addText(line, 12, true, [0, 0, 0]);
        } else if (line.includes('@') && line.includes('.')) {
          // Email addresses
          addText(line, 11, false, [0, 100, 200]);
        } else if (line.match(/^\d{10,}$/) || line.match(/\(\d{3}\)\s*\d{3}-\d{4}/)) {
          // Phone numbers
          addText(line, 11, false, [0, 100, 200]);
        } else {
          // Regular paragraph text
          addText(line, 11, false, [30, 30, 30]);
        }
      }
      
      doc.save('cover_letter.pdf');
    } else {
      const element = document.createElement('a');
      const file = new Blob([content], { type: 'text/plain' });
      element.href = URL.createObjectURL(file);
      element.download = 'cover_letter.txt';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="space-y-3">
        {loading && (
          <>
            <ProgressBar value={progress} label={progressMsg || 'Preparing documents...'} />
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-48" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-48" />
              </div>
            </div>
          </>
        )}
        {!loading && (
          <div className="grid md:grid-cols-2 gap-6">
            {/* Cover Letter Section */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700 border border-blue-200 dark:border-slate-600 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-blue-900 dark:text-blue-100 flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  Cover Letter
                  {isEditingCoverLetter && (
                    <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-full">
                      Editing
                    </span>
                  )}
                </h2>
                <div className="flex gap-2">
                  {!isEditingCoverLetter ? (
                    <>
                      <button
                        onClick={() => setIsEditingCoverLetter(true)}
                        className="p-2 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                        title="Edit Cover Letter"
                      >
                        <Edit3 size={16} />
                      </button>
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleDownloadCoverLetter('txt')}
                          className="p-2 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                          title="Download as TXT"
                        >
                          <Download size={16} />
                        </button>
                        <button
                          onClick={() => handleDownloadCoverLetter('pdf')}
                          className="p-2 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                          title="Download as PDF"
                        >
                          <FileText size={16} />
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={handleSaveCoverLetter}
                        className="p-2 text-green-600 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg transition-colors"
                        title="Save Changes"
                      >
                        <Save size={16} />
                      </button>
                      <button
                        onClick={() => {
                          setIsEditingCoverLetter(false);
                          setEditedCoverLetter(data?.cover_letter || '');
                        }}
                        className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                        title="Cancel"
                      >
                        <X size={16} />
                      </button>
                    </>
                  )}
                </div>
              </div>
              {isEditingCoverLetter ? (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-blue-600 dark:text-blue-400">
                    <span>{editedCoverLetter.length} characters</span>
                    <span>{editedCoverLetter.split(/\s+/).filter(word => word.length > 0).length} words</span>
                  </div>
                  <textarea
                    value={editedCoverLetter}
                    onChange={(e) => setEditedCoverLetter(e.target.value)}
                    className="w-full h-96 bg-white dark:bg-slate-700 border border-blue-200 dark:border-slate-600 rounded-lg p-4 text-sm leading-relaxed shadow-sm resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Edit your cover letter..."
                  />
                </div>
              ) : (
                <div className="bg-white dark:bg-slate-700 border border-blue-200 dark:border-slate-600 rounded-lg p-4 whitespace-pre-wrap text-sm leading-relaxed shadow-sm min-h-[200px]">
                  {editedCoverLetter || data?.cover_letter || 'Run analysis with Job Description mode to see a cover letter.'}
                </div>
              )}
            </div>

            {/* Tailored Resume Section */}
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-slate-800 dark:to-slate-700 border border-emerald-200 dark:border-slate-600 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-emerald-900 dark:text-emerald-100 flex items-center gap-2">
                  <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                  Resume
                  {isEditingResume && (
                    <span className="text-xs bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-2 py-1 rounded-full">
                      Editing
                    </span>
                  )}
                </h2>
                <div className="flex gap-2">
                  {!isEditingResume ? (
                    <>
                      <button
                        onClick={() => setIsEditingResume(true)}
                        className="p-2 text-emerald-600 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 rounded-lg transition-colors"
                        title="Edit Resume"
                      >
                        <Edit3 size={16} />
                      </button>
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleDownloadResume('txt')}
                          className="p-2 text-emerald-600 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 rounded-lg transition-colors"
                          title="Download as TXT"
                        >
                          <Download size={16} />
                        </button>
                        <button
                          onClick={() => handleDownloadResume('pdf')}
                          className="p-2 text-emerald-600 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 rounded-lg transition-colors"
                          title="Download as PDF"
                        >
                          <FileText size={16} />
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={handleSaveResume}
                        className="p-2 text-green-600 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg transition-colors"
                        title="Save Changes"
                      >
                        <Save size={16} />
                      </button>
                      <button
                        onClick={() => {
                          setIsEditingResume(false);
                          setEditedResume(data?.tailored_resume || '');
                        }}
                        className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                        title="Cancel"
                      >
                        <X size={16} />
                      </button>
                    </>
                  )}
                </div>
              </div>
              {isEditingResume ? (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-emerald-600 dark:text-emerald-400">
                    <span>{editedResume.length} characters</span>
                    <span>{editedResume.split(/\s+/).filter(word => word.length > 0).length} words</span>
                  </div>
                  <textarea
                    value={editedResume}
                    onChange={(e) => setEditedResume(e.target.value)}
                    className="w-full h-96 bg-white dark:bg-slate-700 border border-emerald-200 dark:border-slate-600 rounded-lg p-4 text-sm leading-relaxed shadow-sm resize-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="Edit your tailored resume..."
                  />
                </div>
              ) : (
                <div className="bg-white dark:bg-slate-700 border border-emerald-200 dark:border-slate-600 rounded-lg p-4 whitespace-pre-wrap text-sm leading-relaxed shadow-sm min-h-[200px]">
                  {editedResume || data?.tailored_resume || 'Run analysis with Job Description mode to see a tailored resume.'}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
