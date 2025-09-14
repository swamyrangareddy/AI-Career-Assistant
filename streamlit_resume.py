import streamlit as st
import sqlite3
import pandas as pd
import docx2txt
import fitz  # PyMuPDF
import google.generativeai as genai
import json

# --- Page Configuration ---
st.set_page_config(page_title="AI Career Assistant", layout="wide")
st.title("🚀 AI Career Assistant")
st.markdown("##### Tailor your documents and skills to land your dream job.")

# --- Sidebar for API Key Input ---
with st.sidebar:
    st.header("🔑 API Key Configuration")
    gemini_api_key = st.text_input("Enter your Google Gemini API Key", type="password")
    st.info("Your key will not be stored. It is used only for this session.")
    if gemini_api_key:
        # Store the API key in the session state
        st.session_state['gemini_api_key'] = gemini_api_key
        try:
            genai.configure(api_key=gemini_api_key)
            st.session_state['gemini_configured'] = True
        except Exception as e:
            st.error(f"Failed to configure Gemini: {e}")
            st.session_state['gemini_configured'] = False

# --- Database Setup ---
conn = sqlite3.connect('resume_data.db')
c = conn.cursor()
c.execute('''
    CREATE TABLE IF NOT EXISTS resumes (
        id INTEGER PRIMARY KEY,
        name TEXT,
        email TEXT,
        phone TEXT,
        experience TEXT,
        work_experience TEXT,
        skills TEXT,
        extracted_text TEXT
    )
''')
conn.commit()

# Ensure work_experience column exists for older databases
try:
    c.execute("PRAGMA table_info(resumes)")
    cols = [row[1] for row in c.fetchall()]
    if 'work_experience' not in cols:
        c.execute("ALTER TABLE resumes ADD COLUMN work_experience TEXT")
        conn.commit()
except sqlite3.Error:
    pass

# --- Helper Functions with API Client ---
def ensure_gemini_configured():
    """Ensures Gemini is configured with an API key."""
    if st.session_state.get('gemini_configured'):
        return True
    api_key = st.session_state.get('gemini_api_key')
    if not api_key:
        st.error("Please enter your Gemini API key in the sidebar.")
        return False
    try:
        genai.configure(api_key=api_key)
        st.session_state['gemini_configured'] = True
        return True
    except Exception as e:
        st.error(f"Failed to configure Gemini: {e}")
        return False

def extract_text_from_file(file):
    """Extracts text from a PDF or DOCX file."""
    file_extension = file.name.split('.')[-1].lower()
    if file_extension == "pdf":
        pdf_bytes = file.read()
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        text = ""
        for page in doc:
            text += page.get_text()
        return text
    elif file_extension == "docx":
        return docx2txt.process(file)
    else:
        st.error("Unsupported file type. Please upload a PDF or DOCX file.")
        return None

def run_ai_prompt(prompt_text, model_name: str = "gemini-1.5-flash", response_mime_type: str | None = None):
    """Generic function to send a prompt to the Gemini API.

    If response_mime_type is provided (e.g., 'application/json'), Gemini will format the
    response accordingly, improving parse reliability.
    Returns response.text by default (string) or raw text for JSON responses.
    """
    if not ensure_gemini_configured():
        return None
    try:
        model = genai.GenerativeModel(model_name)
        if response_mime_type:
            response = model.generate_content(
                prompt_text,
                generation_config={
                    "response_mime_type": response_mime_type,
                },
            )
        else:
            response = model.generate_content(prompt_text)
        return getattr(response, 'text', None)
    except Exception as e:
        st.error(f"Error during AI request: {e}")
        return None

def parse_json_safely(text: str):
    """Attempts to parse JSON from model output by stripping code fences and extracting the first JSON object/array."""
    if text is None:
        return None
    cleaned = text.strip()
    # Remove markdown code fences if present
    if cleaned.startswith("```"):
        # Remove opening fence with optional language
        first_newline = cleaned.find("\n")
        if first_newline != -1:
            cleaned = cleaned[first_newline + 1 :]
        # Remove closing fence
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]
        cleaned = cleaned.strip()
    # Try direct loads
    try:
        return json.loads(cleaned)
    except Exception:
        pass
    # Fallback: extract first {...} or [...] block
    import re
    match = re.search(r"(\{[\s\S]*\}|\[[\s\S]*\])", cleaned)
    if match:
        candidate = match.group(1)
        try:
            return json.loads(candidate)
        except Exception:
            return None
    return None

