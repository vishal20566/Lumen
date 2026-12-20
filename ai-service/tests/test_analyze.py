import pytest
from app.analyze import extract_skills, ats_score, match_job, recommend_jobs

def test_extract_skills_standard_and_special_symbols():
    sample_text = """
    John Doe - Senior Software Engineer
    Email: john@example.com | Phone: (555) 019-2834 | LinkedIn: linkedin.com/in/johndoe
    
    Summary:
    Passionate developer with expertise in C++, C#, .NET, Node.js, React, CI/CD, UI/UX, JS/TS, Python, and Docker.
    
    Experience:
    Software Engineer at Tech Corp. Built microservices with Go and PostgreSQL.
    Created automated pipelines using GitHub Actions and Kubernetes.
    """
    
    skills = extract_skills(sample_text)
    
    # Assert special character skills are correctly extracted
    assert "c++" in skills
    assert "c#" in skills
    assert ".net" in skills
    assert "node.js" in skills
    assert "react" in skills
    assert "ci/cd" in skills
    assert "ui/ux" in skills
    assert "javascript" in skills
    assert "typescript" in skills
    assert "python" in skills
    assert "docker" in skills
    assert "go" in skills
    assert "postgresql" in skills

def test_ats_score_calculation():
    sample_text = """
    Jane Smith
    jane.smith@email.com | +1 555-321-9876 | linkedin.com/in/janesmith
    
    Experience
    Senior Frontend Developer at Acme Inc (2020 - Present)
    - Developed responsive web applications using React, TypeScript, and Tailwind CSS.
    - Optimized web performance reducing LCP by 45%.
    - Integrated GraphQL APIs and implemented unit testing with Jest.
    
    Education
    B.S. Computer Science, State University
    
    Skills
    React, TypeScript, JavaScript, HTML, CSS, Tailwind CSS, Jest, GraphQL, Git
    """
    
    skills = extract_skills(sample_text)
    ats = ats_score(sample_text, skills, job_description="Looking for React, TypeScript, Jest, GraphQL developer.")
    
    assert ats["has_email"] is True
    assert ats["has_phone"] is True
    assert ats["has_linkedin"] is True
    assert "experience" in ats["sections"]
    assert "education" in ats["sections"]
    assert "skills" in ats["sections"]
    assert ats["score"] > 70

def test_job_match():
    skills = ["react", "typescript", "node.js", "docker"]
    jd = "Requires React, TypeScript, Node.js, Docker, Kubernetes, AWS."
    
    match = match_job(skills, jd)
    assert match["matched_skills"] == ["docker", "node.js", "react", "typescript"]
    assert "kubernetes" in match["missing_skills"]
    assert "aws" in match["missing_skills"]
    assert 0 < match["score"] < 100

def test_recommend_jobs():
    skills = ["python", "fastapi", "postgresql", "docker"]
    recommendations = recommend_jobs(skills, limit=3)
    assert len(recommendations) > 0
    top = recommendations[0]
    assert "title" in top
    assert top["match_score"] >= 0
