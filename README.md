# AI Career Assistant

A comprehensive web application that helps job seekers optimize their resumes and cover letters using AI-powered analysis. The system provides tailored resume suggestions, cover letter generation, skills analysis, and learning path recommendations.

## 🚀 Features

### Core Functionality
- **Resume Analysis**: Extract structured data from PDF, DOCX, and TXT files
- **Cover Letter Generation**: AI-powered, job-specific cover letters
- **Resume Tailoring**: Customize resumes to match specific job descriptions
- **Skills Analysis**: Identify existing skills and recommend learning paths
- **Resume Suggestions**: Get actionable feedback for resume improvement
- **Document Export**: Download generated documents in PDF and TXT formats

### Two Analysis Modes
1. **Resume + Job Description Mode**: Full analysis with cover letter, tailored resume, and job-specific suggestions
2. **Resume Only Mode**: Skills-focused analysis with learning recommendations

## 🏗️ Architecture

### Frontend (React + Vite)
- **Framework**: React 19 with Vite
- **Styling**: Tailwind CSS with dark mode support
- **State Management**: React Context API
- **Routing**: React Router DOM
- **UI Components**: Custom components with Lucide React icons
- **File Handling**: Drag & drop file upload with PDF generation

### Backend (Flask)
- **Framework**: Flask with CORS support
- **AI Integration**: Google Gemini API
- **File Processing**: PyPDF2, python-docx for document parsing
- **Environment**: Python with virtual environment support

## 📁 Project Structure

```
AI Career Assistant/
├── frontend/
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   │   ├── Header.jsx       # Navigation header
│   │   │   ├── ProgressBar.jsx  # Loading progress indicator
│   │   │   ├── Skeleton.jsx     # Loading skeleton components
│   │   │   └── Toasts.jsx       # Toast notification system
│   │   ├── context/             # React Context providers
│   │   │   ├── AnalysisContext.jsx  # Main app state management
│   │   │   └── ThemeContext.jsx     # Dark/light theme management
│   │   ├── pages/               # Main application pages
│   │   │   ├── Home.jsx         # File upload & analysis trigger
│   │   │   ├── Documents.jsx    # Cover letter & resume display
│   │   │   ├── Suggestions.jsx  # Resume improvement suggestions
│   │   │   └── Skills.jsx       # Skills analysis & learning paths
│   │   ├── services/            # API communication
│   │   │   └── api.js           # Backend API calls
│   │   └── main.jsx             # Application entry point
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── app.py                   # Flask application
│   └── requirements.txt         # Python dependencies
└── README.md
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- Python (v3.8 or higher)
- Google Gemini API key

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file in the backend directory:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Start the backend server:
```bash
python app.py
```
The backend will run on `http://127.0.0.1:5000`

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The frontend will run on `http://localhost:5173`

## 📱 Page-by-Page Workflow

### 1. Home Page (`/`)
**Purpose**: File upload and analysis initiation

**Features**:
- Mode selection (Resume + Job Description vs Resume Only)
- Drag & drop file upload (PDF, DOCX, DOC, TXT)
- Job description textarea (for full mode)
- Real-time progress tracking
- Extracted resume data preview

**User Flow**:
1. Select analysis mode
2. Upload resume file
3. Paste job description (if applicable)
4. Click "Generate & Analyze"
5. View extracted resume details

**Data Extracted**:
- Personal information (name, email, phone)
- Professional summary
- Work experience with responsibilities
- Skills list

### 2. Documents Page (`/documents`)
**Purpose**: Display and edit generated documents

**Features**:
- Cover letter display and editing
- Tailored resume display and editing
- Inline editing with character/word counts
- Download functionality (PDF/TXT)
- Real-time save/cancel options

**Document Features**:
- **Cover Letter**: 250-350 words, job-specific content
- **Tailored Resume**: ATS-friendly format, JD-aligned keywords
- **Export Options**: PDF with proper formatting, TXT for editing

### 3. Suggestions Page (`/suggestions`)
**Purpose**: Resume improvement recommendations

**Features**:
- Match score visualization (0-100)
- Missing keywords identification
- Achievement suggestions with quantification
- Formatting recommendations
- Actionable improvement items

**Analysis Categories**:
- **Match Score**: Overall resume-job fit percentage
- **Missing Keywords**: Important terms from JD not in resume
- **Achievement Suggestions**: Ways to add quantified results
- **Formatting Tips**: Structure and presentation improvements

### 4. Skills Page (`/skills`)
**Purpose**: Skills analysis and learning recommendations

**Features**:
- Current skills visualization
- Missing skills identification
- Learning paths with resources
- Job-specific skill requirements
- Interactive resource links

**Skills Sections**:
- **You Have Skills**: Green-tagged existing skills
- **Need to Learn**: Yellow-tagged missing skills
- **Learning Skills for Job**: Purple-tagged job-specific skills
- **Recommended Learning Paths**: Blue-carded learning resources

