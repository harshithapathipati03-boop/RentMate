
# RentMate – Shared Accommodation & Expense Manager

RentMate is a MERN stack web application designed to help people living together manage shared accommodation expenses, split bills, track payments, and monitor settlements.

The application provides a centralized platform where accommodation members can manage expenses and keep track of who paid and who owes money.

## Features

### Authentication
- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Protected backend API routes.

### Accommodation Management
- Create shared accommodations.
- Join accommodations using invite codes.
- Manage accommodation members.
- Support for OWNER, EDITOR, and VIEWER roles.

### Expense Management
- Add, view, edit, and delete shared expenses.
- Split expenses among accommodation members.
- Track the member who paid for an expense.
- Categorize and monitor expenses.

### Settlement Management
- Record payments between accommodation members.
- View settlement records.
- Track payments and shared financial responsibilities.

### Dashboard and Analytics
- Dashboard with expense summaries.
- View accommodation expense information.
- Monitor shared spending and financial activity.

### Security and Validation
- Input validation on backend requests.
- Password length validation.
- Role-based access control.
- Authenticated payer validation when creating expenses and settlements.
- Error handling for invalid requests and unauthorized actions.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT |
| Password Security | bcrypt |
| API Communication | Axios |
| Version Control | Git, GitHub |

## Application Architecture

RentMate follows a client-server architecture using the MERN stack.

### Architecture Flow

React Frontend → Axios → Express REST APIs → Controllers → Mongoose Models → MongoDB

### Main Components

- **React.js:** Provides the user interface and handles frontend interactions.
- **Axios:** Sends HTTP requests from the frontend to the backend.
- **Node.js:** Runs the backend application.
- **Express.js:** Handles API routes, middleware, and server-side application logic.
- **Controllers:** Process requests and implement application functionality.
- **MongoDB:** Stores user, accommodation, expense, and settlement information.
- **Mongoose:** Defines database models and performs database operations.
- **JWT:** Protects authenticated API endpoints.
- **bcrypt:** Hashes passwords before storing them in the database.

## Project Structure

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

## Installation and Setup

### Prerequisites

Install the following before running the application:

- Node.js
- npm
- MongoDB
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/harshithapathipati03-boop/RentMate.git
cd RentMate
```

### 2. Backend Setup

Open a terminal and run:

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory and configure the environment variables required by the backend application.

Do not upload `.env` files, database credentials, JWT secrets, or other private information to GitHub.

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Role-Based Permissions

RentMate supports three accommodation member roles.

| Role | Permissions |
|---|---|
| OWNER | Can manage accommodation expenses and settlements, including owner-level expense and settlement operations. |
| EDITOR | Can create expenses, manage their own expenses, and create settlements. |
| VIEWER | Can view expenses and settlements but cannot create, edit, or delete them. |

Backend authorization checks are used to restrict operations based on the authenticated user's role and permissions.

## Testing and Verification

The application was manually tested during development.

The verification work included:

- User registration and login.
- Authentication and protected API access.
- Accommodation creation and joining.
- Expense creation and management.
- Settlement creation.
- Role-based access restrictions.
- Password validation for short passwords.
- Payer validation when creating expenses and settlements.
- JavaScript syntax checks on updated backend controllers.
- Git whitespace and diff checks.

Automated backend test coverage has not yet been implemented.

## Application Screenshots

The `screenshots/` directory contains screenshots of the RentMate application.

These screenshots demonstrate the application's main interfaces, including registration, login, dashboard, accommodation management, expenses, settlements, and analytics.

## Code0 AI Development Experience

The Code0 VS Code extension was used during development to assist with code review, debugging, and implementation improvements.

The following activities were documented in `CODE0_ACTIVITY_LOG.md`.

### Activity 1: Backend Architecture and Security Review

Reviewed the backend structure, Express routes, MongoDB models, JWT authentication, bcrypt password hashing, and role-based permissions.

**Outcome:** Identified areas for security and validation improvements.

### Activity 2: Password Validation

Improved registration validation to reject passwords shorter than eight characters before bcrypt hashing.

**Verification:** Reviewed the updated controller, ran a JavaScript syntax check, and manually tested short-password rejection.

### Activity 3: Expense and Settlement Security Review

Reviewed expense and settlement controllers for payer validation, split handling, monetary validation, and transaction consistency.

**Outcome:** Identified potential improvements in transaction validation and auditability.

### Activity 4: Payer Attribution Protection

Added backend validation to ensure that the authenticated user must be the payer when creating an expense or settlement.

**Verification:** Reviewed the updated controller logic and ran JavaScript syntax checks and Git diff checks.

### Independent Verification

AI-generated suggestions were reviewed before implementation. Changes were checked through code inspection, syntax validation, Git checks, and manual application testing.

The developer reviewed the implementation and remains responsible for understanding and validating the application.

## Known Limitations and Future Improvements

- Automated backend test coverage can be expanded.
- Expense and settlement records could include a more complete audit history.
- Pagination can be added to transaction listing endpoints.
- Member role management can be extended with APIs for changing roles and removing members.
- Additional validation can be added for duplicate expense split members and monetary precision.
- Rate limiting and more restrictive CORS configuration can further improve security.

## GitHub Repository

[RentMate – GitHub Repository](https://github.com/harshithapathipati03-boop/RentMate)

## Future Enhancements

- Automated backend and frontend testing.
- Improved transaction history and audit tracking.
- Member role management.
- Pagination and filtering for expenses and settlements.
- Enhanced security and performance.

## AI-Assisted Development

AI tools, including the Code0 VS Code extension, were used as development support for reviewing code, identifying issues, debugging, and improving selected application features.

All suggested changes were reviewed, and implementation and verification decisions were made during development.
