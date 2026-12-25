# JobTrack – MERN Job Application Tracker

JobTrack is a full-stack web application to organize and track job applications.

## Features
- Dashboard with application statistics
- Add, view, edit, and delete job applications
- Search applications by company
- Filter applications by status
- Store application data in MongoDB
- REST API with validation and error handling

## Technology Stack
- Frontend: React, Vite, JavaScript, CSS, Axios
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose

## Project Structure
- client/ - React frontend
- server/ - Express backend
- server/src/config/ - Database configuration
- server/src/controllers/ - Application logic
- server/src/models/ - MongoDB models
- server/src/routes/ - API routes

## Getting Started

### Backend
1. Open a terminal in the server folder.
2. Run npm install.
3. Create a .env file with:

PORT=5000
MONGO_URI=your_mongodb_connection_string

4. Run npm run dev.

### Frontend
1. Open another terminal in the client folder.
2. Run npm install.
3. Run npm run dev.
4. Open http://localhost:5173.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Health check |
| GET | /api/applications | Get applications |
| POST | /api/applications | Create application |
| PUT | /api/applications/:id | Update application |
| DELETE | /api/applications/:id | Delete application |

## Testing
Manually verified:
- Create, read, update, and delete operations
- Company search
- Status filtering
- MongoDB data persistence

## Future Improvements
- User authentication
- Automated testing
- Deployment
- Application reminders

## Author
Vinay Kumar

GitHub: https://github.com/vinaykumar2291

## Screenshots

### Dashboard
![JobTrack Dashboard](docs/screenshots/dashboard.png)

### Add Application
![Add Application](docs/screenshots/add-application.png)

### Search and Filter
![Search and Filter](docs/screenshots/search-filter.png)

## AI Development Experience – Code0

I used the Code0 VS Code extension during the development and review of JobTrack.

### 1. MERN Architecture Review
- **Assistance:** Reviewed the project structure, frontend/backend architecture, MongoDB configuration, controllers, routes and models.
- **Independent verification:** Manually tested CRUD operations, search and status filtering.
- **Outcome:** Identified architecture, validation and deployment improvements.

### 2. Input Validation and Error Handling Review
- **Assistance:** Reviewed React form validation, Express routes, Mongoose validation, MongoDB ID handling and error responses.
- **Independent verification:** Reviewed the identified code locations and ran ESLint successfully.
- **Outcome:** Identified missing field limits, nullable values, request-body handling and security improvements.

### 3. API Integration and Reliability Review
- **Assistance:** Reviewed Axios configuration, CRUD requests, loading states, network errors, API responses and CORS.
- **Independent verification:** Confirmed that frontend and backend communication and CRUD workflows work locally.
- **Outcome:** Identified improvements for deployment configuration, request timeouts and error handling.

Code0 was used as a development review assistant. I independently tested the application and reviewed the recommendations. No unverified Code0-generated changes were included.
