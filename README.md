# College Club Management System (CMS)

An AI-supported, premium glassmorphic web application for colleges to manage clubs, schedule events, upload official letters, track attendance, and generate automated event documentation using Gemini AI.

---

## Tech Stack
* **Frontend**: ReactJS (TypeScript, Vite, Vanilla CSS with custom layout utilities)
* **Backend**: FastAPI
* **Database**: PostgreSQL (SQLAlchemy ORM)
* **Authentication**: JSON Web Tokens (JWT) & Role-Based Access Control
* **AI Service**: Google Gemini API (`gemini-2.5-flash`)

---

## Project Structure
```text
CMS/
├── backend/            # FastAPI application
│   ├── api/            # API routers (auth, clubs, events, venues, AI)
│   ├── core/           # Config and Security settings
│   ├── db/             # Database connection and models
│   ├── services/       # File Upload Management
│   ├── .env            # Environment configuration (ignored by git)
│   ├── requirements.txt
│   ├── seed_user.py    # Database initial seeder script
│   └── update_db.py    # Schema migration script
├── frontend/           # React SPA (Vite + TypeScript)
│   ├── src/
│   │   ├── components/ # Sidebar, Layout
│   │   ├── pages/      # Login, Dashboard, EventDetail, Admin Panels
│   │   ├── services/   # Axios API configurations
│   │   └── index.css   # Glassmorphic layout styles
│   └── package.json
└── README.md
```

---

## Installation & Setup

### Prerequisites
* Python 3.10+ installed
* Node.js (v18+) installed
* PostgreSQL server running locally or externally

### 1. Database & Backend Configuration

1. Navigte to the `backend` folder:
   ```bash
   cd backend
   ```

2. Create a virtual environment and install dependencies:
   ```bash
   # Create venv in the root (recommended based on gitignore)
   python -m venv ../venv
   
   # Activate virtual environment
   # On Windows (PowerShell):
   ..\venv\Scripts\Activate.ps1
   # On macOS/Linux:
   source ../venv/bin/activate

   # Install requirements
   pip install -r requirements.txt
   ```

3. Create a `.env` file in the `backend/` directory:
   ```env
   DATABASE_URL="postgresql://postgres:<your_password>@localhost:5432/<your_database_name>"
   SECRET_KEY="your-randomly-generated-secret-key"
   GEMINI_API_KEY="AIzaSyYourGeminiApiKeyHere"
   ```

4. Run the database migration script to generate all schema tables:
   ```bash
   python update_db.py
   ```

5. Seed the database with default users and a club:
   ```bash
   python seed_user.py
   ```

6. Start the FastAPI backend server:
   ```bash
   uvicorn main:app --reload
   ```
   The backend will be running at `http://localhost:8000`.

---

### 2. Frontend Configuration

1. Navigate to the `frontend` folder:
   ```bash
   cd ../frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the local Vite development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your web browser.

---

## Seeder Credentials

Once you have run `python seed_user.py`, you can log in using either of the following accounts:

### 1. Admin Account
* **Username**: `admin`
* **Password**: `admin123`
* **Features**: Access to full club creation, user assignments, venue scheduling, and global dashboard metrics.

### 2. Club Member Account (NSS Club)
* **Username**: `nss_member`
* **Password**: `nss123`
* **Features**: Event scheduling, document uploads, and Gemini AI auto-generations (cached locally to database).
