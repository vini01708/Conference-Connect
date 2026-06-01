# Conference Connect

A real-time conference engagement platform built with React, Node.js, Express, Socket.io and LinkedIn OAuth.

## Prerequisites
- Node.js (v18 or higher)
- npm

## Setup Instructions

### 1. Clone the repository
git clone https://github.com/vini01708/Conference-Connect.git
cd Conference-Connect

### 2. Backend Setup
cd backend
npm install
cp .env.example .env

### 3. Environment Variables
Create a `.env` file in the `backend` folder with the following:
SESSION_SECRET=your-secret-here
LINKEDIN_CLIENT_ID=your_linkedin_client_id
LINKEDIN_CLIENT_SECRET=your_linkedin_client_secret
LINKEDIN_CALLBACK_URL=http://localhost:3000/linkedin

### 4. Frontend Setup
cd ../frontend
npm install

## Running the Project

### Terminal 1 - Backend
cd backend
node server.js

### Terminal 2 - Frontend
cd frontend
npm run dev

### Access the Web application
Open http://localhost:5173 in your browser

## Demo Accounts (Locally hard coded for testing)
| Username | Password |
|----------|----------|
| Vini | vini1234 |
| Kallam | Kallam1234 |
| 22933890 | 22933890 |

## LinkedIn OAuth
- Click "Sign in with LinkedIn" on the login page
- Authorize the app
- You will be redirected to the dashboard

## Notes
- No database is required, all data is stored in memory
- Chat history and sessions reset when server restarts
- LinkedIn credentials are not included so you need to add your own to `.env`