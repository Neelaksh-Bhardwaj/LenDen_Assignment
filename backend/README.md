# Secure Identity Hub - Backend

Express.js backend with SQLite database for persistent storage and AES-256 encryption.

## Features

- **SQLite Database**: Persistent storage with automatic schema initialization
- **AES-256 Encryption**: Server-side encryption for Aadhaar numbers
- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt for secure password storage
- **RESTful API**: Clean API endpoints for all operations

## Setup

1. **Install dependencies**

```bash
cd backend
npm install
```

2. **Configure environment (optional)**

```bash
cp .env.example .env
# Edit .env and set your own keys
```

3. **Start the server**

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

Server will run on `http://localhost:3000`

## API Endpoints

### Authentication

**Register**
```
POST /api/auth/register
Body: { "email": "user@example.com", "password": "password123", "fullName": "John Doe" }
Response: { "token": "jwt-token", "userId": 1, "email": "user@example.com", "fullName": "John Doe" }
```

**Login**
```
POST /api/auth/login
Body: { "email": "user@example.com", "password": "password123" }
Response: { "token": "jwt-token", "userId": 1, "email": "user@example.com", "fullName": "John Doe" }
```

### Encryption (requires authentication)

**Encrypt Aadhaar**
```
POST /api/encrypt-aadhaar
Headers: { "Authorization": "Bearer <token>" }
Body: { "aadhaar": "123412341234" }
Response: { "encrypted": "iv:encryptedData" }
```

**Decrypt Aadhaar**
```
POST /api/decrypt-aadhaar
Headers: { "Authorization": "Bearer <token>" }
Body: { "encrypted": "iv:encryptedData" }
Response: { "aadhaar": "123412341234" }
```

**Validate Token**
```
POST /api/validate-token
Headers: { "Authorization": "Bearer <token>" }
Response: { "valid": true, "payload": { "userId": 1, "email": "user@example.com" } }
```

### Profile (requires authentication)

**Get Profile**
```
GET /api/profile
Headers: { "Authorization": "Bearer <token>" }
Response: { "id": 1, "user_id": 1, "full_name": "John Doe", "email": "user@example.com", ... }
```

**Create Profile**
```
POST /api/profile
Headers: { "Authorization": "Bearer <token>" }
Body: { "fullName": "John Doe", "email": "user@example.com", "phone": "9876543210", "aadhaar": "123412341234", ... }
Response: { "message": "Profile created successfully" }
```

**Update Profile**
```
PUT /api/profile
Headers: { "Authorization": "Bearer <token>" }
Body: { "phone": "9876543210", "address": "New Address", ... }
Response: { "message": "Profile updated successfully" }
```

## Database Schema

**users**
- id (INTEGER, PK)
- email (TEXT, UNIQUE)
- password_hash (TEXT)
- full_name (TEXT)
- created_at (DATETIME)

**profiles**
- id (INTEGER, PK)
- user_id (INTEGER, FK → users.id)
- full_name (TEXT)
- email (TEXT)
- phone (TEXT)
- date_of_birth (TEXT)
- address (TEXT)
- encrypted_aadhaar (TEXT) ← AES-256 encrypted
- created_at (DATETIME)
- updated_at (DATETIME)

## Security Notes

- Change `ENCRYPTION_KEY` and `JWT_SECRET` in production
- The encryption key is 32 characters for AES-256
- Aadhaar numbers are encrypted before storage
- Passwords are hashed with bcrypt (10 rounds)
- JWT tokens expire after 24 hours

## Testing with curl

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","fullName":"Test User"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Get profile (use token from login)
curl -X GET http://localhost:3000/api/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```
