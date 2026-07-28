# eCTD GCC Platform

A modern, full-stack electronic Common Technical Document (eCTD) regional folder generation and verification engine complying with the Gulf Cooperation Council (GCC) regional Module 1 specification (version 1.5).

The application validates submission metadata, creates compliant folder structures, checks filenames, verifies PDF password-protection integrity, computes MD5 checksums, compiles the `gcc-regional.xml` metadata descriptor, validates it against regional DTD files, and packages everything into a downloadable ZIP submission archive.

---

## Features

- **Dynamic Folder Initialization**: Instantly initializes Module 1 regional folders (`1.0 Cover Letter`, `1.2 Application Form`, `1.6 Product Information`, etc.) based on GCC specifications.
- **Strict Naming Validations**: Enforces eCTD filename compliance (only lowercase letters, numbers, hyphens, and underscores; no spaces allowed; length limits).
- **PDF Security Scanner**: Scans PDF uploads to verify they are not password protected or encrypted (a strict requirement for health authorities like Saudi FDA or UAE MOHAP).
- **Automated XML Compiler**: Auto-generates standard-compliant `gcc-regional.xml` with dynamically populated envelope elements and nested file leaf nodes.
- **DTD Verification Engine**: Validates the output XML directly against regional DTD files (`gc-regional.dtd`, `gc-envelope.mod`, `gc-leaf.mod`) using `lxml`.
- **Live Terminal Logging**: Outputs detailed compile/validation logs to an animated web terminal.
- **One-Click Package Build**: Zips the entire sequence structure for direct download.

---

## Technology Stack

- **Backend**: Python 3.10+, FastAPI, Uvicorn, Pydantic, lxml (for DTD validation), pypdf (for PDF scans).
- **Frontend**: React 18, TypeScript, Vite, Axios, Lucide Icons.
- **Styling**: Vanilla CSS (Premium glassmorphic UI, responsive layouts, glowing indicators, retro terminal colors).

---

## Getting Started

### 1. Clone & Set Workspace

Navigate to `/Users/saif/.gemini/antigravity-ide/scratch/ectd-gcc-platform` which contains the source folders.

### 2. Run the Backend (FastAPI)

1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create a virtual environment and activate it:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the development server:
   ```bash
   python app/main.py
   ```
   *The API will be available at `http://localhost:8000` (docs at `http://localhost:8000/docs`).*

### 3. Run the Frontend (React + Vite)

1. Open a new terminal window and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Launch the React app locally:
   ```bash
   npm run dev
   ```
   *The application will launch on `http://localhost:3000` (Vite config proxies `/api` requests to port 8000).*

---

## Compliance Reference

The platform compiles regional XML trees aligning with the following elements:
- Root schema: `<gcc-regional dtd-version="1.5">`
- Envelope data tags: `<country>`, `<submission-type>`, `<applicant>`, `<product-name>`, `<active-substance>`, `<sequence>`, `<related-sequence>`
- Node elements: `<leaf ID="..." operation="new" checksum="..." checksum-type="md5" file-name="..." href="...">` containing `<title>` descriptions.
