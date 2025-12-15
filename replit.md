# Task Board - AI Powered

A full-stack task management application with Python Flask backend and React frontend.

## Overview

This application demonstrates:
- Clean, structured Python backend code with Flask
- Well-designed RESTful APIs
- React frontend with Tailwind CSS
- AI-powered task suggestions as the unique feature

## Project Structure

```
├── backend/
│   ├── app.py          # Flask application with API endpoints
│   └── requirements.txt # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── App.jsx     # Main React component
│   │   ├── main.jsx    # Entry point
│   │   └── index.css   # Tailwind styles
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
└── replit.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/tasks | List all tasks |
| POST | /api/tasks | Add a new task |
| PUT | /api/tasks/:id | Update a task |
| DELETE | /api/tasks/:id | Delete a task |
| GET | /api/tasks/:id/suggestions | Get AI suggestions for a task |
| GET | /api/health | Health check |

## Features

### Core Features
- Add tasks with input box and button
- Task list with title, checkbox, and delete button
- Progress bar showing completion percentage
- In-memory storage (runtime persistence)

### Unique Feature: AI Task Suggestions
Click the lightbulb icon on any task to get AI-powered suggestions for subtasks or next steps. These suggestions can be added as new tasks with one click.

## Tech Stack

- **Backend**: Python, Flask, Flask-CORS, OpenAI
- **Frontend**: React, Vite, Tailwind CSS, Lucide Icons
- **Storage**: In-memory (Python list)

## Running the Application

The application runs on two ports:
- Backend: http://localhost:8000
- Frontend: http://localhost:5000

Workflows are configured to start both servers automatically.
