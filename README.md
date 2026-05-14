# CityFix

CityFix is a comprehensive full-stack waste complaint and reward management system designed to empower citizens to report urban waste issues while enabling administrators to efficiently manage and resolve these complaints. Developed as an academic web application, the platform integrates role-based access control, real-time complaint tracking, a reward points system, media uploads, and PDF reporting capabilities.

## Features

### Citizen Portal
- Submit waste complaints with location details and photographic evidence.
- Track the real-time status of submitted complaints.
- View personal complaint history and download detailed PDF reports.
- Earn system-managed reward points for successfully resolved complaints.
- Manage premium subscription plans.

### Administrator Dashboard
- Access a centralized dashboard to view all citizen submissions.
- Assign complaints to appropriate municipal teams or associated NGOs.
- Update and manage complaint statuses (Pending, In-Progress, Resolved).
- Monitor reward point distribution and overall system statistics.

### Core System Capabilities
- Secure role-based authorization and authentication via Firebase.
- Cloud-based image storage and optimization utilizing Cloudinary.
- Automated email notifications through Nodemailer.
- Client-side PDF report generation using jsPDF.

## Technology Stack

**Frontend Framework & Libraries:**
- Next.js 14 (App Router)
- React
- TypeScript
- Tailwind CSS
- Axios
- jsPDF & AutoTable

**Backend Platform & Services:**
- Node.js
- Express.js
- Firebase (Authentication & Firestore)
- Cloudinary (Media Storage)
- Nodemailer (Email Service)

## Repository Structure

```text
CityFix/
├── frontend/             # Next.js client application
│   ├── public/           # Static assets
│   └── src/              # Source code, components, app router, and context
└── backend/              # Express.js API server
    └── src/
        ├── config/       # Service configurations
        ├── middleware/   # Custom Express middlewares (e.g., auth)
        ├── routes/       # API endpoints definition
        └── server.js     # Application entry point
```

## Installation and Setup

### Prerequisites
- Node.js (v18 or higher recommended)
- npm package manager
- Firebase project credentials
- Cloudinary account credentials

### 1. Clone the Repository

Clone the project to your local machine:

```bash
git clone https://github.com/Krish7377/CityFix.git
cd CityFix
```

### 2. Backend Environment Setup

Navigate to the backend directory and install dependencies:

```bash
cd backend
npm install
```

Create the environment configuration file:

```bash
cp .env.example .env
```

Populate the `.env` file with your credentials:

```env
PORT=5000
FRONTEND_URL=http://localhost:3000
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
GMAIL_USER=youremail@gmail.com
GMAIL_APP_PASSWORD=your_app_password
```

**Firebase Service Account Setup:**
- Download Firebase service account credentials from [Firebase Console](https://console.firebase.google.com/) → Project Settings → Service Accounts
- Generate a new private key and save it as `backend/firebase-service-account.json`
- This file is automatically .gitignored and NOT committed to version control

Start the backend development server:

```bash
npm run dev
```

The API will be available at: http://localhost:5000

### 3. Frontend Environment Setup

Open a new terminal, navigate to the frontend directory, and install dependencies:

```bash
cd frontend
npm install
```

Create the local environment file:

```bash
cp .env.example .env.local
```

Populate the `.env.local` file with your Firebase credentials and API URL:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

**Get Firebase credentials from:**
- [Firebase Console](https://console.firebase.google.com/) → Project Settings → Your apps → Web app configuration

Start the frontend development server:

```bash
npm run dev
```

The application interface will be available at: http://localhost:3000

## API Reference

### Complaints
- GET /api/complaints - Fetch all complaints (Admin)
- GET /api/complaints?email= - Fetch complaints submitted by a specific user
- POST /api/complaints - Submit a new waste complaint
- PATCH /api/complaints/:id - Update the status of an existing complaint
- DELETE /api/complaints/:id - Remove a complaint

### Rewards & Statistics
- GET /api/rewards - Retrieve reward entries and transaction history
- GET /api/stats - Fetch aggregate dashboard statistics for administrators

### Subscriptions
- GET /api/subscription - Retrieve user subscription status
- POST /api/subscription/upgrade - Upgrade user subscription tier
- POST /api/subscription/downgrade - Downgrade user subscription tier

## Security Measures

All sensitive configuration data, including Firebase service accounts and API keys, must be managed securely and are explicitly excluded from version control via .gitignore. Developers are responsible for provisioning their own credentials for separate environments to prevent exposure.

## Academic Context and Licensing

CityFix was developed as a B.Sc IT academic project. It demonstrates full-stack software development principles, RESTful API architecture, role-based conceptual integration, cloud infrastructure usage, and modern frontend state management.

This project is intended strictly for academic, educational, and demonstrative purposes.
