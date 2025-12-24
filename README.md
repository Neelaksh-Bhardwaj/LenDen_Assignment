# Secure Identity Hub

A full-stack secure identity management system for storing and managing sensitive identity information (Aadhaar numbers) with AES-256 encryption, JWT authentication, and persistent database storage.

## 🎯 Project Overview

This application provides a secure platform for users to store their identity data with military-grade encryption. Built with React, TypeScript, Express.js, and SQLite, it demonstrates best practices for handling sensitive personal information.

**Key Capabilities:**
- User registration and authentication with JWT tokens
- AES-256 encryption for Aadhaar numbers before database storage
- Secure profile management with full CRUD operations
- Persistent SQLite database with normalized schema
- Modern, responsive UI with React and Tailwind CSS

## 🏗️ Architecture

**Frontend:** React 18 + TypeScript + Vite  
**Backend:** Express.js + Node.js  
**Database:** SQLite with auto-initialization  
**Security:** AES-256-CBC encryption, bcrypt password hashing, JWT authentication

## 🚀 Quick Start

### Prerequisites
- Node.js v18 or higher
- npm or yarn

### 1. Install Dependencies

**Frontend:**
```bash
npm install
```

**Backend:**
```bash
cd backend
npm install
cd ..
```

### 2. Start the Application

**Terminal 1 - Backend (required):**
```bash
cd backend
node server.js
```
Backend runs on `http://localhost:3000`

**Terminal 2 - Frontend:**
```bash
npm run dev
```
Frontend runs on `http://localhost:5173`

### 3. Access the Application

Open `http://localhost:5173` in your browser and register a new account.

## 📁 Project Structure

```
secure-identity-hub/
├── backend/
│   ├── server.js              # Express server & API endpoints
│   ├── database.js            # SQLite database operations
│   ├── utils/
│   │   ├── crypto.js          # AES-256 encryption utilities
│   │   └── auth.js            # JWT authentication middleware
│   ├── package.json           # Backend dependencies
│   └── secure-identity.db     # SQLite database (auto-created)
├── src/
│   ├── components/            # React UI components
│   ├── contexts/              # React context providers
│   ├── lib/                   # Utilities and configurations
│   ├── pages/                 # Page components
│   └── main.tsx               # Application entry point
├── package.json               # Frontend dependencies
└── README.md
```

## 🔧 Tech Stack

### Frontend
- **React 18** - UI library with hooks
- **TypeScript** - Type safety
- **Vite** - Fast build tool
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - Component library
- **React Router** - Client-side routing
- **React Hook Form + Zod** - Form validation
- **React Query** - Server state management

### Backend
- **Express.js** - Web framework
- **SQLite3** - Embedded database
- **bcrypt** - Password hashing
- **jsonwebtoken** - JWT authentication
- **Node.js crypto** - AES-256 encryption

### Development
- **ESLint** - Code linting
- **PostCSS** - CSS processing
- **Autoprefixer** - CSS vendor prefixes

## 🔐 Security Features

- **AES-256 Encryption:** Aadhaar numbers encrypted with random IVs before storage
- **Password Hashing:** bcrypt with 10 salt rounds
- **JWT Authentication:** Secure token-based auth with 24-hour expiration
- **SQL Injection Protection:** Parameterized queries throughout
- **CORS Enabled:** For secure frontend-backend communication
- **Foreign Key Constraints:** Data integrity at database level

## 📡 API Endpoints

Base URL: `http://localhost:3000`

### Authentication (Public)
```
POST /api/auth/register
POST /api/auth/login
```

### Encryption (Auth Required)
```
POST /api/encrypt-aadhaar
POST /api/decrypt-aadhaar
POST /api/validate-token
```

### Profile Management (Auth Required)
```
GET  /api/profile
POST /api/profile
PUT  /api/profile
```

### Example Usage

**Register:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"secure123","fullName":"John Doe"}'
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"secure123"}'
```

**Get Profile (with token):**
```bash
curl -X GET http://localhost:3000/api/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

See [backend/README.md](backend/README.md) for complete API documentation.

