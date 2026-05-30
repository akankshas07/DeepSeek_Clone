# DeepSeek Clone

A full-stack AI chat application inspired by DeepSeek, built using the MERN stack and Next.js. The application supports user authentication, conversation management, and real-time AI-powered responses.

## Features

- User Authentication (Email & Google Login)
- AI Chat Interface
- Conversation History
- Real-time Responses
- Speech Recognition Support
- Responsive UI
- Secure Backend APIs
- MongoDB Database Integration

## Tech Stack

### Frontend
- Next.js
- React.js
- TypeScript
- Tailwind CSS
- Zustand

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- Passport.js
- JWT Authentication

### AI Integration
- DeepSeek API
- Ollama

## Project Structure

```bash
DeepSeek/
│
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── config/
│   └── server.js
│
├── client/
│   ├── src/
│   ├── public/
│   └── package.json
│
└── README.md
```

## Installation

### Clone Repository

```bash
git clone https://github.com/akankshas07/DeepSeek_Clone.git
cd DeepSeek_Clone
```

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
```

Run Backend

```bash
npm start
```

### Frontend Setup

```bash
cd client
npm install
```

Run Frontend

```bash
npm run dev
```

Frontend will run on:

```text
http://localhost:3000
```

## Screenshots

Add screenshots of your application here.

## Future Improvements

- Image Upload Support
- Voice Assistant
- Dark/Light Theme Toggle
- Chat Export Feature
- Multi-Model AI Support

## Author

Akanksha Sangave

GitHub:
https://github.com/akankshas07
