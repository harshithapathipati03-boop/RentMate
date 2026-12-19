# RentMate – Code0 Development Activity Log

## Activity 1: Backend Architecture and Security Review
- Tool: Code0
- Type: Read-only code review
- Reviewed Express routes, MongoDB models, JWT authentication,
  bcrypt password hashing, role permissions, expenses and settlements.
- Identified password validation and transaction security concerns.
- No files modified.

## Activity 2: Registration Password Validation
- Tool: Code0
- File modified: server/controllers/authController.js
- Added validation to reject non-string passwords and passwords
  shorter than 8 characters before bcrypt hashing.
- Preserved existing JWT and bcrypt functionality.
- Syntax check passed.
- Manually tested short-password rejection.

## Activity 3: Expense and Settlement Security Review
- Tool: Code0 Security Reviewer
- Reviewed expense and settlement controllers and related models.
- Identified payer attribution, settlement auditability,
  duplicate expense splits and monetary precision concerns.
- No files modified.

## Activity 4: Payer Attribution Protection
- Tool: Code0
- Files modified:
  - server/controllers/expenseController.js
  - server/controllers/settlementController.js
- Added checks requiring the authenticated user to be the payer
  when creating expenses and settlements.
- Preserved existing role checks and calculations.
- Syntax checks and git diff --check passed.
- Manual testing of all payer scenarios is pending.

## Validation and Responsibility
Code0-assisted changes were reviewed before being committed.
The developer is responsible for understanding, testing and
validating the final implementation.