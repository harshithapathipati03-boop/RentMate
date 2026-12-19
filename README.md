
# RentMate – Shared Accommodation & Expense Manager

## 1. Project Overview

RentMate is a full-stack MERN application designed to help people living together manage shared accommodation expenses, split bills, track payments, and monitor settlements through a centralized dashboard.

The application allows users to create or join shared accommodations, record shared expenses, divide costs among members, and track settlements.

## 2. Features and Functionality

### User Authentication
- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Protected backend API routes.
- Input validation and error handling.

### Accommodation Management
- Create shared accommodations.
- Join accommodations using invite codes.
- Manage accommodation members.
- Support for OWNER, EDITOR, and VIEWER roles.

### Expense Management
- Add, view, edit, and delete shared expenses.
- Split expenses among accommodation members.
- Track the member who paid for an expense.
- Organize expenses by category.

### Settlement Management
- Record payments between accommodation members.
- View settlement records.
- Track shared financial responsibilities.

### Dashboard and Analytics
- Dashboard with expense summaries.
- View accommodation expense information.
- Monitor shared spending and financial activity.

### Security
- JWT authentication middleware.
- bcrypt password hashing.
- Backend input validation.
- Role-based authorization.
- Authenticated payer validation when creating expenses and settlements.

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT |
| Password Security | bcrypt |
| API Communication | Axios |
| Version Control | Git and GitHub |

## 4. Application Architecture

RentMate follows a client-server architecture using the MERN stack.

### Architecture Flow

React Frontend → Axios → Express REST APIs → Controllers → Mongoose Models → MongoDB

### Architecture Components

**Frontend – React.js**
- Provides the user interface.
- Handles user interactions and application navigation.
- Communicates with backend APIs using Axios.

**Backend – Node.js and Express.js**
- Handles incoming HTTP requests.
- Provides REST API endpoints.
- Processes business logic through controllers.
- Uses middleware for authentication and authorization.

**Database – MongoDB**
- Stores user information.
- Stores accommodation and membership information.
- Stores expense and settlement records.

**Mongoose**
- Defines database schemas and models.
- Performs database operations.
- Supports relationships between application records.

**Authentication and Security**
- JWT verifies authenticated users.
- bcrypt hashes passwords before database storage.
- Middleware protects authorized API operations.

### Main Application Flow

1. A user interacts with the React frontend.
2. Axios sends an HTTP request to the Express backend.
3. Authentication middleware verifies protected requests.
4. Controllers validate the request and process application logic.
5. Mongoose communicates with MongoDB.
6. The backend returns a response to the frontend.
7. React updates the user interface.

## 5. Project Structure

```text
RentMate/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   ├── package.json
│   └── ...
│
├── server/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   ├── package.json
│   └── ...
│
├── screenshots/
│
├── CODE0_ACTIVITY_LOG.md
├── README.md
└── ...
```

## 6. Installation and Setup

### Prerequisites

