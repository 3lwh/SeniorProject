# PMU Course Registration System

A modern web application for Prince Mohammed Bin Fahd University (PMU) that streamlines the course registration process.

## Project Structure

```
pmu/
├── backend/                 # Flask backend application
│   ├── app/                # Main application package
│   │   ├── api/           # API routes and endpoints
│   │   ├── models/        # Database models
│   │   ├── services/      # Business logic
│   │   └── utils/         # Utility functions
│   ├── config/            # Configuration files
│   ├── tests/             # Backend tests
│   └── requirements.txt   # Python dependencies
│
├── frontend/              # React frontend application
│   ├── public/           # Static files
│   ├── src/              # Source code
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── services/     # API services
│   │   └── utils/        # Utility functions
│   └── package.json      # Node.js dependencies
│
└── docs/                 # Project documentation
```

## Setup Instructions

### Backend Setup
1. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. Install dependencies:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. Run the development server:
   ```bash
   flask run
   ```

### Frontend Setup
1. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```

2. Start the development server:
   ```bash
   npm start
   ```

## Features
- User Authentication via Banner System
- Automated Course Registration
- Conflict-Free Scheduling
- Real-Time Seat Monitoring
- Drop/Add Course Functionality
- Course Preferences Management
- Responsive User Interface

## Technologies Used
- Backend: Python, Flask, SQLAlchemy
- Frontend: React.js, Material-UI
- Database: PostgreSQL
- Authentication: Banner System Integration
- Cloud: AWS/Azure 