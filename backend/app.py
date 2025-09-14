import os
import json
import io
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import google.generativeai as genai
# import openai  # Commented out - using only Gemini

# Optional parsers for PDF and DOCX/TXT
try:
    from PyPDF2 import PdfReader  # type: ignore
except Exception:
    PdfReader = None

try:
    import docx  # python-docx
except Exception:
    docx = None

load_dotenv()

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": ["http://localhost:5173", "http://127.0.0.1:5173"]}})

# Configure Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    print("[WARN] GEMINI_API_KEY missing in environment. Set it in .env")
else:
    genai.configure(api_key=GEMINI_API_KEY)

# Commented out - OpenAI configuration
# OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
# if not OPENAI_API_KEY:
#     print("[WARN] OPENAI_API_KEY missing in environment. Set it in .env")
# else:
#     openai.api_key = OPENAI_API_KEY

def parse_json_safely(text: str):
    if not text:
        return None
    cleaned = text.strip()
    if cleaned.startswith("```"):
        nl = cleaned.find("\n")
        if nl != -1:
            cleaned = cleaned[nl + 1 :]
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]
        cleaned = cleaned.strip()
    try:
        return json.loads(cleaned)
    except Exception:
        pass
    # fallback: first {} or [] block
    import re
    m = re.search(r"(\{[\s\S]*\}|\[[\s\S]*\])", cleaned)
    if m:
        try:
            return json.loads(m.group(1))
        except Exception:
            return None
    return None

def validate_skills_structure(skills_data: dict) -> dict:
    """
    Validate and fix skills data structure to ensure consistent card display
    """
    if not skills_data or not isinstance(skills_data, dict):
        return {"recommended_skills": [], "learning_paths": []}
    
    # Ensure recommended_skills exists and is a list
    recommended_skills = skills_data.get("recommended_skills", [])
    if not isinstance(recommended_skills, list):
        recommended_skills = []
    
    # Ensure missing_skills exists and is a list (for resume_and_jd mode)
    missing_skills = skills_data.get("missing_skills", [])
    if not isinstance(missing_skills, list):
        missing_skills = []
    
    # Ensure learning_paths exists and is a list
    learning_paths = skills_data.get("learning_paths", [])
    if not isinstance(learning_paths, list):
        learning_paths = []
    
    # Validate and fix each learning path
    validated_paths = []
    for path in learning_paths:
        if not isinstance(path, dict):
            continue
            
        validated_path = {
            "skill": str(path.get("skill", "")).strip(),
            "quick_start": str(path.get("quick_start", "")).strip(),
            "resources": []
        }
        
        # Validate resources
        resources = path.get("resources", [])
        if isinstance(resources, list):
            for resource in resources:
                if isinstance(resource, str) and resource.strip():
                    validated_path["resources"].append(resource.strip())
        
        # Only include paths with valid skill names
        if validated_path["skill"]:
            validated_paths.append(validated_path)
    
    # Return validated structure
    result = {
        "recommended_skills": [skill.strip() for skill in recommended_skills if skill and str(skill).strip()],
        "learning_paths": validated_paths
    }
    
    # Add missing_skills if present (for resume_and_jd mode)
    if missing_skills:
        result["missing_skills"] = [skill.strip() for skill in missing_skills if skill and str(skill).strip()]
    
    return result

def run_gemini(prompt: str, json_mode: bool = False, model_name: str = "gemini-1.5-flash") -> str | None:
    try:
        model = genai.GenerativeModel(model_name)
        if json_mode:
            resp = model.generate_content(
                prompt,
                generation_config={"response_mime_type": "application/json"},
            )
        else:
            resp = model.generate_content(prompt)
        return getattr(resp, "text", None)
    except Exception as e:
        print(f"[Gemini] Error: {e}")
        return None

# Commented out - OpenAI function
# def run_openai(prompt: str, json_mode: bool = False, model_name: str = "gpt-3.5-turbo") -> str | None:
#     try:
#         if json_mode:
#             # For JSON mode, add instruction to return JSON only
#             prompt += "\n\nPlease respond with valid JSON only, no additional text or formatting."
#             
#         response = openai.ChatCompletion.create(
#             model=model_name,
#             messages=[
#                 {"role": "user", "content": prompt}
#             ],
#             max_tokens=2000,
#             temperature=0.3
#         )
#         return response.choices[0].message.content.strip()
#     except Exception as e:
#         print(f"[OpenAI] Error: {e}")
#         return None

