Lumen — AI Resume Analyzer

Analyze your resume. Understand your strengths. Find your next opportunity.

Lumen is a full-stack AI-powered resume analyzer that helps job seekers evaluate their resumes, identify skill gaps, measure ATS compatibility, and discover relevant job opportunities.

🌐 Live Demo: https://lumen-coral-rho.vercel.app/

✨ Features
Resume Parsing: Upload PDF resumes and automatically extract relevant information.

ATS Scoring: Evaluate resumes using an Applicant Tracking System (ATS) scoring engine.

Skill Extraction: Identify technical skills, tools, and technologies mentioned in resumes.

Job Matching: Compare resume skills against a job description.

Skill Gap Analysis: Identify missing skills and areas for improvement.

AI-Powered Suggestions: Generate actionable recommendations to improve resume quality.

Job Recommendations: Discover relevant job opportunities based on extracted skills.

User Authentication: Secure registration and login.

Demo Account: Explore the application without creating an account.

Cloud Storage: Store uploaded PDF resumes using Cloudflare R2.

🛠️ Tech Stack
Layer               Technologies

Frontend	        Next.js 15, React 19, TypeScript

Backend             FastAPI, Python

Database	        PostgreSQL, Neon

ORM	                Prisma

AI Integration	    OpenAI API

Authentication	    NextAuth.js

File Storage	    Cloudflare R2

Frontend Hosting	Vercel

Backend Hosting	    Render

🏗️ Architecture

Lumen uses a distributed architecture with separate frontend, AI backend, database, and file storage services.

Application flow:

Users interact with the Next.js frontend.

Next.js handles authentication and application APIs.

Prisma communicates with the hosted Neon PostgreSQL database.

Uploaded PDF resumes are stored in Cloudflare R2.

The FastAPI service extracts resume information and performs analysis.

AI-powered recommendations are generated using OpenAI when configured.

🚀 Live Application

Visit Lumen:

https://lumen-coral-rho.vercel.app/

You can explore the application using the Continue as Demo User option on the sign-in page.

💻 Local Development

Prerequisites

Node.js

Python 3.12+

PostgreSQL (or a Neon PostgreSQL database)

npm

Installation

Clone the repository:

bash

git clone YOUR_GITHUB_REPOSITORY_URL

cd resume-analyzer


Install dependencies:

bash
npm install


Install Python dependencies:

bash
cd ai-service
pip install -r requirements.txt
cd ..


Configure environment variables using .env.example.

Make sure your database connection, authentication settings, AI service configuration, and storage credentials are configured.

Generate the Prisma client:

bash
npx prisma generate


Apply database migrations:

bash
npx prisma migrate deploy


Start the application:

bash
npm run dev


The frontend will be available at:

http://localhost:3000

🔐 Security

Environment variables are used for sensitive configuration.

Authentication protects user-specific resources.

Resume access is restricted to the authenticated owner.

Demo account mutations are restricted.

Uploaded files are stored separately from the application filesystem.

🎯 Project Goals

Lumen was built to demonstrate practical full-stack development skills, including:

Building modern applications with Next.js and TypeScript.

Developing REST APIs using FastAPI.

Integrating AI-powered functionality.

Designing relational database schemas with Prisma

Implementing authentication and authorization.

Working with cloud object storage.

Deploying distributed applications using cloud platforms.

👨‍💻 Author
Developed as a full-stack portfolio project.

Lumen — Making resume improvement smarter.
