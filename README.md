
# NoteShare

**NoteShare** is a full-stack student notes-sharing platform built using the MERN stack. It enables students to upload, discover, and manage academic resources, while administrators review and approve submissions before they become publicly available.

## Application Screenshots

### Login Page

![NoteShare Login](docs/screenshots/login.png)

### Registration Page

![NoteShare Registration](docs/screenshots/registration.png)

### Student Homepage

![Student Homepage](docs/screenshots/student-home.png)

### Student Dashboard

![Student Dashboard](docs/screenshots/students-dashboard.png)

### Admin Dashboard

![Admin Dashboard](docs/screenshots/admin-dashboard.png)

### Explore Notes

![Notes List/Exploring Notes](docs/screenshots/explore-notes.png)

### Upload Notes

![Upload Notes](docs/screenshots/uploadNote-form.png)

## Features

### Authentication
- Student registration and login
- Password hashing using bcrypt
- JWT-based authentication
- Role-based access control

### Student Features
- Upload academic notes with PDF attachments
- Organize notes by semester, subject, and unit
- Browse approved notes
- Search and filter notes
- Track submission approval status
- Edit pending or rejected submissions
- Delete uploaded notes

### Admin Features
- View student submissions
- Review uploaded PDF documents
- Approve or reject submissions
- Track submission statistics

## Tech Stack

| Technology | Purpose |
|---|---|
| React | Frontend |
| Vite | Frontend development and build |
| Node.js | Backend runtime |
| Express.js | REST API |
| MongoDB | Database |
| Mongoose | Database modelling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Multer | PDF uploads |

## Project Structure

```text
NoteShare/
├── client/
│   └── src/
│       ├── components/
│       ├── App.jsx
│       └── main.jsx
├── server/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   └── server.js
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Community Server
- Git

### 1. Clone the repository

```bash
git clone https://github.com/abhinaw911/NoteShare.git
cd NoteShare
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file inside the server directory using `.env.example` as a reference.

Configure your environment variables:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/noteshare
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1d
```

### 3. Start the backend

```bash
npm run dev
```

Backend URL: http://localhost:5000

### 4. Configure the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Frontend URL: http://localhost:5173

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a student |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |

### Notes

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/notes | Get approved notes |
| POST | /api/notes | Upload a note |
| GET | /api/notes/my | Get own submissions |
| PATCH | /api/notes/:id | Update own note |
| DELETE | /api/notes/:id | Delete own note |
| GET | /api/notes/admin/all | Admin: view all notes |
| PATCH | /api/notes/admin/:id/approve | Admin: approve note |
| PATCH | /api/notes/admin/:id/reject | Admin: reject note |

## Current Status

Phase 1: Core application functionality implemented.

Further improvements and enhancements are planned.

## Future Improvements

- Forgot password and password reset
- Improved file access security
- Cloud-based file storage
- Advanced search and filtering
- Online payment integration
- AI-assisted note evaluation

## Author

**Abhinav Anand**

GitHub: https://github.com/abhinaw911