def run_ai_with_fallback(prompt: str, json_mode: bool = False, gemini_model: str = "gemini-1.5-flash", openai_model: str = "gpt-3.5-turbo") -> str | None:
    """
    Use only Gemini - OpenAI fallback commented out
    """
    # Use Gemini only
    print("[AI] Using Gemini...")
    result = run_gemini(prompt, json_mode, gemini_model)
    
    # Check if result is empty, None, or just whitespace
    if result and result.strip():
        print("[AI] Gemini returned valid result")
        return result.strip()
    
    print("[AI] Gemini returned empty result")
    return None

def calculate_match_score(resume_text, job_description, extracted_data):
    """
    Calculate ATS-optimized match score with job-type-specific analysis
    """
    import re
    from collections import Counter
    
    def normalize_text(text):
        """Normalize text for ATS compatibility"""
        return re.sub(r'[^\w\s]', ' ', text.lower())
    
    def detect_job_type(job_description):
        """Detect job type for specialized scoring"""
        jd_lower = job_description.lower()
        
        # Technical roles
        if any(term in jd_lower for term in ['software', 'developer', 'engineer', 'programmer', 'coding', 'programming']):
            return 'technical'
        # Data roles
        elif any(term in jd_lower for term in ['data', 'analyst', 'scientist', 'analytics', 'machine learning', 'ai']):
            return 'data'
        # Marketing roles
        elif any(term in jd_lower for term in ['marketing', 'digital marketing', 'seo', 'social media', 'content']):
            return 'marketing'
        # Sales roles
        elif any(term in jd_lower for term in ['sales', 'account manager', 'business development', 'revenue']):
            return 'sales'
        # Management roles
        elif any(term in jd_lower for term in ['manager', 'director', 'lead', 'head of', 'vp', 'vice president']):
            return 'management'
        # Design roles
        elif any(term in jd_lower for term in ['designer', 'ui', 'ux', 'graphic', 'creative', 'visual']):
            return 'design'
        else:
            return 'general'
    
    def extract_ats_keywords(text, job_type):
        """Extract ATS-relevant keywords based on job type"""
        words = re.findall(r'\b\w+\b', normalize_text(text))
        stop_words = {'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those'}
        
        # Filter meaningful keywords
        keywords = [word for word in words if len(word) >= 3 and word not in stop_words]
        
        # Job-type specific keyword weighting
        if job_type == 'technical':
            tech_keywords = ['api', 'database', 'framework', 'algorithm', 'debugging', 'testing', 'deployment', 'architecture', 'optimization', 'scalability', 'security', 'performance', 'integration', 'automation', 'version', 'control', 'agile', 'scrum', 'devops', 'ci', 'cd']
            return [word for word in keywords if word in tech_keywords or len(word) >= 4]
        elif job_type == 'data':
            data_keywords = ['analysis', 'statistics', 'modeling', 'visualization', 'insights', 'metrics', 'kpi', 'dashboard', 'reporting', 'sql', 'python', 'r', 'machine', 'learning', 'ai', 'predictive', 'analytics', 'data', 'science', 'mining', 'cleaning', 'processing']
            return [word for word in keywords if word in data_keywords or len(word) >= 4]
        elif job_type == 'marketing':
            marketing_keywords = ['campaign', 'brand', 'content', 'social', 'media', 'seo', 'sem', 'ppc', 'analytics', 'conversion', 'engagement', 'reach', 'impression', 'click', 'rate', 'roi', 'crm', 'email', 'marketing', 'digital', 'strategy', 'growth', 'acquisition', 'retention']
            return [word for word in keywords if word in marketing_keywords or len(word) >= 4]
        else:
            return [word for word in keywords if len(word) >= 4]
    
    
    def calculate_skills_score(extracted_data, job_description, job_type):
        """Calculate ATS-optimized skills matching score with job-type weighting"""
        resume_skills = set(skill.lower().strip() for skill in (extracted_data.get('skills', []) or []))
        if not resume_skills:
            return 0
        
        # Job-type specific skill categories with ATS importance weights
        skill_categories = {
            'programming_languages': {
                'skills': ['python', 'java', 'javascript', 'typescript', 'react', 'angular', 'vue', 'node.js', 'nodejs', 'express', 'django', 'flask', 'spring', 'laravel', 'php', 'ruby', 'rails', 'go', 'golang', 'rust', 'c++', 'c#', 'csharp', 'swift', 'kotlin', 'scala', 'r', 'matlab'],
                'weights': {'technical': 1.0, 'data': 0.9, 'general': 0.7, 'marketing': 0.3, 'sales': 0.2, 'management': 0.4, 'design': 0.6}
            },
            'databases': {
                'skills': ['sql', 'mysql', 'postgresql', 'postgres', 'sqlite', 'mongodb', 'redis', 'elasticsearch', 'dynamodb', 'oracle', 'sql server', 'mariadb', 'cassandra', 'neo4j'],
                'weights': {'technical': 1.0, 'data': 1.0, 'general': 0.6, 'marketing': 0.4, 'sales': 0.3, 'management': 0.5, 'design': 0.2}
            },
            'cloud_platforms': {
                'skills': ['aws', 'amazon web services', 'azure', 'microsoft azure', 'gcp', 'google cloud', 'google cloud platform', 'heroku', 'digital ocean', 'linode', 'vultr'],
                'weights': {'technical': 1.0, 'data': 0.9, 'general': 0.5, 'marketing': 0.4, 'sales': 0.2, 'management': 0.6, 'design': 0.3}
            },
            'devops_tools': {
                'skills': ['docker', 'kubernetes', 'k8s', 'jenkins', 'git', 'github', 'gitlab', 'bitbucket', 'ci/cd', 'continuous integration', 'continuous deployment', 'devops', 'terraform', 'ansible', 'chef', 'puppet'],
                'weights': {'technical': 1.0, 'data': 0.7, 'general': 0.4, 'marketing': 0.2, 'sales': 0.1, 'management': 0.5, 'design': 0.3}
            },
            'frontend_tools': {
                'skills': ['html', 'css', 'bootstrap', 'tailwind', 'sass', 'scss', 'less', 'webpack', 'babel', 'npm', 'yarn', 'vite', 'parcel', 'gulp', 'grunt'],
                'weights': {'technical': 0.8, 'data': 0.3, 'general': 0.5, 'marketing': 0.6, 'sales': 0.2, 'management': 0.3, 'design': 1.0}
            },
            'methodologies': {
                'skills': ['agile', 'scrum', 'kanban', 'jira', 'confluence', 'slack', 'teams', 'zoom', 'trello', 'asana', 'monday.com'],
                'weights': {'technical': 0.8, 'data': 0.6, 'general': 0.7, 'marketing': 0.5, 'sales': 0.4, 'management': 1.0, 'design': 0.6}
            },
            'soft_skills': {
                'skills': ['leadership', 'management', 'team', 'project management', 'communication', 'analytical', 'problem solving', 'critical thinking', 'collaboration', 'mentoring', 'coaching'],
                'weights': {'technical': 0.6, 'data': 0.7, 'general': 0.8, 'marketing': 0.9, 'sales': 1.0, 'management': 1.0, 'design': 0.8}
            }
        }
        
        # Extract skills from job description with frequency analysis
        jd_text = normalize_text(job_description)
        jd_skill_counts = Counter()
        
        for category, data in skill_categories.items():
            for skill in data['skills']:
                # Count occurrences for importance weighting
                count = len(re.findall(r'\b' + re.escape(skill) + r'\b', jd_text))
                if count > 0:
                    jd_skill_counts[skill] = count
        
        if not jd_skill_counts:
            return 50  # Neutral score if no skills detected in JD
        
        # Calculate weighted skill matching
        total_weighted_score = 0
        total_possible_weight = 0
        
        for jd_skill, frequency in jd_skill_counts.items():
            # Find category and get job-type weight
            category_weight = 0
            for category, data in skill_categories.items():
                if jd_skill in data['skills']:
                    category_weight = data['weights'].get(job_type, 0.5)
                    break
            
            # Calculate skill importance (frequency + category weight)
            skill_importance = (frequency * 0.3) + (category_weight * 0.7)
            total_possible_weight += skill_importance
            
            # Check for matches
            if jd_skill in resume_skills:
                # Direct match
                total_weighted_score += skill_importance
            else:
                # Category-based match
                for category, data in skill_categories.items():
                    if jd_skill in data['skills'] and category in [cat for cat, skills in skill_categories.items() if any(s in resume_skills for s in skills['skills'])]:
                        # Partial credit for category match
                        total_weighted_score += skill_importance * 0.6
                        break
        
        # Calculate final score
        if total_possible_weight == 0:
            return 50
        
        final_score = (total_weighted_score / total_possible_weight) * 100
        return min(100, round(final_score))
    
    def calculate_experience_score(extracted_data, job_description, job_type):
        """Calculate ATS-optimized experience matching score with job-type weighting"""
        work_experience = extracted_data.get('work_experience', []) or []
        if not work_experience:
            return 0
        
        # Extract experience requirements from job description
        jd_text = normalize_text(job_description)
        
        # Enhanced experience patterns for better ATS parsing
        exp_patterns = [
            r'(\d+)\+?\s*years?\s*(?:of\s*)?(?:experience|exp)',
            r'(\d+)\+?\s*years?\s*(?:in\s*)?(?:software|development|engineering|data|analytics|marketing|sales|management|design)',
            r'(\d+)\+?\s*years?\s*(?:of\s*)?(?:relevant\s*)?(?:work\s*)?(?:experience|exp)',
            r'(\d+)\+?\s*years?\s*(?:of\s*)?(?:professional\s*)?(?:experience|exp)',
            r'(\d+)\+?\s*years?\s*(?:of\s*)?(?:proven\s*)?(?:track\s*record|experience)',
            r'minimum\s*(\d+)\s*years?',
            r'at\s*least\s*(\d+)\s*years?'
        ]
        
        required_years = 0
        for pattern in exp_patterns:
            matches = re.findall(pattern, jd_text)
            if matches:
                required_years = max(required_years, int(matches[0]))
        
        # Job-type specific experience requirements if not explicitly stated
        if required_years == 0:
            job_type_requirements = {
                'technical': 2, 'data': 2, 'marketing': 1, 'sales': 1, 
                'management': 5, 'design': 2, 'general': 1
            }
            required_years = job_type_requirements.get(job_type, 1)
        
        # Calculate relevant experience with job-type weighting
        total_relevant_experience = 0
        total_experience = 0
        
        for job in work_experience:
            start_year = job.get('start', '')
            end_year = job.get('end', 'Present')
            title = job.get('title', '').lower()
            company = job.get('company', '').lower()
            responsibilities = job.get('responsibilities', [])
            
            # Extract years from date strings
            start_match = re.search(r'(\d{4})', str(start_year))
            end_match = re.search(r'(\d{4})', str(end_year)) if end_year != 'Present' else None
            
            if start_match:
                start = int(start_match.group(1))
                end = int(end_match.group(1)) if end_match else 2024
                job_duration = max(0, end - start)
                total_experience += job_duration
                
                # Calculate relevance score based on job type
                relevance_score = calculate_job_relevance(title, company, responsibilities, job_type)
                total_relevant_experience += job_duration * relevance_score
        
        # Calculate experience score with relevance weighting
        if total_experience == 0:
            return 0
        
        # Base score from total experience
        base_score = min(100, (total_experience / max(required_years, 1)) * 100)
        
        # Relevance bonus (up to 20 points)
        relevance_ratio = total_relevant_experience / total_experience if total_experience > 0 else 0
        relevance_bonus = min(20, relevance_ratio * 20)
        
        final_score = min(100, base_score + relevance_bonus)
        return round(final_score)
    
    def calculate_job_relevance(title, company, responsibilities, job_type):
        """Calculate how relevant a job is to the target job type"""
        relevance_keywords = {
            'technical': ['developer', 'engineer', 'programmer', 'software', 'coding', 'programming', 'technical', 'it', 'computer', 'software engineer', 'web developer', 'full stack', 'backend', 'frontend'],
            'data': ['data', 'analyst', 'scientist', 'analytics', 'statistics', 'research', 'insights', 'reporting', 'database', 'sql', 'python', 'r', 'machine learning', 'ai'],
            'marketing': ['marketing', 'digital', 'social media', 'content', 'seo', 'campaign', 'brand', 'advertising', 'promotion', 'growth', 'acquisition'],
            'sales': ['sales', 'account', 'business development', 'revenue', 'client', 'customer', 'partnership', 'negotiation', 'deal', 'quota'],
            'management': ['manager', 'director', 'lead', 'head', 'supervisor', 'team lead', 'project manager', 'operations', 'strategy', 'planning'],
            'design': ['designer', 'ui', 'ux', 'graphic', 'creative', 'visual', 'user experience', 'interface', 'branding', 'artwork']
        }
        
        title_lower = title.lower()
        company_lower = company.lower()
        resp_text = ' '.join(responsibilities).lower()
        
        # Check title relevance
        title_score = 0
        for keyword in relevance_keywords.get(job_type, []):
            if keyword in title_lower:
                title_score = 1.0
                break
        
        # Check responsibilities relevance
        resp_score = 0
        for keyword in relevance_keywords.get(job_type, []):
            if keyword in resp_text:
                resp_score += 0.2
        resp_score = min(1.0, resp_score)
        
        # Check company relevance (tech companies get bonus for technical roles)
        company_score = 0.5  # Base score
        if job_type == 'technical' and any(term in company_lower for term in ['tech', 'software', 'digital', 'it', 'computer']):
            company_score = 0.8
        elif job_type == 'data' and any(term in company_lower for term in ['data', 'analytics', 'research', 'consulting']):
            company_score = 0.8
        
        # Weighted relevance score
        return (title_score * 0.5) + (resp_score * 0.3) + (company_score * 0.2)
    
    # Detect job type for specialized scoring
    job_type = detect_job_type(job_description)
    
    # Calculate individual scores with job-type awareness
    skills_score = calculate_skills_score(extracted_data, job_description, job_type)
    experience_score = calculate_experience_score(extracted_data, job_description, job_type)
    
    # Calculate weighted total score (50% skills, 50% experience)
    total_score = (skills_score * 0.5) + (experience_score * 0.5)
    
    return {
        "total_score": round(total_score),
        "skills_score": round(skills_score),
        "experience_score": round(experience_score),
        "job_type": job_type,
        "breakdown": {
            "skills_weight": 50,
            "experience_weight": 50
        }
    }