## 🔧 Backend API

### Endpoint: `/analyze`
**Method**: POST
**Content-Type**: multipart/form-data

**Parameters**:
- `file`: Resume file (PDF/DOCX/DOC/TXT)
- `resume_text`: Alternative text input
- `job_description`: Job description text
- `mode`: "resume_only" or "resume_and_jd"

**Response Structure**:
```json
{
  "extracted_data": {
    "name": "string",
    "email": "string", 
    "phone": "string",
    "experience": "string",
    "work_experience": [
      {
        "title": "string",
        "company": "string",
        "start": "string",
        "end": "string",
        "responsibilities": ["string"]
      }
    ],
    "skills": ["string"]
  },
  "cover_letter": "string",
  "tailored_resume": "string",
  "resume_suggestions": {
    "match_score": 0-100,
    "missing_keywords": ["string"],
    "quantified_achievements_suggestions": ["string"],
    "formatting_suggestions": ["string"]
  },
  "skills": {
    "missing_skills": ["string"],
    "learning_paths": [
      {
        "skill": "string",
        "quick_start": "string",
        "resources": ["string"],
        "skills_to_learn": ["string"]
      }
    ]
  }
}
```

## 🤖 AI Integration

### Google Gemini API
- **Model**: gemini-1.5-flash
- **JSON Mode**: Structured responses for data extraction
- **Text Generation**: Natural language for cover letters and suggestions

### AI Processing Pipeline
1. **Resume Extraction**: Parse and structure resume data
2. **Content Generation**: Create tailored cover letters and resumes
3. **Analysis**: Compare resume against job requirements
4. **Recommendations**: Generate improvement suggestions and learning paths

## 🎨 UI/UX Features

### Design System
- **Color Scheme**: Blue/indigo primary, with semantic colors for different sections
- **Responsive**: Mobile-first design with responsive grid layouts
- **Animations**: Smooth transitions and hover effects
- **Loading States**: Skeleton screens and progress indicators

### Component Library
- **ProgressBar**: Animated progress tracking
- **Skeleton**: Loading state placeholders
- **Toasts**: Success/error notifications
- **Cards**: Consistent content containers
- **Tags**: Skill and keyword visualization

## 🔒 Security & Privacy

### Data Handling
- Files processed locally on backend
- No permanent storage of user data
- API keys stored in environment variables
- CORS configured for local development

### File Support
- **PDF**: PyPDF2 extraction
- **DOCX**: python-docx processing
- **TXT**: UTF-8 text processing
- **Error Handling**: Graceful fallbacks for unsupported formats

## 🚀 Deployment

### Frontend (Vercel/Netlify)
```bash
cd frontend
npm run build
# Deploy dist/ folder
```

### Backend (Heroku/Railway)
```bash
cd backend
# Add Procfile: web: python app.py
# Deploy with environment variables
```

### Environment Variables
- `GEMINI_API_KEY`: Google Gemini API key
- `VITE_API_BASE`: Backend API URL (production)

## 🧪 Testing

### Manual Testing Checklist
- [ ] File upload (PDF, DOCX, TXT)
- [ ] Mode switching
- [ ] Document editing and saving
- [ ] PDF/TXT download
- [ ] Dark mode toggle
- [ ] Responsive design
- [ ] Error handling

### API Testing
```bash
curl -X POST http://127.0.0.1:5000/analyze \
  -F "file=@resume.pdf" \
  -F "job_description=Software Engineer role..." \
  -F "mode=resume_and_jd"
```

## 📈 Future Enhancements

### Planned Features
- **Multiple Resume Templates**: ATS-optimized layouts
- **Cover Letter Templates**: Industry-specific formats
- **Skills Assessment**: Interactive skill testing
- **Job Matching**: AI-powered job recommendations
- **Analytics Dashboard**: Application tracking
- **User Accounts**: Save and manage multiple resumes

### Technical Improvements
- **Database Integration**: Persistent user data
- **Caching**: Improved response times
- **Batch Processing**: Multiple file analysis
- **API Rate Limiting**: Production-ready scaling
- **Unit Tests**: Comprehensive test coverage

## 🤝 Contributing

### Development Setup
1. Fork the repository
2. Create a feature branch
3. Make changes with proper testing
4. Submit a pull request

### Code Standards
- **Frontend**: ESLint configuration
- **Backend**: PEP 8 Python standards
- **Commits**: Conventional commit messages
- **Documentation**: Update README for new features

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

### Common Issues
1. **API Key Error**: Ensure GEMINI_API_KEY is set in .env
2. **File Upload Fails**: Check file format and size
3. **CORS Issues**: Verify backend CORS configuration
4. **Build Errors**: Clear node_modules and reinstall

### Getting Help
- Check the issues section for common problems
- Review the API documentation
- Test with sample files first
- Verify all dependencies are installed

---

**Built with ❤️ using React, Flask, and Google Gemini AI**