Install the following:
- Node.js
- npm
- MongoDB
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/harshithapathipati03-boop/RentMate.git
cd RentMate
```

### Step 2: Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory and configure the environment variables required by the backend configuration.

Do not upload `.env` files, database credentials, JWT secrets, or other private information to GitHub.

Start the backend:

```bash
npm run dev
```

### Step 3: Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 7. Running the Application

1. Ensure MongoDB is running and accessible using the configured database connection.
2. Start the backend server from the `server` directory.
3. Start the frontend development server from the `client` directory.
4. Open the Vite URL in a browser.
5. Register a user or log in.
6. Create an accommodation or join one using an invite code.
7. Add expenses and record settlements.

## 8. Role-Based Permissions

RentMate supports three accommodation member roles.

| Role | Permissions |
|---|---|
| OWNER | Can manage accommodation expenses and settlements, including owner-level expense and settlement operations. |
| EDITOR | Can create expenses, edit or delete their own expenses, and create settlements. |
| VIEWER | Can view expenses and settlements but cannot create, edit, or delete them. |

Backend authorization checks enforce permissions for protected operations.

## 9. Testing and Debugging

The application was manually tested during development.

### Testing Activities

- User registration and login.
- Authentication and protected API access.
- Accommodation creation and joining.
- Expense creation and management.
- Settlement creation.
- Role-based access restrictions.
- Password validation for short passwords.
- Payer validation when creating expenses and settlements.
- JavaScript syntax checks on updated backend controllers.
- Git diff and whitespace checks.

### Validation

Updated backend controller files were checked for JavaScript syntax errors.

Git checks were performed to identify whitespace and patch issues.

Main application workflows were manually exercised during development.

Automated backend test coverage has not yet been implemented.

## 10. Application Screenshots and Demonstration

Screenshots of the RentMate application are available in the `screenshots/` directory.

The screenshots demonstrate the main application interfaces, including:

- User registration.
- User login.
- Dashboard.
- Accommodation management.
- Expense management.
- Settlement management.
- Analytics.

The screenshots are included in the public GitHub repository.

## 11. Code0 AI Development Experience

The Code0 VS Code extension was used during development to assist with application understanding, code review, debugging, and implementation improvements.

Four development activities were documented in `CODE0_ACTIVITY_LOG.md`.

### Activity 1: Backend Architecture and Security Review

**Task:** Review the backend architecture, Express routes, MongoDB models, JWT authentication, bcrypt password hashing, and role-based permissions.

**How Code0 helped:** Assisted in examining the backend structure and identifying areas for improvement.

**Independent verification:** Reviewed the existing backend files and evaluated the suggested findings.

**Outcome:** Identified security and validation improvements.

### Activity 2: Password Validation

**Task:** Improve registration validation to reject passwords shorter than eight characters.

**How Code0 helped:** Assisted with reviewing the registration controller and implementing password validation before bcrypt hashing.

**Independent verification:** Inspected the updated controller, ran a JavaScript syntax check, and manually tested short-password rejection.

**Outcome:** Registration now rejects passwords shorter than eight characters.

### Activity 3: Expense and Settlement Security Review

**Task:** Review expense and settlement controllers for payer validation, expense split handling, monetary validation, and transaction consistency.

**How Code0 helped:** Assisted in examining transaction-related backend logic and identifying potential improvements.

**Independent verification:** Reviewed the controller logic and checked the suggested changes against the existing implementation.

**Outcome:** Identified areas for improved transaction validation and auditability.

### Activity 4: Payer Attribution Protection

**Task:** Ensure that the authenticated user must be the payer when creating an expense or settlement.

**How Code0 helped:** Assisted in reviewing and implementing backend payer validation.

**Independent verification:** Inspected the updated expense and settlement controllers, ran JavaScript syntax checks, and performed Git diff checks.

**Outcome:** Backend validation now prevents users from creating expenses or settlements on behalf of another payer.

### Independent Understanding and Verification

AI assistance was used as a development support tool, not as a replacement for understanding the implementation.

Suggested changes were reviewed before being applied. The updated code was inspected and checked using syntax validation, Git checks, and manual application testing.

The developer is responsible for understanding, validating, and explaining the implementation.

## 12. Known Limitations and Future Improvements

The following areas can be improved in future versions:

- Automated backend and frontend test coverage.
- More complete expense and settlement audit history.
- Pagination for transaction listing.
- APIs for changing member roles and removing members.
- Additional validation for duplicate expense split members and monetary precision.
- Rate limiting and more restrictive CORS configuration.
- Improved transaction history and reporting.

## 13. GitHub Repository

**Public Repository:**

https://github.com/harshithapathipati03-boop/RentMate

## 14. Future Enhancements

- Automated testing for backend APIs and frontend workflows.
- Enhanced transaction history and audit tracking.
- Member role management.
- Pagination and filtering for expenses and settlements.
- Improved security and performance.
- Additional dashboard analytics.

## 15. AI-Assisted Development

AI tools, including the Code0 VS Code extension, were used to support code review, debugging, application understanding, and selected implementation improvements.

Code0 activities and independent verification steps are documented in this README and in `CODE0_ACTIVITY_LOG.md`.

All suggested changes were reviewed, and the final implementation was checked through code inspection, syntax validation, Git checks, and manual testing.
