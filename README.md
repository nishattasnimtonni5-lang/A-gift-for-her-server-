# Her Little World — Backend Server

REST API backend for **Her Little World**, built with Node.js, Express.js, MongoDB (Mongoose), and TypeScript.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (`her_little_world`) via Mongoose
- **Language**: TypeScript
- **Validation**: Zod
- **File Uploads**: Multer (local `/uploads/memories` storage or optional Cloudinary)
- **Security**: Helmet, CORS, bcryptjs password hashing, JWT auth support

## Setup & Installation

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file from `.env.example` and set your `MONGODB_URI`, `PORT`, `CLIENT_URL`, and `JWT_SECRET`.
3. Run in development mode:
   ```bash
   npm run dev
   ```
4. Build and run in production:
   ```bash
   npm run build
   npm start
   ```

## Health Check

- `GET /api/health`
