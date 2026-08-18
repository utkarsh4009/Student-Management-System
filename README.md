# Student Management System

MERN stack project with two React/Vite applications:
- `student-app`: student signup/login/profile
- `principal-app`: principal signup/login/dashboard
- `server`: Express + MongoDB REST API

## Requirements
- Node.js 20.19+ recommended
- MongoDB local or MongoDB Atlas
- npm

## Setup
1. `cd server && npm install`
2. Copy `.env.example` to `.env` and fill values.
3. Start MongoDB.
4. `npm run dev` in `server`.
5. In a second terminal: `cd student-app && npm install && npm run dev`
6. In a third terminal: `cd principal-app && npm install && npm run dev`

Student app: http://localhost:5173
Principal app: http://localhost:5174
API: http://localhost:5000
