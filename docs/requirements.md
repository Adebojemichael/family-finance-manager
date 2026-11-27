# Family Finance Manager — Requirements Specification

## 1. Project Overview

The Family Finance Manager is a multi-user web application for six family members to coordinate household finances. It will help the family track incoming contributions, fund allocations, recurring obligations, payments, and financial requests in one central place.

The initial version will use Nigerian Naira (NGN) and support manual recording of financial activities. It will not directly move money between bank accounts.

## 2. Users and Permissions

### Household Administrator
- Manage household members and their accounts.
- Record and manage contributions.
- Create and manage allocations.
- Create and manage household obligations.
- Record payments.
- Review and manage funding requests.
- Designate additional request approvers.
- View household-wide financial reports.
- Review financial activity and audit history.

### Household Members
- Log in and view their personal financial information.
- View the shared household financial summary.
- View obligations relevant to them.
- View their contribution and allocation history.
- Submit funding requests.
- Track the status of their requests.
- Receive notifications about relevant financial activities.

### Designated Approvers
- Review funding requests assigned to them or available for approval.
- Approve or reject requests within their assigned permissions.
- View the information necessary to make an approval decision.

## 3. Financial Visibility Rules

The application will use personal financial visibility with a shared household summary.

- Members can see their own contributions, allocations, balances, and financial history.
- Members cannot automatically see other members' private contribution details or personal balances.
- All members can see a shared household summary containing appropriate aggregate information, such as total household funds, upcoming obligations, and overall payment progress.
- The administrator can access household-wide financial records.
- Designated approvers receive only the financial information necessary to review requests.
- Access must be enforced by the backend, not merely hidden in the frontend.

## 4. Functional Requirements

### 4.1 Authentication and User Management
- Secure login and logout.
- Password hashing.
- Household membership and role management.
- Ability to deactivate accounts.
- Role-based and permission-based access control.

### 4.2 Dashboard
- Personal financial overview.
- Shared household financial summary.
- Relevant upcoming obligations.
- Recent financial activities.
- Pending funding requests and approvals.
- Notifications.

### 4.3 Contributions
Record money received from family members.

Each contribution should include:
- Contributor.
- Amount.
- Date received.
- Payment method.
- Reference or description.
- Optional notes.

Expected contributions must be tracked separately from money actually received.

### 4.4 Allocations
The application must support flexible allocations.

- The administrator can allocate available funds to different recipients, purposes, or obligations.
- Allocations do not have to follow fixed predefined amounts.
- Allocations should identify their source of funds where applicable.
- Allocation changes must be recorded in an audit history.
- Previous allocation records must remain traceable.
- Allocated funds must not automatically count as money already spent.

### 4.5 Recurring Obligations
Support household expenses and recurring responsibilities.

Examples include:
- Weekly support for parents.
- Monthly allowances.
- DSTV subscriptions.
- Internet bills.
- Other household expenses.

Each obligation should contain:
- Name and description.
- Amount or expected amount.
- Frequency.
- Due date.
- Responsible person or recipient.
- Category.
- Status.

Each occurrence of a recurring obligation must be tracked separately. Paying one occurrence must not mark future occurrences as paid.

### 4.6 Payments
Record actual payments made.

Each payment should include:
- Amount.
- Payment date.
- Recipient or payee.
- Related obligation or allocation, where applicable.
- Payment method.
- Reference.
- Optional notes.

Payment statuses should distinguish unpaid, partially paid, paid, and overdue obligations.

### 4.7 Funding Requests
Members can request money or additional funding.

Each request should contain:
- Requester.
- Requested amount.
- Reason.
- Date submitted.
- Status.
- Approval history.

Request statuses:
- Pending.
- Approved.
- Rejected.
- Cancelled.

Multiple designated household members can be authorised to approve or reject requests. The system must record who made each decision and when.

Approval does not mean that money has been received or paid. Actual financial movements must be recorded separately.

### 4.8 Transactions and Categories
- Maintain a record of financial activities.
- Categorise contributions, allocations, payments, and other relevant transactions.
- Allow users with the appropriate permissions to review transaction history.

### 4.9 Reports
- Monthly contribution summaries.
- Monthly payment summaries.
- Household expense summaries.
- Outstanding obligations.
- Personal financial summaries.
- Allocation history.

### 4.10 Notifications
Provide in-app notifications for relevant events, including:
- New funding requests.
- Approval or rejection decisions.
- Upcoming obligations.
- Payment updates.
- Other important household financial activities.

## 5. Financial Rules and Data Integrity

These rules are essential:

1. All monetary values must be stored as integer kobo, not floating-point numbers.
2. Expected contributions are different from received contributions.
3. Approved requests are not automatically received contributions or completed payments.
4. Allocations are not the same as expenditures.
5. Payments must have separate records.
6. Historical financial records must not be silently overwritten or deleted.
7. Allocation changes and approval decisions must have an audit trail.
8. Balances should be calculated from recorded financial movements rather than manually edited totals.
9. Related financial operations must use database transactions to prevent inconsistent records.
10. Recurring obligations must generate independently trackable occurrences.

## 6. Security Requirements

- Secure authentication and password hashing.
- Backend-enforced permissions.
- Household data isolation.
- Protection of environment variables and credentials.
- Input validation on the backend.
- Audit logs for important financial actions.
- Deactivated accounts must not retain access.
- Sensitive financial information must only be accessible to authorised users.

## 7. Non-Functional Requirements

- Responsive interface for desktop and mobile.
- Clear and easy-to-use dashboard.
- Reliable financial calculations.
- Maintainable code structure.
- Consistent API design.
- Adequate testing and documentation.
- Secure handling of user and financial data.

## 8. Version 1 Exclusions

The initial version will not include:
- Direct bank integration.
- Automatic bank transfers.
- Automatic payment processing.
- Receipt OCR.
- Complex accounting integrations.
- AI-powered financial predictions.

## 9. Possible Future Improvements

- Email and push notifications.
- Receipt uploads.
- Advanced analytics.
- PDF and Excel exports.
- Multiple household support.
- More advanced approval workflows.
- Bank integrations.

## 10. Initial Technology Stack

- Frontend: React and Vite.
- Backend: Node.js and Express.
- Database: PostgreSQL.
- ORM: Prisma.
- Validation: Zod.
- Authentication: Secure server-side sessions.
- Testing: Vitest and Supertest.
- API testing: Postman.
- Version control: Git and GitHub.

The application will initially be developed using JavaScript.i