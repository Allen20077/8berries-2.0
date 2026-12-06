# 🍃 8Berries 2.0
### Your AI-Powered Development Workspace

<p align="center">
  <strong>One workspace. Multiple possibilities.</strong>
</p>

<p align="center">
  An intelligent development environment combining AI conversations, specialized agents, project organization, workflow management and developer productivity tools.
</p>
## 🚀 Overview

**8Berries 2.0** is an AI-powered development workspace designed to bring intelligent assistance and software development productivity into one unified environment.

Instead of switching between multiple applications, developers can use a centralized workspace for AI-powered conversations, project organization, agent management, prompt experimentation and development workflows.

Built using React, Vite, Python, FastAPI and Google's Gemini API, the platform aims to provide a modular foundation for building, managing and extending AI-powered development tools.

## ✨ Core Features

### 🤖 AI Assistant
- AI-powered conversational interface.
- Google Gemini integration.
- Dedicated chat workspace.
- Model selection architecture.
- Conversational productivity support.

### 🧠 AI Agent Workspace
- Specialized agent directory.
- Agent creation interface.
- Role-based agent concepts.
- Dedicated agent workspace navigation.
- Foundation for multi-agent workflows.

### 📁 Project Management
- Create and organize projects.
- Dedicated project workspace.
- Project file organization.
- Project discovery and navigation.
- Project management interface.

### ⚡ Productivity & Workspace Tools

| Module | Purpose |
|---|---|
| Prompt Studio | Create and organize AI prompts |
| Workflow Lab | Design multi-step AI workflows |
| Model Playground | Experiment with available AI models |
| Analytics | View workspace statistics |
| Developer Console | Development diagnostics interface |
| Activity Center | Review workspace activity |
| Scheduled Tasks | Manage scheduled activities |
| Library | Organize resources |
| Integrations | Manage connected services |

### 🎨 Customizable Interface
- Dark-themed interface.
- Teal visual identity.
- Expandable sidebar navigation.
- Centralized settings dashboard.
- Appearance and personalization options.
- Responsive layout foundations.

---

## 🛠️ Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React | Component-based user interface |
| Vite | Frontend development and build tooling |
| JavaScript | Application logic |
| CSS3 | Interface styling and animations |

### Backend

| Technology | Purpose |
|---|---|
| Python | Backend development |
| FastAPI | API framework |
| Uvicorn | ASGI development server |

### AI Integration

| Technology | Purpose |
|---|---|
| Google Gemini API | AI model integration |

### Architecture

```text
                   8BERRIES 2.0
                         |
             +-----------+-----------+
             |                       |
          FRONTEND                BACKEND
             |                       |
       React + Vite              FastAPI
             |                       |
       User Interface          API Endpoints
             |                       |
             +----------+------------+
                        |
                  AI SERVICE
                        |
                 Google Gemini
                        |
                 AI Responses
```

---

## 📂 Project Structure

```text
8berries-2.0/
│
├── frontend/
│   ├── public/
│   │   └── 8berries-logo.png
│   │
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── ...
│   │
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── agent.py
│   │   ├── config.py
│   │   ├── schemas.py
│   │   ├── library.py
│   │   ├── feature_routes.py
│   │   └── ...
│   │
│   ├── requirements.txt
│   └── .env
│
├── .gitignore
└── README.md
```

*The structure above represents the main project organization; individual files may differ between versions.*

---

## ⚙️ Installation & Setup

### Prerequisites

Install the following before running the project:

- Python 3.10 or newer.
- Node.js and npm.
- Git.
- Google Gemini API credentials.

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/8berries-2.0.git

cd 8berries-2.0
```

### 2. Configure the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.venv\Scripts\activate
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

Configure your environment variables using the variable names expected by `backend/app/config.py`.

Example:

```env
GEMINI_API_KEY=your_gemini_api_key
```

**Security:** Never commit your `.env` file or expose API credentials in frontend code.

### 3. Start the Backend

From the backend directory:

```bash
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend address:

```text
http://127.0.0.1:8000
```

FastAPI documentation:

```text
http://127.0.0.1:8000/docs
```

### 4. Configure the Frontend

Open a separate terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend address:

```text
http://localhost:5173
```

---

## 🔐 Environment Variables

Keep all sensitive configuration in the backend environment.

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | Google Gemini API credential |

Additional environment variables should be documented as they are added to the application.

Do not publish actual credentials in this README.

---

## 🧩 Development Philosophy

8Berries 2.0 is designed around a modular architecture.

Its development direction focuses on:

- Separation of frontend and backend responsibilities.
- Modular API integrations.
- Extensible AI agent architecture.
- Reusable interface components.
- Centralized workspace management.
- Secure API credential handling.
- Future support for additional AI capabilities.

---

## 🗺️ Development Roadmap

The following roadmap represents planned development goals, not a claim that every feature is already implemented.

- [x] Initial React and Vite frontend.
- [x] FastAPI backend foundation.
- [x] Gemini API integration foundation.
- [x] Chat workspace interface.
- [x] Project management interface.
- [x] Settings dashboard.
- [x] Expanded sidebar navigation.
- [ ] Persistent user accounts and authentication.
- [ ] Persistent project and conversation storage.
- [ ] Fully functional specialized AI agents.
- [ ] Agent-to-agent collaboration.
- [ ] Visual workflow builder.
- [ ] Advanced prompt management.
- [ ] Model comparison and evaluation.
- [ ] Comprehensive analytics.
- [ ] Production deployment and monitoring.
- [ ] Mobile application.

---

## 🔒 Security

Security is an important part of the development process.

Recommended practices:

- Keep API keys on the backend.
- Store credentials in environment variables.
- Exclude `.env` files from Git.
- Validate incoming API requests.
- Apply authentication and authorization before exposing private resources.
- Avoid logging sensitive credentials.
- Configure production CORS restrictions.

---

## 🤝 Contributing

Contributions, feature suggestions and technical improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Test your implementation.
5. Submit a pull request with a clear description.

Example:

```bash
git checkout -b feature/new-feature

git add .

git commit -m "Add new feature"

git push origin feature/new-feature
```

---

## 📌 Project Status

**8Berries 2.0 is an actively developing project.**

The current architecture provides a foundation for an integrated AI development workspace. Some modules are interface foundations and require additional backend integration, persistence, testing and production hardening.

---

## 👨‍💻 Author

**Allen Joseph**

AI Development | Data Science | Software Engineering

GitHub: [@Allen20077](https://github.com/Allen20077)

---

## 📜 License

A license has not yet been specified. All rights and permissions remain with the repository owner until a license is added.

---

<p align="center">
  <strong>8Berries 2.0</strong>
  <br/>
  Building a smarter development workspace.
  <br/><br/>
  Made with ☕ and code.
</p>