def extract_details_with_ai(resume_text):
    """Uses Gemini to extract structured data from resume text."""
    prompt = f"""
    Extract the following details from the resume text provided below.
    Extract:
    1. Full Name
    2. Email Address
    3. Phone Number
    4. Work Experience Summary (a brief summary of professional history)
    5.Work Experience (a list of jobs with title, company, start, end, responsibilities)
    6. Key Skills (a list of technical and soft skills)
    Format the output strictly as a compact JSON object with keys: name, email, phone, experience, work_experience, skills (skills as an array of strings, work_experience as array of objects with keys: title, company, start, end, responsibilities [array of strings]). Do not include any markdown fences or explanations.
    Resume Text: {resume_text}
    """
    response_content = run_ai_prompt(prompt, response_mime_type="application/json")
    data = parse_json_safely(response_content)
    if data is None:
        st.error("AI response could not be parsed as JSON.")
    return data

def generate_cover_letter_with_ai(resume_text, job_description):
    """Generates a tailored cover letter using Gemini."""
    prompt = (
        "You are an expert career assistant. Generate a tailored, professional cover letter "
        "of 250-350 words using the following resume and job description. Use a clear structure: "
        "greeting, 2-3 achievement-focused paragraphs, and a closing.\n\n"
        f"Resume: {resume_text}\n\nJob Description: {job_description}"
    )
    return run_ai_prompt(prompt)

def generate_tailored_resume_with_ai(resume_text, job_description):
    """Generates a tailored resume aligned to the job description, preserving truthful info from the resume."""
    prompt = (
        "You are an expert resume writer. Rewrite the user's resume to align strongly with the job description, "
        "without fabricating experience. Keep it ATS-friendly with clear sections (Summary, Skills, Experience, Education, Projects if present). "
        "Emphasize quantified achievements where possible and reflect JD keywords appropriately. Return in clean Markdown.\n\n"
        f"Resume: {resume_text}\n\nJob Description: {job_description}"
    )
    return run_ai_prompt(prompt)

def get_resume_suggestions_with_ai(resume_text, job_description):
    """Provides suggestions to improve a resume based on a job description, returns structured JSON."""
    prompt = f"""
    Analyze the resume against the job description and return JSON only with:
    - match_score: integer 0-100 estimating fit
    - missing_keywords: array of strings
    - quantified_achievements_suggestions: array of strings with bullet-ready suggestions to add measurable outcomes
    - formatting_suggestions: array of strings
    Resume: {resume_text}
    Job Description: {job_description}
    """
    text = run_ai_prompt(prompt, response_mime_type="application/json")
    if not text:
        return None
    data = parse_json_safely(text)
    if data is None:
        return {"raw": text}
    return data

def get_skill_gaps_with_ai(resume_text, job_description=None):
    """Identifies and suggests learning paths for skill gaps. If job_description is None, infer likely skills to learn from resume only."""
    if job_description:
        prompt = f"""
        Compare the skills in this resume with the required skills in this job description. Return JSON only with:
        - missing_skills: array of strings
        - learning_paths: array of objects with keys: skill, quick_start (string), resources (array of strings)
        Resume: {resume_text}
        Job Description: {job_description}
        """
    else:
        prompt = f"""
        From the resume, infer top 6 skills the candidate should learn next to boost employability. Return JSON only with:
        - recommended_skills: array of strings
        - learning_paths: array of objects with keys: skill, quick_start (string), resources (array of strings)
        Resume: {resume_text}
        """
    text = run_ai_prompt(prompt, response_mime_type="application/json")
    if not text:
        return None
    data = parse_json_safely(text)
    if data is None:
        return {"raw": text}
    return data

# --- Streamlit UI with Tabs ---
tab1, tab2, tab3, tab4 = st.tabs(["🏠 Home/Input", "📝 Cover Letter / Resume", "💡 Resume Suggestions", "📈 Skills to Learn"])