## 🗄️ Database Schema

**users** table:
| Column        | Type    | Constraints          |
|---------------|---------|----------------------|
| id            | INTEGER | PRIMARY KEY          |
| email         | TEXT    | UNIQUE, NOT NULL     |
| password_hash | TEXT    | NOT NULL             |
| full_name     | TEXT    | NOT NULL             |
| created_at    | DATETIME| DEFAULT CURRENT_TIMESTAMP |

**profiles** table:
| Column             | Type    | Constraints                |
|--------------------|---------|----------------------------|
| id                 | INTEGER | PRIMARY KEY                |
| user_id            | INTEGER | UNIQUE, FK → users(id)     |
| full_name          | TEXT    | NOT NULL                   |
| email              | TEXT    | NOT NULL                   |
| phone              | TEXT    |                            |
| date_of_birth      | TEXT    |                            |
| address            | TEXT    |                            |
| encrypted_aadhaar  | TEXT    | AES-256 encrypted          |
| created_at         | DATETIME| DEFAULT CURRENT_TIMESTAMP  |
| updated_at         | DATETIME| DEFAULT CURRENT_TIMESTAMP  |

Database file: `backend/secure-identity.db` (auto-created)## 🔨 Development

### Available Commands

**Frontend:**
```bash
npm run dev         # Start development server
npm run build       # Build for production
npm run preview     # Preview production build
npm run lint        # Run ESLint
```

**Backend:**
```bash
cd backend
node server.js      # Start server
npm run dev         # Start with nodemon (auto-reload)
```

### Testing the Backend

```bash
# View database contents
sqlite3 backend/secure-identity.db "SELECT * FROM users;"
sqlite3 backend/secure-identity.db "SELECT * FROM profiles;"

# Test health endpoint
curl http://localhost:3000/api/health
```

## 🚢 Deployment

### Production Build

**Frontend:**
```bash
npm install
npm run build
# Deploy dist/ folder to hosting service
```

**Backend:**
```bash
cd backend
npm install --production
# Set environment variables
export ENCRYPTION_KEY="your-32-char-key"
export JWT_SECRET="your-jwt-secret"
export PORT=3000
node server.js
```

### Environment Variables

Create `backend/.env`:
```env
PORT=3000
ENCRYPTION_KEY=your-32-character-encryption-key
JWT_SECRET=your-jwt-secret-key-change-this
```

## 🤖 AI Tool Usage Log 

### AI-Assisted Tasks

**1. Backend Development (Express + SQLite)**
- Generated complete Express.js REST API server (`backend/server.js`)
- Implemented SQLite database layer with connection pooling and auto-initialization (`backend/database.js`)
- Created AES-256 encryption utilities with CBC mode and random IVs (`backend/utils/crypto.js`)
- Built JWT authentication middleware with token validation (`backend/utils/auth.js`)
- Designed normalized database schema (users, profiles tables) with foreign key constraints
- Implemented full CRUD API endpoints for authentication and profile management


**2. Security Implementation**
- AES-256-CBC encryption with random initialization vectors per operation
- bcrypt password hashing with 10 salt rounds
- JWT tokens with 24-hour expiration
- Parameterized SQL queries to prevent injection attacks
- Input validation using Zod schemas





### Effectiveness Score

**Score: 4.5 / 5**

**Justification:**
- **Time Saved:** Approximately 1-3 hours of development time saved by generating complete backend infrastructure, database schema, encryption utilities, and API endpoints
- **Code Quality:** Production-ready code with proper error handling, security best practices (parameterized queries, password hashing, encryption), and normalized database design
- **Accuracy:** All generated code is functional and tested - backend server starts successfully, database auto-initializes, API endpoints work as expected
- **Areas Requiring Human Review:**
  - Security keys should be changed for production deployment
  - Database choice (SQLite → PostgreSQL) for production scale
  - Additional middleware (rate limiting, request validation)
  - Monitoring and logging setup
  
**Why not 5/5:** Production hardening (rate limiting, advanced error recovery, comprehensive logging) and deployment configuration still require manual implementation, though the foundation is solid and secure.
