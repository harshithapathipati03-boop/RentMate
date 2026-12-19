# RentMate – Shared Accommodation & Expense Manager

## Project Overview
RentMate is a MERN stack web application that helps people living together manage shared accommodation expenses, track payments, split bills, and monitor settlements through a centralized dashboard.

## Features
- User registration and login
- JWT-based authentication
- Create and join shared accommodations using invite codes
- Add, view, edit, and delete shared expenses
- Split expenses among accommodation members
- Record and view settlements
- Dashboard with expense summaries and analytics
- Accommodation member role-based permissions
- Input validation and error handling

## Technology Stack
- **Frontend:** React.js, Vite, JavaScript, Axios
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication:** JWT, bcrypt
- **Version Control:** Git and GitHub

## Project Structure
```text
RentMate/
├── client/
│   └── src/
├── server/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   └── server.js
└── README.md
```

## Installation and Setup

### 1. Clone the repository
```bash
git clone https://github.com/harshithapathipati03-boop/RentMate.git
cd RentMate
```

### 2. Backend setup
```bash
cd server
npm install
```

Create a `.env` file using the environment variables required by the backend configuration. Do not upload secrets to GitHub.

Start the backend:
```bash
npm run dev
```

### 3. Frontend setup
Open another terminal:
```bash
cd client
npm install
npm run dev
```

Open the local URL displayed by Vite.

## Role-Based Permissions
- **OWNER:** Can manage accommodation expenses and settlements.
- **EDITOR:** Can create expenses and edit or delete their own expenses; can create settlements.
- **VIEWER:** Can view expenses and settlements but cannot create, edit, or delete them.

## Testing
The application was manually tested for the main user workflows, including authentication, accommodation management, expense operations, and settlement creation.

JavaScript syntax checks and Git whitespace checks were also performed on the updated controllers.

## GitHub Repository
https://github.com/harshithapathipati03-boop/RentMate

## AI-Assisted Development
AI assistance was used to support code review, debugging, and implementation improvements. Suggested changes were reviewed and checked before being committed.
