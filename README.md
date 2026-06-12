AI Code Mentor 🚀

An AI-powered code analysis, review, and generation platform that helps developers identify bugs, improve code quality, and receive intelligent coding suggestions in real time.

---

Overview

AI Code Mentor is a full-stack AI application designed to assist developers in writing better code. Users can submit code snippets in multiple programming languages and receive context-aware feedback, bug detection, optimization suggestions, explanations, and generated solutions powered by Large Language Models (LLMs).

The platform combines modern AI tooling with scalable backend architecture to provide a seamless developer experience through real-time streaming responses.

---

Features

Intelligent Code Review

- Detects bugs and logical issues
- Provides code quality recommendations
- Suggests performance improvements
- Explains code functionality

Multi-Language Support

Supports:

- Python
- Java
- JavaScript

AI-Powered Assistance

- Bug Detection
- Code Refactoring
- Code Generation
- Optimization Suggestions
- Best Practice Recommendations

Real-Time Streaming Responses

- Server-Sent Events (SSE)
- Token-by-token output generation
- Reduced response latency
- Interactive user experience

Developer Dashboard

- Interactive code editor
- Real-time AI suggestions
- Clean and responsive interface

---

Tech Stack

Backend

- FastAPI
- Python
- REST APIs
- Server-Sent Events (SSE)

Frontend

- React
- JavaScript

AI / LLM Layer

- LangChain
- Prompt Engineering
- Context-Aware Analysis

Database

- PostgreSQL

DevOps & Deployment

- Docker
- AWS EC2
- Nginx
- Git
- GitHub

---

System Architecture

+----------------------+
|      User Browser    |
|   (React Frontend)   |
+----------+-----------+
           |
           | HTTP Requests
           v
+----------------------+
|     FastAPI API      |
| Authentication       |
| Request Handling     |
| Business Logic       |
+----------+-----------+
           |
           |
           v
+----------------------+
|      LangChain       |
| Prompt Construction  |
| Context Management   |
| Code Analysis Layer  |
+----------+-----------+
           |
           |
           v
+----------------------+
|       LLM API        |
| Claude / Gemini /    |
| OpenAI Compatible    |
+----------+-----------+
           |
           | Streaming Response (SSE)
           v
+----------------------+
|     FastAPI SSE      |
| Streaming Endpoint   |
+----------+-----------+
           |
           |
           v
+----------------------+
|   React Frontend     |
| Real-Time Output UI  |
+----------------------+

           |
           |
           v

+----------------------+
|     PostgreSQL       |
| User Sessions        |
| Analysis Results     |
| Logs & Metadata      |
+----------------------+

---

Request Flow

1. User submits code through the React frontend.
2. FastAPI receives the request and validates input.
3. LangChain constructs a structured prompt based on the programming language and analysis requirements.
4. The request is forwarded to the LLM.
5. The model generates bug fixes, explanations, and recommendations.
6. Responses are streamed back using Server-Sent Events (SSE).
7. Results are displayed in real time on the frontend.
8. Analysis metadata and logs are stored in PostgreSQL.

---

Project Structure

AI-Code-Mentor/
│
├── backend/
│   ├── main.py
│   ├── routes/
│   ├── services/
│   ├── prompts/
│   └── database/
│
├── frontend/
│   ├── src/
│   ├── components/
│   ├── pages/
│   └── editor/
│
├── docker/
│
├── nginx/
│
├── docs/
│
├── docker-compose.yml
│
└── README.md

---

Key Learning Outcomes

Through this project, I gained hands-on experience in:

- Building production-style REST APIs
- Designing scalable backend systems
- Integrating LLMs into real applications
- LangChain workflows
- Real-time streaming using SSE
- Prompt engineering
- Debugging AI-generated outputs
- Docker containerization
- AWS deployment
- Database design using PostgreSQL
- Full-stack application development

---

Technical Challenges Solved

Streaming AI Responses

Implemented Server-Sent Events (SSE) to stream AI-generated content token-by-token rather than waiting for the complete response.

Multi-Language Code Analysis

Designed a processing pipeline capable of handling Python, Java, and JavaScript code inputs.

LLM Integration

Built a LangChain-powered orchestration layer to manage prompts, context, and model interactions.

Deployment & Infrastructure

Containerized the application using Docker and deployed it on AWS EC2 behind an Nginx reverse proxy.

---

Project Highlights

- Built an end-to-end AI developer tool
- Developed scalable FastAPI backend services
- Implemented real-time streaming responses
- Integrated LangChain for intelligent code analysis
- Containerized services using Docker
- Deployed on AWS EC2
- Designed modular backend architecture
- Built responsive React frontend

---

Future Improvements

- User Authentication
- GitHub Repository Integration
- Team Collaboration Features
- Chat History & Session Storage
- Support for Additional Languages
- Fine-Tuned Code Models
- Code Quality Scoring
- Multi-Agent AI Review System
- CI/CD Deployment Pipeline
- Usage Analytics Dashboard

---

Deployment

Clone Repository

git clone https://github.com/yourusername/AI-Code-Mentor.git
cd AI-Code-Mentor

Backend Setup

cd backend
pip install -r requirements.txt
uvicorn main:app --reload

Frontend Setup

cd frontend
npm install
npm run dev

Docker Deployment

docker-compose up --build

---

Author

Vaishnavi Sawant

Computer Science Engineer | AI & Computer Vision Enthusiast

GitHub:
https://github.com/vaishnavivisawant28-lab

LinkedIn:
https://www.linkedin.com/in/vaishnavi-sawant-a53213406

---

⭐ If you found this project useful, consider starring the repository.