def extract_text_from_file(file_storage) -> str:
    filename = file_storage.filename or ""
    ext = os.path.splitext(filename)[1].lower()
    # PDF
    if ext == ".pdf":
        if PdfReader is None:
            raise RuntimeError("PyPDF2 not installed. Please install PyPDF2.")
        reader = PdfReader(file_storage)
        pages_text = []
        for page in reader.pages:
            try:
                pages_text.append(page.extract_text() or "")
            except Exception:
                pages_text.append("")
        return "\n".join(pages_text).strip()
    # DOCX
    if ext == ".docx":
        if docx is None:
            raise RuntimeError("python-docx not installed. Please install python-docx.")
        bio = io.BytesIO(file_storage.read())
        file_storage.seek(0)
        document = docx.Document(bio)
        return "\n".join(p.text for p in document.paragraphs).strip()
    # TXT or fallback
    content = file_storage.read()
    try:
        return content.decode("utf-8", errors="ignore").strip()
    except Exception:
        return content.decode("latin-1", errors="ignore").strip()

@app.route("/analyze", methods=["POST"])
def analyze():
    # Inputs (multipart/form-data):
    #   file (resume file) or resume_text
    #   job_description (optional)
    #   mode: "resume_only" | "resume_and_jd"
    try:
        mode = request.form.get("mode", "resume_and_jd")
        job_description = request.form.get("job_description", "").strip()
        resume_text = request.form.get("resume_text", "").strip()
        file = request.files.get("file")
        if file and not resume_text:
            resume_text = extract_text_from_file(file)

        if not resume_text:
            return jsonify({"error": "Missing resume text or file"}), 400

        # 1) Extract structured details
        extract_prompt = f"""
        Extract the following details from the resume text provided below and return JSON only:
        - name
        - email
        - phone
        - experience (brief professional summary)
        - work_experience (array of objects with keys: title, company, start, end, responsibilities [array of strings])
        - skills (array of strings)

        Resume Text:
        {resume_text}
        """
        extracted_text = run_ai_with_fallback(extract_prompt, json_mode=True)
        extracted_data = parse_json_safely(extracted_text) or {}

        result = {"extracted_data": extracted_data}

        # 2) Skills logic
        if mode == "resume_only":
            skills_prompt = f"""
            You are a career development expert. Analyze the resume and recommend 6 high-impact skills to boost employability.
            
            Return **valid JSON only** with this exact structure:
            {{
                "recommended_skills": ["skill1", "skill2", "skill3", "skill4", "skill5", "skill6"],
                "learning_paths": [
                    {{
                        "skill": "exact skill name",
                        "quick_start": "2-3 sentence practical starting point",
                        "resources": ["https://resource1.com", "https://resource2.com", "https://resource3.com"]
                    }}
                ]
            }}
            
            Guidelines:
            - Choose skills that complement existing experience
            - Prioritize in-demand, marketable skills
            - Include 3-5 high-quality learning resources per skill
            - Make quick_start actionable and specific
            - Ensure all URLs are real, working resources
            - Keep skill names concise and professional
            
            Resume: {resume_text}
            """
            skills_text = run_ai_with_fallback(skills_prompt, json_mode=True)
            skills_data = parse_json_safely(skills_text) or {"raw": skills_text}
            result["skills"] = validate_skills_structure(skills_data)
        else:
            if not job_description:
                return jsonify({"error": "job_description is required for resume_and_jd mode"}), 400

            # 3) Cover letter
            cover_prompt = (
                "You are an expert career assistant. Generate a tailored, professional cover letter "
                "of 250-350 words using the following resume and job description. Use a clear structure: "
                "greeting, 2-3 achievement-focused paragraphs, and a closing.\n\n"
                f"Resume: {resume_text}\n\nJob Description: {job_description}"
            )
            result["cover_letter"] = run_ai_with_fallback(cover_prompt, json_mode=False) or ""

            # 4) Tailored resume
            tailored_prompt = (
                "You are an expert resume writer. Rewrite the user's resume to align strongly with the job description, "
                "without fabricating experience. Keep it ATS-friendly with clear sections (Summary, Skills, Experience, Education, Projects if present). "
                "Emphasize quantified achievements where possible and reflect JD keywords appropriately. Return in clean Markdown.\n\n"
                f"Resume: {resume_text}\n\nJob Description: {job_description}"
            )
            result["tailored_resume"] = run_ai_with_fallback(tailored_prompt, json_mode=False) or ""

            # 5) Resume suggestions with transparent scoring
            suggestions_prompt = f"""
            You are an ATS optimization assistant. 
            Compare the resume with the job description and output **valid JSON only** with the following keys:

            - "missing_keywords": an array of important skills or terms from the job description that are not present in the resume.
            - "quantified_achievements_suggestions": an array of suggestions to improve the resume by adding measurable outcomes (numbers, percentages, KPIs, timelines, etc.).
            - "formatting_suggestions": an array of suggestions to improve readability and ATS compatibility (consistent headings, bullet points, font usage, section ordering, etc.).

            Strictly follow these rules:
            - Do not include any explanation, markdown, or text outside of the JSON.
            - If no suggestions exist for a category, return an empty array [].
            - Keep suggestions short, clear, and resume-ready.

            Resume Text:
            {resume_text}

            Job Description:
            {job_description}
            """
            suggestions_text = run_ai_with_fallback(suggestions_prompt, json_mode=True)
            suggestions_data = parse_json_safely(suggestions_text) or {"raw": suggestions_text}
            
            # Calculate transparent match score
            match_score_breakdown = calculate_match_score(resume_text, job_description, extracted_data)
            suggestions_data["match_score"] = match_score_breakdown["total_score"]
            suggestions_data["score_breakdown"] = match_score_breakdown
            
            # Store original score for before/after comparison
            suggestions_data["original_score"] = match_score_breakdown["total_score"]
            suggestions_data["original_skills_score"] = match_score_breakdown["skills_score"]
            suggestions_data["original_experience_score"] = match_score_breakdown["experience_score"]
            
            result["resume_suggestions"] = suggestions_data

            # 6) Skills to learn (with JD): missing skills + learning paths
            skills_prompt = f"""
            You are a career matching expert. Compare the resume against the job description to identify missing skills and create detailed learning paths.
            
            Return **valid JSON only** with this exact structure:
            {{
                "missing_skills": ["skill1", "skill2", "skill3", "skill4", "skill5", "skill6"],
                "learning_paths": [
                    {{
                        "skill": "exact missing skill name",
                        "quick_start": "2-3 sentence practical starting point with specific steps",
                        "resources": ["https://official-docs.com", "https://tutorial-site.com", "https://practice-platform.com"]
                    }}
                ]
            }}
            
            Analysis Guidelines:
            - Identify 6 most critical missing skills from the job description
            - Prioritize skills mentioned multiple times or marked as "required"
            - Focus on technical skills, tools, and methodologies
            - Exclude soft skills unless specifically mentioned as requirements
            
            Learning Path Guidelines:
            - Provide 3-5 high-quality, working URLs per skill
            - Include official documentation, tutorials, and practice platforms
            - Make quick_start specific and actionable
            - Ensure resources are current and relevant
            - Match skill names exactly between missing_skills and learning_paths
            
            Resume: {resume_text}
            Job Description: {job_description}
            """
            skills_text = run_ai_with_fallback(skills_prompt, json_mode=True)
            skills_data = parse_json_safely(skills_text) or {"raw": skills_text}
            result["skills"] = validate_skills_structure(skills_data)

        return jsonify(result)
    except Exception as e:
        return jsonify({"error": f"Server error: {str(e)}"}), 500

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)