with tab1:
    st.header("1. Upload your Resume & Job Description")
    mode = st.radio(
        "Select mode",
        options=["Resume + Job Description", "Only Resume (Skills Tab Only)"],
        help="Choose whether to analyze with a job description or only your resume for learning suggestions."
    )
    uploaded_file = st.file_uploader("Choose a DOCX or PDF file", type=["docx", "pdf"])
    job_description = None
    if mode == "Resume + Job Description":
        job_description = st.text_area("Paste the Job Description Here", height=240, key="job_description_input")

    if st.button("Generate & Analyze", type="primary"):
        if not ensure_gemini_configured():
            st.warning("Please enter your API key in the sidebar.")
        elif not uploaded_file:
            st.warning("Please upload a resume file.")
        elif mode == "Resume + Job Description" and not job_description:
            st.warning("Please paste a job description for the selected mode.")
        else:
            with st.spinner("Extracting text from resume..."):
                resume_text = extract_text_from_file(uploaded_file)

            if resume_text:
                st.session_state['resume_text'] = resume_text
                st.session_state['mode'] = mode
                if job_description:
                    st.session_state['job_description'] = job_description
                st.success("Resume text extracted! Generating structured details and saving...")

                # Auto-extract structured details and auto-save to DB
                with st.spinner("Extracting structured details with AI and saving to database..."):
                    extracted_data = extract_details_with_ai(resume_text)
                    if extracted_data:
                        st.session_state['extracted_data'] = extracted_data
                        # Persist to DB (auto-save)
                        try:
                            c.execute(
                                "INSERT INTO resumes (name, email, phone, experience, work_experience, skills, extracted_text) VALUES (?, ?, ?, ?, ?, ?, ?)",
                                (
                                    extracted_data.get("name"),
                                    extracted_data.get("email"),
                                    extracted_data.get("phone"),
                                    extracted_data.get("experience"),
                                    json.dumps(extracted_data.get("work_experience", [])),
                                    ", ".join(extracted_data.get("skills", [])),
                                    resume_text,
                                ),
                            )
                            conn.commit()
                            st.success("Structured data extracted and saved to the database!")
                        except sqlite3.Error as e:
                            st.error(f"Failed to save data: {e}")

                        # Direct, structured preview on Home tab
                        st.subheader("Extracted Details Preview")
                        m1, m2, m3 = st.columns(3)
                        m1.metric("Name", extracted_data.get("name", "-"))
                        m2.metric("Email", extracted_data.get("email", "-"))
                        m3.metric("Phone", extracted_data.get("phone", "-"))

                        with st.expander("Experience Summary", expanded=False):
                            st.write(extracted_data.get("experience", "-"))

                        # Work Experience cards
                        work_exp = extracted_data.get("work_experience", []) or []
                        if work_exp:
                            st.subheader("Work Experience")
                            for job in work_exp:
                                title = job.get("title", "Title")
                                company = job.get("company", "Company")
                                start = job.get("start", "?")
                                end = job.get("end", "Present")
                                with st.container(border=True):
                                    st.markdown(f"**{title}** · {company}  ")
                                    st.caption(f"{start} — {end}")
                                    for resp in job.get("responsibilities", []) or []:
                                        st.write(f"• {resp}")

                        with st.expander("Skills", expanded=True):
                            skills = extracted_data.get("skills", []) or []
                            if skills:
                                for sk in skills:
                                    st.write(f"• {sk}")
                            else:
                                st.write("No skills found.")

                        with st.expander("Preview: Extracted Resume Text", expanded=False):
                            st.text_area("Extracted Resume Text", resume_text, height=240)

