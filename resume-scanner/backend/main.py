from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pypdf import PdfReader
from openai import OpenAI
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api_key = os.getenv("GROQ_API_KEY")
if not api_key:
    raise RuntimeError("GROQ_API_KEY is not set in the .env file.")

client = OpenAI(
    api_key=api_key,
    base_url="https://api.groq.com/openai/v1" 
)

def extract_text_from_pdf(file_bytes):
    try:
        reader = PdfReader(file_bytes)
        text = ""
        for page in reader.pages:
            if page.extract_text():
                text += page.extract_text() + "\n"
        return text
    except Exception as e:
        raise HTTPException(status_code=400, detail="Could not read PDF file.")

@app.post("/api/analyze-resume")
async def analyze_resume(
    resume: UploadFile = File(...), 
    job_description: str = Form(...),
    industry: str = Form(...) 
):
    resume_text = extract_text_from_pdf(resume.file)
    
    # Advanced Industry Logic
    guidance_map = {
        "software-eng": "Focus on system design, DS/Algo, and backend/frontend logic.",
        "data-science": "Focus on Machine Learning, Statistics, and Data Visualization.",
        "web-dev": "Focus on MERN stack, APIs, and responsive design.",
        "ies-govt": "Focus on formal technical depth and academic certifications.",
        "cricket-analytics": "Focus on sports data, Python stats, and match insights."
    }
    industry_guidance = guidance_map.get(industry, "Analyze based on sector standards.")

    prompt = f"""
    Analyze this Resume against the Job Description for the {industry} sector. {industry_guidance}
    
    JD: {job_description}
    Resume: {resume_text}
    
    Output STRICTLY in JSON:
    {{
        "match_percentage": 75,
        "missing_keywords": ["KeywordA", "KeywordB"],
        "strengths": ["StrengthA", "StrengthB"],
        "improvement_suggestions": ["TipA"],
        "skills_gap": [
            {{"skill": "Skill1", "candidate_score": 6, "required_score": 9}},
            {{"skill": "Skill2", "candidate_score": 4, "required_score": 8}},
            {{"skill": "Skill3", "candidate_score": 7, "required_score": 10}},
            {{"skill": "Skill4", "candidate_score": 5, "required_score": 9}},
            {{"skill": "Skill5", "candidate_score": 8, "required_score": 7}}
        ]
    }}
    """
    try:
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            response_format={ "type": "json_object" }, 
            messages=[{"role": "user", "content": prompt}]
        )
        return {"data": response.choices[0].message.content}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/generate-cover-letter")
async def generate_cover_letter(resume: UploadFile = File(...), job_description: str = Form(...), industry: str = Form(...)):
    resume_text = extract_text_from_pdf(resume.file)
    prompt = f"Write a professional 3-paragraph cover letter for a {industry} role. JD: {job_description}. Resume: {resume_text}."
    try:
        response = client.chat.completions.create(model="llama-3.1-8b-instant", messages=[{"role": "user", "content": prompt}])
        return {"cover_letter": response.choices[0].message.content}
    except Exception as e:
        raise HTTPException(status_code=500, detail="Letter failed.")

@app.post("/api/optimize-linkedin")
async def optimize_linkedin(resume: UploadFile = File(...), job_description: str = Form(...), industry: str = Form(...)):
    resume_text = extract_text_from_pdf(resume.file)
    prompt = f"Write a high-impact LinkedIn 'About' section for a {industry} role based on this Resume: {resume_text} and JD: {job_description}. Use bullet points and a professional tone."
    try:
        response = client.chat.completions.create(model="llama-3.1-8b-instant", messages=[{"role": "user", "content": prompt}])
        return {"linkedin_summary": response.choices[0].message.content}
    except Exception as e:
        raise HTTPException(status_code=500, detail="LinkedIn optimization failed.")