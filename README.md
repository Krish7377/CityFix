# CityFix

CityFix is a full-stack civic complaint and reward management platform built with Next.js, Express.js, Firebase, and Cloudinary.

The platform allows citizens to report urban waste issues, upload complaint images, track complaint progress, and earn reward points for resolved complaints. Administrators can manage complaints, update statuses, monitor platform statistics, and oversee complaint workflows through a centralized dashboard.

This project was developed as a portfolio-grade academic engineering project focused on full-stack architecture, authentication systems, middleware-based authorization, and cloud service integration.

---

## Features

### Citizen Features

- Submit waste complaints with image uploads
- Track complaint status in real time
- View complaint history
- Earn reward points for resolved complaints
- Generate downloadable PDF reports
- Firebase-authenticated accounts

### Admin Features

- Centralized complaint management dashboard
- Update complaint statuses
- Assign complaints to NGOs/teams
- Monitor platform statistics
- Manage reward distribution

### Core Infrastructure

- Firebase Authentication
- Firestore database integration
- Role-based access control
- Cloudinary image hosting
- Nodemailer email notifications
- Rate-limited APIs
- Protected backend routes

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, React, TypeScript, Tailwind CSS |
| Backend | Node.js, Express.js |
| Authentication | Firebase Authentication |
| Database | Firebase Firestore |
| Image Storage | Cloudinary |
| Email Service | Nodemailer |
| PDF Generation | jsPDF |

---

# Quick Start

## 1. Clone the Repository

```bash
git clone https://github.com/Krish7377/CityFix.git
cd CityFix
```

---

## 2. Install Dependencies

Install root dependencies:

```bash
npm install
```

Install backend dependencies:

```bash
cd backend
npm install
```

Install frontend dependencies:

```bash
cd ../frontend
npm install
```

---

## 3. Configure Environment Variables

### Backend Environment

Create a `.env` file inside the `backend` directory:

```bash
cd ../backend
cp .env.example .env
```

Add the following values:

```env
PORT=5000

FRONTEND_URL=http://localhost:3000

EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_app_password

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

---

### Frontend Environment

Create a `.env.local` file inside the `frontend` directory:

```bash
cd ../frontend
cp .env.example .env.local
```

Add the following values:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api

NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

---

# Firebase Setup

## Frontend Firebase Configuration

1. Open Firebase Console
2. Go to:
   - Project Settings
   - Your Apps
   - Web App

3. Copy the following values:
   - API Key
   - Auth Domain
   - Project ID
   - App ID

4. Paste them into:

```text
frontend/.env.local
```

---

## Firebase Service Account Setup

The backend uses Firebase Admin SDK for token verification and Firestore access.

### Generate a Service Account

1. Open Firebase Console
2. Go to:
   - Project Settings
   - Service Accounts

3. Click:
   - Generate New Private Key

4. Download the JSON file

5. Rename the file to:

```text
firebase-service-account.json
```

6. Place it inside:

```text
backend/firebase-service-account.json
```

Important:
- This file is automatically ignored by git
- Never commit this file publicly

---

# Running the Application

From the project root:

```bash
npm run dev
```

Application URLs:

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:5000 |

---

# Repository Structure

```text
CityFix/
├── backend/
│   ├── src/
│   │   ├── config/          # Firebase & Cloudinary configuration
│   │   ├── middleware/      # Authentication & authorization middleware
│   │   ├── routes/          # API route handlers
│   │   ├── services/        # Email service logic
│   │   └── server.js        # Express entry point
│   │
│   ├── .env
│   └── firebase-service-account.json
│
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js App Router pages
│   │   ├── components/      # Reusable UI components
│   │   ├── contexts/        # Global authentication context
│   │   ├── lib/             # Firebase client initialization
│   │   ├── services/        # API communication layer
│   │   └── types/           # Shared TypeScript definitions
│   │
│   └── .env.local
│
├── README.md
├── package.json
└── package-lock.json
```

---

# Architecture Overview

## Frontend

The frontend is built using Next.js 14 with the App Router architecture.

Responsibilities include:
- Authentication state management
- Dashboard rendering
- Complaint submission workflows
- Admin interface rendering
- API communication

---

## Backend

The Express.js backend acts as the secure application layer.

Responsibilities include:
- Firebase token verification
- Role-based authorization
- Complaint CRUD operations
- Reward management
- Email notification handling
- Request rate limiting

---

## Firebase

Firebase provides:
- Authentication
- Firestore database
- User role storage
- Security rules enforcement

---

## Cloudinary

Cloudinary handles:
- Image uploads
- Media hosting
- Asset delivery

---

## Nodemailer

Nodemailer powers:
- Complaint notification emails
- Administrative communication workflows

---

# API Overview

## Complaints

| Method | Route | Description |
|---|---|---|
| GET | `/api/complaints` | Fetch complaints |
| POST | `/api/complaints` | Create complaint |
| PATCH | `/api/complaints/:id` | Update complaint status |
| DELETE | `/api/complaints/:id` | Delete complaint |

---

## Rewards

| Method | Route | Description |
|---|---|---|
| GET | `/api/rewards` | Fetch user rewards |

---

## Statistics

| Method | Route | Description |
|---|---|---|
| GET | `/api/stats` | Fetch platform statistics |

---

# Security Notes

CityFix includes multiple backend and infrastructure-level security measures.

Implemented protections include:
- Firebase-authenticated API access
- Role-based route protection
- Firestore security rules
- Environment variable isolation
- Rate-limited API endpoints
- Upload MIME validation
- Gitignored secret files
- Middleware-based authorization enforcement

Important security guidelines:
- Never commit `.env` files
- Never commit `.env.local`
- Never commit `firebase-service-account.json`
- Rotate credentials immediately if exposed

---

# Troubleshooting

## Firebase Permission Errors

Verify:
- Firebase Authentication is enabled
- Firestore rules are deployed correctly
- Firebase credentials are valid

---

## Missing Firebase Service Account

Ensure this file exists:

```text
backend/firebase-service-account.json
```

Without it:
- Backend authentication will fail
- Firestore admin access will fail

---

## Cloudinary Upload Issues

Verify:
- Cloudinary credentials are correct
- `.env` values are loaded properly
- Cloudinary account is active

---

## Port Conflicts

Default ports:

| Service | Port |
|---|---|
| Frontend | 3000 |
| Backend | 5000 |

If ports are already in use:
- stop conflicting processes
- or change the configured ports

---

## Missing Dependencies

Reinstall dependencies:

```bash
npm install
```

inside:
- root
- backend
- frontend

---

# Academic Context

CityFix was developed as a B.Sc IT academic engineering project focused on:
- Full-stack architecture
- Secure backend APIs
- Firebase integration
- Middleware-based authorization
- Cloud infrastructure usage
- Scalable project structure

This repository is intended for:
- Educational purposes
- Portfolio demonstration
- Engineering showcase
- Technical learning