# Logic to generate content and display on other tabs
if 'resume_text' in st.session_state:
    mode_state = st.session_state.get('mode', "Resume + Job Description")

    if mode_state == "Resume + Job Description" and 'job_description' in st.session_state:
        with tab2:
            col_a, col_b = st.columns(2)
            with col_a:
                st.header("Cover Letter")
                with st.spinner("Generating your cover letter..."):
                    cover_letter = generate_cover_letter_with_ai(st.session_state['resume_text'], st.session_state['job_description'])
                    if cover_letter:
                        with st.container(border=True):
                            st.markdown(cover_letter)
            with col_b:
                st.header("Tailored Resume")
                with st.spinner("Creating your tailored resume..."):
                    tailored_resume = generate_tailored_resume_with_ai(st.session_state['resume_text'], st.session_state['job_description'])
                    if tailored_resume:
                        with st.container(border=True):
                            st.markdown(tailored_resume)

        with tab3:
            st.header("Resume Improvement Suggestions")
            with st.spinner("Analyzing your resume for improvements..."):
                suggestions = get_resume_suggestions_with_ai(st.session_state['resume_text'], st.session_state['job_description'])
                if suggestions:
                    if isinstance(suggestions, dict) and 'raw' not in suggestions:
                        cols = st.columns(3)
                        cols[0].metric("Match Score", f"{suggestions.get('match_score', 0)} / 100")
                        cols[1].metric("Missing Keywords", str(len(suggestions.get('missing_keywords', []))))
                        cols[2].metric("Action Items", str(len(suggestions.get('quantified_achievements_suggestions', [])) + len(suggestions.get('formatting_suggestions', []))))

                        st.subheader("Missing Keywords")
                        for kw in suggestions.get('missing_keywords', []):
                            st.write(f"• {kw}")

                        st.subheader("Achievement Suggestions (Quantify Impact)")
                        for s in suggestions.get('quantified_achievements_suggestions', []):
                            st.write(f"• {s}")

                        st.subheader("Formatting Suggestions")
                        for s in suggestions.get('formatting_suggestions', []):
                            st.write(f"• {s}")
                    else:
                        # Fallback plain text view
                        st.markdown(suggestions.get('raw') if isinstance(suggestions, dict) else suggestions)

        with tab4:
            st.header("Skills to Learn")
            with st.spinner("Identifying your skill gaps..."):
                skill_gaps = get_skill_gaps_with_ai(st.session_state['resume_text'], st.session_state['job_description'])
                if skill_gaps:
                    if isinstance(skill_gaps, dict) and 'raw' not in skill_gaps:
                        have_skills = (st.session_state.get('extracted_data', {}) or {}).get('skills', [])
                        need_skills = skill_gaps.get('missing_skills', [])
                        rs = skill_gaps.get('learning_paths', [])
                        cols = st.columns(3)
                        cols[0].metric("You Have", str(len(have_skills)))
                        cols[1].metric("Need to Learn", str(len(need_skills)))
                        cols[2].metric("Learning Paths", str(len(rs)))

                        left, right = st.columns(2)
                        with left:
                            st.subheader("You Have Skills")
                            for s in have_skills or []:
                                st.write(f"• {s}")
                        with right:
                            st.subheader("Need to Learn")
                            for s in need_skills or []:
                                st.write(f"• {s}")

                        st.subheader("Recommended Learning Paths")
                        for lp in rs:
                            with st.expander(lp.get('skill', 'Skill')):
                                st.write(lp.get('quick_start', ''))
                                resources = lp.get('resources', [])
                                if resources:
                                    st.write("Resources:")
                                    for r in resources:
                                        st.write(f"• {r}")
                    else:
                        st.markdown(skill_gaps.get('raw') if isinstance(skill_gaps, dict) else skill_gaps)
    else:
        # Only Resume mode -> Only Skills tab active
        with tab4:
            st.header("Skills to Learn (From Resume Only)")
            with st.spinner("Analyzing your resume for recommended skills..."):
                skill_recs = get_skill_gaps_with_ai(st.session_state['resume_text'], None)
                if skill_recs:
                    if isinstance(skill_recs, dict) and 'raw' not in skill_recs:
                        have_skills = (st.session_state.get('extracted_data', {}) or {}).get('skills', [])
                        recs = skill_recs.get('recommended_skills', [])
                        paths = skill_recs.get('learning_paths', [])
                        cols = st.columns(3)
                        cols[0].metric("You Have", str(len(have_skills)))
                        cols[1].metric("Need to Learn", str(len(recs)))
                        cols[2].metric("Learning Paths", str(len(paths)))

                        left, right = st.columns(2)
                        with left:
                            st.subheader("You Have Skills")
                            for s in have_skills or []:
                                st.write(f"• {s}")
                        with right:
                            st.subheader("Need to Learn")
                            for s in recs or []:
                                st.write(f"• {s}")

                        st.subheader("Learning Paths")
                        for lp in paths:
                            with st.expander(lp.get('skill', 'Skill')):
                                st.write(lp.get('quick_start', ''))
                                for r in lp.get('resources', []):
                                    st.write(f"• {r}")
                    else:
                        st.markdown(skill_recs.get('raw') if isinstance(skill_recs, dict) else skill_recs)

    # Removed manual View & Save section; details are auto-extracted, shown, and saved on Home tab after Generate.